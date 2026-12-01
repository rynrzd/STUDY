-- Migration postérieure à la déclaration des matières (version 20261129184233).
-- L'établissement et la classe choisis à l'inscription sont des objets
-- existants, jamais des chaînes de texte créant un second « STI2D2 ».
-- La demande d'un professeur reste suspendue jusqu'à validation humaine.

create table study.teacher_school_choices (
  profile_id uuid primary key references study.profiles(id) on delete cascade,
  organization_id uuid not null references study.organizations(id) on delete restrict,
  chosen_at timestamptz not null default now()
);
alter table study.teacher_school_choices enable row level security;
alter table study.teacher_school_choices force row level security;
grant select on study.teacher_school_choices to authenticated;
grant all on study.teacher_school_choices to service_role;
create policy teacher_school_choice_own_read on study.teacher_school_choices
  for select to authenticated using (profile_id=study.current_user_id());

-- Deux matières d'un même professeur dans une même classe peuvent attendre
-- deux décisions. Une demande identique, y compris après normalisation, non.
drop index if exists study.membership_requests_une_active;
create unique index membership_requests_une_active
  on study.membership_requests (class_id,profile_id,(study.cle_matiere(requested_subject)))
  where state='en_attente' and requested_role='professeur';
-- Pour les élèves, on conserve strictement l'ancienne unicité de la demande.
create unique index membership_requests_une_active_eleves
  on study.membership_requests (class_id,profile_id)
  where state='en_attente' and requested_role<>'professeur';

create or replace function study.professeur_ecole_preparer(
  p_profile uuid, p_prenom text, p_nom text, p_email text,
  p_matieres text[], p_organisation uuid, p_affectations jsonb
) returns uuid language plpgsql security definer
set search_path=pg_catalog,study,study_prive as $$
declare
  org_personnel uuid;
  annee uuid;
  affectation jsonb;
  classe_cible uuid;
  matiere text;
  cle text;
  login text;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('ecole-prof|'||p_profile::text,0));
  if p_organisation is null or not exists (
    select 1 from study.organizations o where o.id=p_organisation
      and not o.autonome and o.state in ('actif','preparation')
  ) then raise exception 'ETABLISSEMENT_INVALIDE' using errcode='22023'; end if;
  select id into annee from study.academic_years
   where organization_id=p_organisation and is_current and archived_at is null limit 1;
  if annee is null then raise exception 'ANNEE_INDISPONIBLE' using errcode='22023'; end if;
  if p_affectations is null or jsonb_typeof(p_affectations)<>'array'
    or jsonb_array_length(p_affectations) not between 1 and 12
  then raise exception 'CLASSES_OBLIGATOIRES' using errcode='22023'; end if;

  -- Validation AVANT le premier INSERT. Les metadonnees Auth sont modifiables :
  -- elles ne confèrent jamais un accès, elles ne font que demander une validation.
  for affectation in select value from jsonb_array_elements(p_affectations) loop
    if jsonb_typeof(affectation)<>'object' or
      coalesce(affectation->>'classe','') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then raise exception 'CLASSE_INVALIDE' using errcode='22023'; end if;
    classe_cible := (affectation->>'classe')::uuid;
    matiere := btrim(coalesce(affectation->>'matiere',''));
    cle := study.cle_matiere(matiere);
    if not exists (
      select 1 from study.classes c where c.id=classe_cible
        and c.organization_id=p_organisation and c.academic_year_id=annee
        and c.archived_at is null
    ) or not exists (
      select 1 from unnest(p_matieres) m where study.cle_matiere(m)=cle
    ) then raise exception 'ENSEIGNEMENT_INVALIDE' using errcode='22023'; end if;
  end loop;

  if exists (select 1 from study.teacher_school_choices c
    where c.profile_id=p_profile and c.organization_id<>p_organisation)
  then raise exception 'ETABLISSEMENT_DEJA_CHOISI' using errcode='42501'; end if;

  -- Conserve le compte autonome privé durant la validation, sans l'autoriser
  -- à créer une seconde copie des classes de l'établissement choisi.
  org_personnel := study.professeur_autonome_preparer(p_profile,p_prenom,p_nom,p_email,p_matieres);
  insert into study.teacher_school_choices(profile_id,organization_id)
    values(p_profile,p_organisation) on conflict(profile_id) do nothing;

  login := 'prof-'||left(replace(p_profile::text,'-',''),12);
  insert into study.organization_memberships
    (organization_id,profile_id,roles,local_login,account_state,state,activated_at,must_change_password)
  values(p_organisation,p_profile,array['professeur']::study.role_type[],login,'actif','suspendue',now(),false)
  on conflict(organization_id,profile_id) do nothing;

  for affectation in select value from jsonb_array_elements(p_affectations) loop
    classe_cible := (affectation->>'classe')::uuid;
    matiere := btrim(affectation->>'matiere');
    if not exists (
      select 1 from study.membership_requests r
       where r.class_id=classe_cible and r.profile_id=p_profile
         and r.requested_role='professeur'
         and study.cle_matiere(r.requested_subject)=study.cle_matiere(matiere)
    ) then
      insert into study.membership_requests
        (organization_id,class_id,profile_id,code_id,requested_role,requested_subject)
      values(p_organisation,classe_cible,p_profile,null,'professeur',matiere);
    end if;
  end loop;
  return org_personnel;
end;
$$;
revoke all on function study.professeur_ecole_preparer(uuid,text,text,text,text[],uuid,jsonb)
  from public,anon,authenticated;
grant execute on function study.professeur_ecole_preparer(uuid,text,text,text,text[],uuid,jsonb)
  to service_role;

-- Tant que la demande scolaire est en attente, la classe doit être rejointe,
-- jamais clonée dans le petit espace autonome issu de la création du compte.
create or replace function study.refuser_classe_personnelle_si_ecole()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if study.current_user_id() is not null
     and exists (select 1 from study.organizations o where o.id=new.organization_id and o.autonome)
     and exists (select 1 from study.teacher_school_choices t where t.profile_id=study.current_user_id())
  then raise exception 'CLASSE_ETABLISSEMENT_REJOINDRE' using errcode='42501'; end if;
  return new;
end;
$$;
create trigger classes_ecole_obligatoire before insert on study.classes
  for each row execute function study.refuser_classe_personnelle_si_ecole();
revoke all on function study.refuser_classe_personnelle_si_ecole()
  from public,anon,authenticated;

-- Une matière non déclarée ne peut pas non plus être demandée à un lycée
-- administré, même si la validation finale protège déjà les affectations.
create or replace function study.verifier_demande_matiere()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if new.requested_role='professeur' and exists (
    select 1 from study.organizations o where o.id=new.organization_id
      and (o.autonome or exists (
        select 1 from study.teacher_subject_declarations d where d.profile_id=new.profile_id
      ))
  ) and not exists (
    select 1 from study.teacher_subject_declarations d
      where d.profile_id=new.profile_id and d.subject_key=study.cle_matiere(new.requested_subject)
  ) then raise exception 'MATIERE_NON_AUTORISEE' using errcode='42501'; end if;
  return new;
end;
$$;

-- Une discipline déclarée s'applique aussi aux nouveaux professeurs des
-- lycées administrés ; les anciens comptes sans déclaration restent compatibles.
create or replace function study.verifier_affectation_matiere()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if exists (
    select 1 from study.teaching_spaces ts
    join study.organizations o on o.id=ts.organization_id
    join study.subjects s on s.id=ts.subject_id
    where ts.id=new.teaching_space_id
      and (o.autonome or exists (
        select 1 from study.teacher_subject_declarations d where d.profile_id=new.profile_id
      ))
      and not exists (
        select 1 from study.teacher_subject_declarations d
         where d.profile_id=new.profile_id and d.subject_key=study.cle_matiere(s.label)
      )
  ) then raise exception 'MATIERE_NON_AUTORISEE' using errcode='42501'; end if;
  return new;
end;
$$;

create or replace function study.teaches_space(space uuid)
returns boolean language sql stable security definer
set search_path=pg_catalog,study as $$
  select exists (
    select 1 from study.teacher_assignments ta
    join study.organization_memberships m
      on m.organization_id=ta.organization_id and m.profile_id=ta.profile_id
    join study.teaching_spaces ts on ts.id=ta.teaching_space_id
    join study.organizations o on o.id=ts.organization_id
    join study.subjects s on s.id=ts.subject_id
    where ta.teaching_space_id=space and ta.profile_id=study.current_user_id()
      and ta.starts_on<=current_date and (ta.ends_on is null or ta.ends_on>=current_date)
      and ts.archived_at is null
      and m.state='active' and m.account_state='actif' and m.must_change_password=false
      and (not o.autonome and not exists (
        select 1 from study.teacher_subject_declarations d where d.profile_id=ta.profile_id
      ) or exists (
        select 1 from study.teacher_subject_declarations d
        where d.profile_id=ta.profile_id and d.subject_key=study.cle_matiere(s.label)
      ))
  );
$$;

create or replace function study.matiere_autorisee_professeur(p_profil uuid,p_espace uuid)
returns boolean language sql stable security definer
set search_path=pg_catalog,study as $$
  select exists (
    select 1 from study.teaching_spaces ts
    join study.organizations o on o.id=ts.organization_id
    join study.subjects s on s.id=ts.subject_id
    where ts.id=p_espace and (not o.autonome and not exists (
      select 1 from study.teacher_subject_declarations d where d.profile_id=p_profil
    ) or exists (
      select 1 from study.teacher_subject_declarations d
       where d.profile_id=p_profil and d.subject_key=study.cle_matiere(s.label)
    ))
  );
$$;

-- La validation d'un collègue réutilise une discipline existante même si son
-- accentuation varie (Mathématiques / Mathematiques / Maths). Sans ceci un
-- lycée déjà peuplé ferait échouer l'approbation sur subjects_code_key.
create or replace function study.classe_decider_demande(p_demande uuid,p_accepter boolean)
returns text language plpgsql security definer
set search_path=pg_catalog,study as $$
declare
  r study.membership_requests%rowtype;
  moi uuid:=study.current_user_id();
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
      'sujet|'||r.organization_id::text||'|'||study.cle_matiere(matiere_propre),0));
    select s.id into sujet from study.subjects s
      where s.organization_id=r.organization_id
        and study.cle_matiere(s.label)=study.cle_matiere(matiere_propre)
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
