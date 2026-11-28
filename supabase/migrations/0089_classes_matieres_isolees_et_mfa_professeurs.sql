-- 0089 : classes autonomes réelles, matières séparées, MFA facultative des professeurs.
-- Les droits de publication continuent de dépendre des affectations et de RLS.

-- Un TOTP est rendu obligatoire uniquement APRES vérification d'un code valide.
create table if not exists study_prive.optional_mfa_enrolments (
  profile_id uuid primary key references study.profiles(id) on delete cascade,
  enabled_at timestamptz not null default now()
);
alter table study_prive.optional_mfa_enrolments enable row level security;
revoke all on study_prive.optional_mfa_enrolments from public, anon, authenticated;
grant select, insert, update on study_prive.optional_mfa_enrolments to service_role;

create or replace function study.auth_second_facteur_exige(p_profile uuid)
returns boolean language sql stable security definer
set search_path = pg_catalog, study, study_prive
as $$
  select
    exists (select 1 from study_prive.editor_staff e
            where e.profile_id=p_profile and e.state='active')
    or exists (select 1 from study.organization_memberships m
               where m.profile_id=p_profile and m.state='active'
                 and m.roles && array['admin_etablissement']::study.role_type[])
    or exists (select 1 from study_prive.optional_mfa_enrolments f
               where f.profile_id=p_profile);
$$;

create or replace function study.auth_activer_second_facteur_volontaire(
  p_profile uuid, p_empreinte bytea
) returns boolean language plpgsql security definer
set search_path = pg_catalog, study, study_prive
as $$
begin
  -- Ne se fie ni à un drapeau du navigateur, ni à des métadonnées modifiables.
  if not exists (
    select 1 from study_prive.sessions s
    join study.organization_memberships m on m.profile_id=s.profile_id
    where s.profile_id=p_profile
      and s.token_sha256=p_empreinte
      and s.revoked_at is null and s.idle_expires_at>now()
      and s.absolute_expires_at>now()
      and s.niveau_assurance='aal2'
      and s.mfa_verified_at>=now()-interval '10 minutes'
      and m.state='active' and m.account_state='actif'
      and 'professeur'=any(m.roles)
  ) then
    return false;
  end if;
  insert into study_prive.optional_mfa_enrolments(profile_id)
  values(p_profile)
  on conflict(profile_id) do update set enabled_at=excluded.enabled_at;
  return true;
end;
$$;
revoke all on function study.auth_activer_second_facteur_volontaire(uuid,bytea) from public, anon, authenticated;
grant execute on function study.auth_activer_second_facteur_volontaire(uuid,bytea) to service_role;

-- Une nouvelle classe reçoit un code stable et distinct (plus de code TEMP
-- qui renommariait une ancienne classe lors de la création suivante).
create or replace function study.classe_autonome_creer(
  p_organisation uuid, p_libelle text, p_matiere text
) returns table(classe uuid, espace uuid)
language plpgsql security definer
set search_path = pg_catalog, study
as $$
declare
  annee uuid;
  sujet uuid;
  id_classe uuid;
  id_espace uuid;
  moi uuid := study.current_user_id();
  classe_propre text := btrim(coalesce(p_libelle,''));
  matiere_propre text := btrim(coalesce(p_matiere,''));
begin
  if not exists (
    select 1 from study.organizations o
    join study.organization_memberships m on m.organization_id=o.id
    where o.id=p_organisation and o.autonome and o.state='actif'
      and m.profile_id=moi and m.state='active' and m.account_state='actif'
      and 'professeur'=any(m.roles)
  ) then raise exception 'NON_ACCESSIBLE' using errcode='42501'; end if;
  if length(classe_propre) not between 2 and 80 or length(matiere_propre) not between 2 and 80
  then raise exception 'VALIDATION_FAILED' using errcode='22023'; end if;

  select a.id into annee from study.academic_years a
   where a.organization_id=p_organisation and a.is_current and a.archived_at is null
   limit 1;
  if annee is null then raise exception 'ANNEE_INDISPONIBLE'; end if;

  -- Sérialise la création des sujets et classes de même nom : pas de doublons
  -- dus à deux appels simultanés. Les verrous vivent une transaction.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'sujet|'||p_organisation::text||'|'||lower(matiere_propre),0));
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
    'classe|'||p_organisation::text||'|'||annee::text||'|'||lower(classe_propre),0));

  select c.id into id_classe from study.classes c
   where c.organization_id=p_organisation and c.academic_year_id=annee
     and lower(btrim(c.label))=lower(classe_propre) and c.archived_at is null limit 1;
  if id_classe is not null then
    -- Le collègue rejoint cette classe par le code, avec approbation ;
    -- l'auteur ne se donne pas lui-même une autre matière.
    raise exception 'CLASSE_EXISTANTE_REJOINDRE';
  end if;

  select s.id into sujet from study.subjects s
   where s.organization_id=p_organisation and lower(btrim(s.label))=lower(matiere_propre)
   order by s.id limit 1;
  if sujet is null then
    insert into study.subjects(organization_id,label,subject_code)
    values(p_organisation,matiere_propre,'MAT'||upper(left(replace(gen_random_uuid()::text,'-',''),18)))
    returning id into sujet;
  end if;

  insert into study.classes(organization_id,academic_year_id,label,class_code,professeur_principal)
  values(p_organisation,annee,classe_propre,
         'CLS'||upper(left(replace(gen_random_uuid()::text,'-',''),18)),moi)
  returning id into id_classe;
  insert into study.teaching_spaces(organization_id,academic_year_id,subject_id,class_id)
  values(p_organisation,annee,sujet,id_classe) returning id into id_espace;
  insert into study.teacher_assignments(organization_id,teaching_space_id,profile_id,created_by)
  values(p_organisation,id_espace,moi,moi);
  insert into study.audit_events(organization_id,actor_id,action,object_kind,object_id)
  values(p_organisation,moi,'classe_autonome_creee','class',id_classe);
  return query select id_classe,id_espace;
end;
$$;

-- Lorsqu'un collègue est accepté, il reçoit exactement la matière demandée.
-- On réutilise un sujet homonyme, jamais l'ancien identifiant global TEMP.
create or replace function study.classe_decider_demande(p_demande uuid,p_accepter boolean)
returns text language plpgsql security definer
set search_path = pg_catalog, study
as $$
declare
  r study.membership_requests%rowtype;
  moi uuid := study.current_user_id();
  principale boolean;
  sujet uuid;
  espace uuid;
  annee uuid;
  matiere_propre text;
begin
  select * into r from study.membership_requests where id=p_demande for update;
  if not found or not study.responsable_classe(r.class_id)
    then raise exception 'NON_ACCESSIBLE' using errcode='42501'; end if;
  if r.state<>'en_attente' then raise exception 'DEJA_TRAITEE'; end if;

  if p_accepter and r.requested_role='professeur' then
    matiere_propre := btrim(coalesce(r.requested_subject,''));
    if length(matiere_propre) not between 2 and 80
      then raise exception 'MATIERE_INVALIDE' using errcode='22023'; end if;
    select c.academic_year_id into annee from study.classes c where c.id=r.class_id;
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
      'sujet|'||r.organization_id::text||'|'||lower(matiere_propre),0));
    select s.id into sujet from study.subjects s
     where s.organization_id=r.organization_id and lower(btrim(s.label))=lower(matiere_propre)
     order by s.id limit 1;
    if sujet is null then
      insert into study.subjects(organization_id,label,subject_code)
      values(r.organization_id,matiere_propre,'MAT'||upper(left(replace(gen_random_uuid()::text,'-',''),18)))
      returning id into sujet;
    end if;
    insert into study.teaching_spaces(organization_id,academic_year_id,subject_id,class_id)
    values(r.organization_id,annee,sujet,r.class_id) on conflict do nothing;
    select ts.id into espace from study.teaching_spaces ts
     where ts.organization_id=r.organization_id and ts.academic_year_id=annee
       and ts.subject_id=sujet and ts.class_id=r.class_id and ts.archived_at is null;
    if espace is null then raise exception 'ESPACE_NON_DISPONIBLE'; end if;
    update study.organization_memberships
      set state='active',account_state='actif',activated_at=coalesce(activated_at,now())
      where organization_id=r.organization_id and profile_id=r.profile_id
        and 'professeur'=any(roles);
    insert into study.teacher_assignments(organization_id,teaching_space_id,profile_id,created_by)
    values(r.organization_id,espace,r.profile_id,moi) on conflict do nothing;
  elsif p_accepter then
    if not exists(select 1 from study.organization_memberships m
      where m.organization_id=r.organization_id and m.profile_id=r.profile_id
        and m.state='active' and 'eleve'=any(m.roles))
      then raise exception 'ROLE_INCOMPATIBLE'; end if;
    if not exists(select 1 from study.class_enrollments ce
      where ce.class_id=r.class_id and ce.profile_id=r.profile_id
        and (ce.ends_on is null or ce.ends_on>=current_date)) then
      principale := not exists(select 1 from study.class_enrollments ce
        where ce.organization_id=r.organization_id and ce.profile_id=r.profile_id
          and ce.is_principal and ce.ends_on is null);
      insert into study.class_enrollments(organization_id,class_id,profile_id,is_principal,starts_on)
      values(r.organization_id,r.class_id,r.profile_id,principale,current_date)
      on conflict(class_id,profile_id,starts_on) do update set ends_on=null;
    end if;
  end if;
  update study.membership_requests
    set state=case when p_accepter then 'acceptee' else 'refusee' end,
        decided_at=now(),decided_by=moi where id=p_demande;
  insert into study.audit_events(organization_id,actor_id,action,object_kind,object_id)
  values(r.organization_id,moi,
         case when p_accepter then 'adhesion_acceptee' else 'adhesion_refusee' end,
         'membership_request',p_demande);
  return case when p_accepter then 'acceptee' else 'refusee' end;
end;
$$;
