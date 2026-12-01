-- Migration appliquée après la déclaration des matières (version 20261129184233).
-- Le rôle générique éditeur n'est pas une capacité d'administration.
-- Les fonctions service_role revérifient celle-ci à chaque mutation, sans
-- supposer qu'un gabarit de page ou une Server Action l'a déjà fait.

create or replace function study.admin_capacite(p_acteur uuid)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, study, study_prive
as $$
  select exists (
    select 1 from study_prive.editor_staff e
     where e.profile_id = p_acteur and e.state = 'active'
       and 'administration' = any (e.capabilities)
  );
$$;
revoke all on function study.admin_capacite(uuid) from public, anon, authenticated;
grant execute on function study.admin_capacite(uuid) to service_role;

create or replace function study.admin_creer_etablissement(
  p_acteur uuid,
  p_nom text,
  p_code text,
  p_slug text,
  p_type text,
  p_commune text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, study, study_prive
as $$
declare
  nouvelle uuid;
begin
  if not exists (
    select 1 from study_prive.editor_staff
     where profile_id = p_acteur and state = 'active'
       and 'administration' = any (capabilities)
  ) then
    raise exception 'acteur non habilite';
  end if;

  insert into study.organizations (name, public_code, slug, legal_kind, commune, state)
  values (p_nom, upper(btrim(p_code)), lower(btrim(p_slug)), p_type, p_commune, 'preparation')
  returning id into nouvelle;

  insert into study.audit_events (organization_id, actor_id, actor_kind, action, object_kind, object_id, metadata)
  values (nouvelle, p_acteur, 'editeur', 'creation_etablissement', 'organization', nouvelle,
          jsonb_build_object('code', upper(btrim(p_code))));

  return nouvelle;
end;
$$;

create or replace function study.admin_changer_etat_etablissement(
  p_acteur uuid,
  p_organisation uuid,
  p_etat text,
  p_motif text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, study, study_prive
as $$
begin
  if not exists (
    select 1 from study_prive.editor_staff
     where profile_id = p_acteur and state = 'active'
       and 'administration' = any (capabilities)
  ) then
    raise exception 'acteur non habilite';
  end if;

  if length(btrim(coalesce(p_motif, ''))) < 10 then
    raise exception 'un motif d au moins dix caracteres est exige';
  end if;

  update study.organizations set state = p_etat where id = p_organisation;
  if not found then
    raise exception 'etablissement introuvable';
  end if;

  -- Suspendre un établissement coupe les sessions en cours : laisser une
  -- session ouverte pendant huit heures viderait la mesure de son sens.
  if p_etat in ('suspendu', 'archive') then
    update study_prive.sessions
       set revoked_at = now(), revoked_reason = 'etablissement_suspendu'
     where organization_id = p_organisation and revoked_at is null;
  end if;

  insert into study.audit_events (organization_id, actor_id, actor_kind, action, object_kind, object_id, reason)
  values (p_organisation, p_acteur, 'editeur', 'changement_etat_etablissement', 'organization',
          p_organisation, left(p_motif, 500));
end;
$$;

create or replace function study.admin_creer_administrateur(
  p_acteur uuid,
  p_organisation uuid,
  p_profile uuid,
  p_prenom text,
  p_nom text,
  p_email text,
  p_identifiant text,
  p_alias text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, study, study_prive
as $$
begin
  if not exists (
    select 1 from study_prive.editor_staff
     where profile_id = p_acteur and state = 'active'
       and 'administration' = any (capabilities)
  ) then
    raise exception 'acteur non habilite';
  end if;

  insert into study.profiles (id, first_name, last_name, professional_email)
  values (p_profile, p_prenom, p_nom, lower(btrim(p_email)));

  insert into study.organization_memberships
    (organization_id, profile_id, roles, local_login, account_state, state, must_change_password)
  values (p_organisation, p_profile, array['admin_etablissement']::study.role_type[],
          lower(btrim(p_identifiant)), 'a_activer', 'active', true);

  insert into study_prive.auth_aliases (organization_id, profile_id, local_login, alias, kind)
  values (p_organisation, p_profile, lower(btrim(p_identifiant)), p_alias, 'email_professionnel');

  insert into study.audit_events (organization_id, actor_id, actor_kind, action, object_kind, object_id, metadata)
  values (p_organisation, p_acteur, 'editeur', 'creation_administrateur', 'profile', p_profile,
          jsonb_build_object('identifiant', lower(btrim(p_identifiant))));
end;
$$;

create or replace function study.admin_suspendre_compte(
  p_acteur uuid,
  p_organisation uuid,
  p_profile uuid,
  p_motif text
)
returns void
language plpgsql
security definer
set search_path = pg_catalog, study, study_prive
as $$
begin
  if not exists (
    select 1 from study_prive.editor_staff
     where profile_id = p_acteur and state = 'active'
       and 'administration' = any (capabilities)
  ) then
    raise exception 'acteur non habilite';
  end if;

  if length(btrim(coalesce(p_motif, ''))) < 10 then
    raise exception 'un motif d au moins dix caracteres est exige';
  end if;

  update study.organization_memberships
     set account_state = 'suspendu', suspended_at = now()
   where organization_id = p_organisation and profile_id = p_profile;

  if not found then
    raise exception 'adhesion introuvable';
  end if;

  update study_prive.sessions
     set revoked_at = now(), revoked_reason = 'compte_suspendu'
   where profile_id = p_profile and revoked_at is null;

  insert into study.audit_events (organization_id, actor_id, actor_kind, action, object_kind, object_id, reason)
  values (p_organisation, p_acteur, 'editeur', 'suspension_compte', 'profile', p_profile, left(p_motif, 500));
end;
$$;

-- Journal d'audit : lecture paginée, tous établissements confondus.
create or replace function study.admin_journal(
  p_acteur uuid,
  p_limite integer default 100
)
returns table (
  id              bigint,
  organisation    text,
  acteur          text,
  actor_kind      text,
  action          text,
  object_kind     text,
  reason          text,
  metadata        jsonb,
  created_at      timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, study, study_prive
as $$
  select
    a.id,
    o.name,
    coalesce(p.first_name || ' ' || p.last_name, 'système'),
    a.actor_kind,
    a.action,
    a.object_kind,
    a.reason,
    a.metadata,
    a.created_at
  from study.audit_events a
  left join study.organizations o on o.id = a.organization_id
  left join study.profiles p on p.id = a.actor_id
  where exists (
    select 1 from study_prive.editor_staff e
     where e.profile_id = p_acteur and e.state = 'active'
       and 'administration' = any (e.capabilities)
  )
  order by a.created_at desc
  limit least(coalesce(p_limite, 100), 500);
$$;



-- Les accusés de remise ne peuvent pas être fabriqués par un DML direct.
-- Les fonctions de remise sont exécutées sous service_role et conservent leurs
-- vérifications de dates, destinataires et politique de remplacement.
revoke insert, update, delete on study.submissions, study.submission_versions
  from anon, authenticated;

drop policy if exists submissions_owner on study.submissions;
create policy submissions_owner_read on study.submissions
  for select to authenticated
  using (profile_id = study.current_user_id());

drop policy if exists submission_versions_owner_insert on study.submission_versions;

-- Une RPC SECURITY DEFINER recontrôle l'appartenance courante au salon.
create or replace function study.salon_joindre(p_message uuid, p_fichier uuid)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, study
as $fn$
declare
  le_message study.messages_salon%rowtype;
  nb integer;
begin
  select * into le_message from study.messages_salon m where m.id = p_message;
  if not found or le_message.author_id <> study.current_user_id() or le_message.deleted_at is not null then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  if not study.salon_lisible(le_message.salon_id) then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  if not exists (
    select 1 from study.files f
     where f.id = p_fichier and f.owner_id = study.current_user_id()
       and f.organization_id = le_message.organization_id
       and f.attached_kind = 'message' and f.deleted_at is null
       and (f.attached_id is null or f.attached_id = p_message)
       and f.state in ('reserve', 'transfere', 'analyse', 'propre', 'disponible')
       and coalesce(f.mime_detected, f.mime_declared) in ('application/pdf', 'image/jpeg', 'image/png', 'image/webp')
       and f.byte_size <= 20 * 1024 * 1024
  ) then
    raise exception 'PIECE_INVALIDE' using errcode = '22023';
  end if;
  select count(*) into nb from study.pieces_salon p where p.message_id = p_message;
  if nb >= 3 then
    raise exception 'TROP_DE_PIECES' using errcode = '22023';
  end if;
  insert into study.pieces_salon (message_id, organization_id, file_id)
  values (p_message, le_message.organization_id, p_fichier)
  on conflict do nothing;
  update study.files set attached_id = p_message where id = p_fichier and attached_id is null;
  return true;
end;
$fn$;

revoke all on function study.salon_joindre(uuid, uuid) from public, anon;
grant execute on function study.salon_joindre(uuid, uuid) to authenticated, service_role;

-- Une version privée du Studio ne doit pas pouvoir être attribuée par un
-- utilisateur à un document d'un autre auteur ou d'un autre établissement.
-- On conserve volontairement l'absence de FK pour que les sauvegardes restent
-- restaurables (content_versions est chargé avant studio_documents).
drop policy if exists content_versions_write on study.content_versions;
create policy content_versions_write on study.content_versions
  for all to authenticated
  using (created_by = study.current_user_id())
  with check (
    created_by = study.current_user_id()
    and study.is_active_member(organization_id)
    and (
      studio_document_id is null
      or exists (
        select 1 from study.studio_documents d
         where d.id = studio_document_id
           and d.organization_id = study.content_versions.organization_id
           and d.owner_id = study.current_user_id()
      )
    )
  );
