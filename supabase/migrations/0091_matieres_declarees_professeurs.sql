-- 0091 — Une discipline déclarée est un périmètre durable, pas un simple
-- souhait modifiable dans les métadonnées Auth. Les établissements administrés
-- conservent leur système historique d'affectations ; la règle supplémentaire
-- s'applique aux espaces autonomes.

create or replace function study.cle_matiere(p_libelle text)
returns text language sql immutable
set search_path = pg_catalog
as $$
  select case
    when brut in ('maths','mathematique','mathematiques') then 'mathematiques'
    when brut in ('si','sciencesingenieur','sciencesdelingenieur') then 'sciencesdelingenieur'
    when brut in ('artsplastiques','arts') then 'arts'
    else brut
  end
  from (select regexp_replace(
    lower(translate(btrim(coalesce(p_libelle,'')),
      'àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ',
      'aaaeeeeiioouuucAAAEEEEIIOOUUUC')),
    '[^a-z0-9]', '', 'g') as brut) s;
$$;

create table study.teacher_subject_declarations (
  profile_id uuid not null references study.profiles(id) on delete cascade,
  subject_key text not null,
  label text not null check (length(label) between 2 and 80),
  declared_at timestamptz not null default now(),
  primary key (profile_id,subject_key),
  constraint teacher_subject_allowed check (subject_key in (
    'mathematiques','francais','anglais','physiquechimie','svt',
    'histoiregeographie','espagnol','allemand','philosophie','ses',
    'nsi','sciencesdelingenieur','sti2d','etlv','eps',
    'enseignementscientifique','snt','hggsp','hlp','llcer',
    'italien','chinois','latin','grecancien','arts',
    'technologie','economiegestion','management',
    'architectureetconstruction','energiesetenvironnement',
    'innovationtechnologiqueetecoconception','systemesdinformationetnumerique'
  )),
  constraint teacher_subject_key_matches_label check (subject_key=study.cle_matiere(label))
);
alter table study.teacher_subject_declarations enable row level security;
grant select on study.teacher_subject_declarations to authenticated;
grant all on study.teacher_subject_declarations to service_role;
create policy teacher_subject_own_read on study.teacher_subject_declarations
  for select to authenticated using (profile_id=study.current_user_id());

-- L'écriture est définitivement « une seule déclaration » pour ce compte.
-- Seules les données confirmées par le professeur dans ce formulaire sont
-- enregistrées ; aucun changement du user_metadata ne modifie cette table.
create or replace function study_prive.ecrire_matieres_professeur(p_profil uuid, p_matieres text[])
returns void language plpgsql security definer
set search_path=pg_catalog,study,study_prive as $$
declare total integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('matieres|'||p_profil::text,0));
  total:=coalesce(array_length(p_matieres,1),0);
  if total < 1 or total > 12 or exists(
    select 1 from unnest(p_matieres) m
     where m is null or length(btrim(m)) not between 2 and 80
       or study.cle_matiere(m) not in (
         'mathematiques','francais','anglais','physiquechimie','svt',
         'histoiregeographie','espagnol','allemand','philosophie','ses',
         'nsi','sciencesdelingenieur','sti2d','etlv','eps',
         'enseignementscientifique','snt','hggsp','hlp','llcer',
         'italien','chinois','latin','grecancien','arts','technologie',
         'economiegestion','management','architectureetconstruction',
         'energiesetenvironnement','innovationtechnologiqueetecoconception',
         'systemesdinformationetnumerique'
       )
  ) or (select count(distinct study.cle_matiere(m)) from unnest(p_matieres) m) <> total
  then raise exception 'MATIERES_INVALIDES' using errcode='22023'; end if;

  if exists (select 1 from study.teacher_subject_declarations where profile_id=p_profil) then
    -- Rejeu d'une confirmation email : uniquement la liste strictement identique.
    if total <> (select count(*) from study.teacher_subject_declarations where profile_id=p_profil)
      or exists (
        select study.cle_matiere(m) from unnest(p_matieres) m
        except select subject_key from study.teacher_subject_declarations where profile_id=p_profil
      ) then raise exception 'MATIERES_DEJA_DEFINIES' using errcode='42501'; end if;
    return;
  end if;
  insert into study.teacher_subject_declarations(profile_id,subject_key,label)
    select p_profil,study.cle_matiere(m),btrim(m) from unnest(p_matieres) m;
end;
$$;
revoke all on function study_prive.ecrire_matieres_professeur(uuid,text[]) from public,anon,authenticated;
grant execute on function study_prive.ecrire_matieres_professeur(uuid,text[]) to service_role;

-- Variante de la préparation initiale : la création du compte et la sélection
-- de ses matières doivent réussir ou être annulées dans la même transaction.
create or replace function study.professeur_autonome_preparer(
  p_profile uuid,p_prenom text,p_nom text,p_email text,p_matieres text[]
) returns uuid language plpgsql security definer
set search_path=pg_catalog,study,study_prive as $$
declare org uuid;
begin
  org:=study.professeur_autonome_preparer(p_profile,p_prenom,p_nom,p_email);
  perform study_prive.ecrire_matieres_professeur(p_profile,p_matieres);
  return org;
end;
$$;
revoke all on function study.professeur_autonome_preparer(uuid,text,text,text,text[]) from public,anon,authenticated;
grant execute on function study.professeur_autonome_preparer(uuid,text,text,text,text[]) to service_role;

-- Mise à niveau des comptes autonomes déjà créés : aucun droit implicite.
-- Le professeur choisit UNE fois ses disciplines ; elles sont ensuite figées.
create or replace function study.professeur_declarer_matieres(p_matieres text[])
returns void language plpgsql security definer
set search_path=pg_catalog,study,study_prive as $$
declare moi uuid:=study.current_user_id();
begin
  if moi is null or not exists (
    select 1 from study.organization_memberships m
    join study.organizations o on o.id=m.organization_id
    where m.profile_id=moi and o.autonome and m.state='active'
      and m.account_state='actif' and 'professeur'=any(m.roles)
  ) then raise exception 'NON_ACCESSIBLE' using errcode='42501'; end if;
  perform study_prive.ecrire_matieres_professeur(moi,p_matieres);
end;
$$;
revoke all on function study.professeur_declarer_matieres(text[]) from public,anon;
grant execute on function study.professeur_declarer_matieres(text[]) to authenticated,service_role;

-- Une affectation reste nécessaire ET, dans un espace autonome, sa discipline
-- doit faire partie de celles déclarées. Ce contrôle s'applique aux lectures,
-- aux nouveaux devoirs, aux publications et aux séances via les politiques RLS.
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
      and (not o.autonome or exists (
        select 1 from study.teacher_subject_declarations d
         where d.profile_id=ta.profile_id and d.subject_key=study.cle_matiere(s.label)
      ))
  );
$$;

-- Défense en profondeur : même un RPC SECURITY DEFINER d'invitation ou de
-- création de classe ne peut attribuer une discipline non déclarée.
create or replace function study.verifier_affectation_matiere()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if exists (
    select 1 from study.teaching_spaces ts
    join study.organizations o on o.id=ts.organization_id
    join study.subjects s on s.id=ts.subject_id
    where ts.id=new.teaching_space_id and o.autonome
      and not exists (
        select 1 from study.teacher_subject_declarations d
         where d.profile_id=new.profile_id and d.subject_key=study.cle_matiere(s.label)
      )
  ) then raise exception 'MATIERE_NON_AUTORISEE' using errcode='42501'; end if;
  return new;
end;
$$;
create trigger teacher_assignment_subject_check
  before insert or update of profile_id,teaching_space_id on study.teacher_assignments
  for each row execute function study.verifier_affectation_matiere();

create or replace function study.verifier_demande_matiere()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if new.requested_role='professeur' and exists (
    select 1 from study.organizations o where o.id=new.organization_id and o.autonome
  ) and not exists (
    select 1 from study.teacher_subject_declarations d
     where d.profile_id=new.profile_id and d.subject_key=study.cle_matiere(new.requested_subject)
  ) then raise exception 'MATIERE_NON_AUTORISEE' using errcode='42501'; end if;
  return new;
end;
$$;
create trigger membership_request_subject_check
  before insert or update of requested_subject,requested_role on study.membership_requests
  for each row execute function study.verifier_demande_matiere();

-- Les RPC de publication du Studio utilisent service_role et contournent donc
-- RLS. Un deuxième verrou au niveau des tables empêche qu'elles écrivent un
-- cours d'une discipline étrangère, même pour une ancienne affectation.
create or replace function study.matiere_autorisee_professeur(p_profil uuid,p_espace uuid)
returns boolean language sql stable security definer
set search_path=pg_catalog,study as $$
  select exists (
    select 1 from study.teaching_spaces ts
    join study.organizations o on o.id=ts.organization_id
    join study.subjects s on s.id=ts.subject_id
    where ts.id=p_espace and (not o.autonome or exists (
      select 1 from study.teacher_subject_declarations d
       where d.profile_id=p_profil and d.subject_key=study.cle_matiere(s.label)
    ))
  );
$$;
revoke all on function study.matiere_autorisee_professeur(uuid,uuid) from public,anon,authenticated;
grant execute on function study.matiere_autorisee_professeur(uuid,uuid) to service_role;

create or replace function study.verifier_contenu_matiere()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if not study.matiere_autorisee_professeur(new.created_by,new.teaching_space_id)
  then raise exception 'MATIERE_NON_AUTORISEE' using errcode='42501'; end if;
  return new;
end;
$$;
create trigger lesson_subject_check
  before insert or update of teaching_space_id,created_by,state,content_version_id on study.lessons
  for each row execute function study.verifier_contenu_matiere();
create trigger assignment_subject_check
  before insert or update of teaching_space_id,created_by,state on study.assignments
  for each row execute function study.verifier_contenu_matiere();

create or replace function study.verifier_publication_matiere()
returns trigger language plpgsql security definer
set search_path=pg_catalog,study as $$
begin
  if new.withdrawn_at is null and
     not study.matiere_autorisee_professeur(new.published_by,new.teaching_space_id)
  then raise exception 'MATIERE_NON_AUTORISEE' using errcode='42501'; end if;
  return new;
end;
$$;
create trigger lesson_publication_subject_check
  before insert or update of teaching_space_id,published_by,published_at,withdrawn_at
    on study.lesson_publications
  for each row execute function study.verifier_publication_matiere();

notify pgrst,'reload schema';
