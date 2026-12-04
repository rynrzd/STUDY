-- Identité utilisée par les politiques RLS et les RPC, y compris via PostgREST.
-- Les jetons de service sans sujet restent utilisables pour les tâches internes.
create or replace function study.current_user_id()
returns uuid
language plpgsql stable security definer
set search_path = pg_catalog
as $$
declare
  claims jsonb := nullif(current_setting('request.jwt.claims', true), '')::jsonb;
  sujet uuid := coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), '')::uuid,
    (claims ->> 'sub')::uuid
  );
begin
  if sujet is null then
    if claims ->> 'role' = 'authenticated' then
      raise insufficient_privilege using message = 'NON_ACCESSIBLE';
    end if;
    -- Contexte SQL interne, posé par le BFF ou la recette sans jeton PostgREST.
    return nullif(current_setting('study.user_id', true), '')::uuid;
  end if;
  -- Les JWT GoTrue contiennent leur session_id. Un JWT déjà signé peut
  -- encore valider sa signature après une déconnexion chez le fournisseur.
  if coalesce(claims ->> 'role', current_setting('request.jwt.claim.role', true)) = 'authenticated'
     and nullif(claims ->> 'session_id', '') is null then
    raise insufficient_privilege using message = 'NON_ACCESSIBLE';
  end if;
  if claims ? 'session_id' then
    if to_regclass('auth.sessions') is null then
      raise insufficient_privilege using message = 'NON_ACCESSIBLE';
    end if;
    if not exists (
      select 1 from auth.sessions a where a.id = (claims ->> 'session_id')::uuid
        and a.user_id = sujet and (a.not_after is null or a.not_after > now())
    ) then
      raise insufficient_privilege using message = 'NON_ACCESSIBLE';
    end if;
  end if;
  if not exists (
    select 1 from study.organization_memberships m
    join study.organizations o on o.id = m.organization_id
    where m.profile_id = sujet and m.state = 'active' and m.account_state = 'actif'
      and not m.must_change_password and o.state in ('actif', 'preparation')
  ) and not exists (
    select 1 from study_prive.editor_staff e where e.profile_id = sujet and e.state = 'active'
  ) then
    raise insufficient_privilege using message = 'NON_ACCESSIBLE';
  end if;
  if coalesce(claims ->> 'aal', 'aal1') <> 'aal2' and study.auth_second_facteur_exige(sujet) then
    raise insufficient_privilege using message = 'NON_ACCESSIBLE';
  end if;
  return sujet;
end;
$$;
revoke all on function study.current_user_id() from public, anon;
grant execute on function study.current_user_id() to authenticated, service_role;

alter table study_prive.auth_aliases enable row level security;
-- Conserver le contrat booléen de cette vérification au premier facteur.
create or replace function study.is_org_admin(org uuid)
returns boolean language sql stable set search_path = pg_catalog
as $$
  select case when study.session_mfa_verifiee()
    then study.has_role(org, 'admin_etablissement') else false end;
$$;

-- Lecture atomique de l'état du compte et de la politique MFA pour le BFF.
-- Le contrat de la première RPC reste disponible au build précédent.
create function study.auth_lire_session_v2(p_empreinte bytea)
returns table (
  id uuid, profile_id uuid, organization_id uuid, scope text, device_kind text,
  niveau_assurance text, idle_expires_at timestamptz, absolute_expires_at timestamptz,
  revoked_at timestamptz, provider_tokens_chiffres bytea, cle_version integer,
  must_change_password boolean, roles text[], prenom text, nom text, organisation text,
  mfa_obligatoire boolean
)
language sql stable security definer set search_path = pg_catalog
as $$
  select s.*, study.auth_second_facteur_exige(s.profile_id)
    from study.auth_lire_session(p_empreinte) s
   where case when s.scope = 'editeur' then exists (
     select 1 from study_prive.editor_staff e where e.profile_id = s.profile_id and e.state = 'active'
   ) else exists (
     select 1 from study.organization_memberships m
     join study.organizations o on o.id = m.organization_id
     where m.profile_id = s.profile_id and m.organization_id = s.organization_id
       and m.state = 'active' and m.account_state in ('actif', 'a_activer')
       and o.state in ('actif', 'preparation')
   ) end;
$$;
revoke all on function study.auth_lire_session_v2(bytea) from public, anon, authenticated;
grant execute on function study.auth_lire_session_v2(bytea) to service_role;

CREATE OR REPLACE FUNCTION study.is_active_member(org uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'study'
AS $function$
  select exists (
    select 1
      from study.organization_memberships m
     join study.organizations o on o.id = m.organization_id
     where o.state in ('actif', 'preparation') and m.organization_id = org
       and m.profile_id = study.current_user_id()
       and m.state = 'active'
       and m.account_state = 'actif'
       -- Activation obligatoire : un secret temporaire n'ouvre que l'activation.
       and m.must_change_password = false
  );
$function$;

CREATE OR REPLACE FUNCTION study.has_role(org uuid, wanted study.role_type)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'study'
AS $function$
  select exists (
    select 1
      from study.organization_memberships m
     join study.organizations o on o.id = m.organization_id
     where o.state in ('actif', 'preparation') and m.organization_id = org
       and m.profile_id = study.current_user_id()
       and m.state = 'active'
       and m.account_state = 'actif'
       and m.must_change_password = false
       and wanted = any (m.roles)
  );
$function$;

CREATE OR REPLACE FUNCTION study.attends_space(space uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'study'
AS $function$
  select exists (
    select 1
      from study.teaching_spaces ts
      join study.organization_memberships m
        on m.organization_id = ts.organization_id
       and m.profile_id = study.current_user_id()
       and m.state = 'active'
       and m.account_state = 'actif'
       and m.must_change_password = false
     join study.organizations o on o.id = m.organization_id
     where ts.id = space and o.state in ('actif', 'preparation')
       and (
         exists (
           select 1
             from study.class_enrollments ce
            where ce.class_id = ts.class_id
              and ce.profile_id = study.current_user_id()
              and ce.starts_on <= current_date
              and (ce.ends_on is null or ce.ends_on >= current_date)
         )
         or exists (
           select 1
             from study.group_memberships gm
            where gm.group_id = ts.group_id
              and gm.profile_id = study.current_user_id()
              and gm.starts_on <= current_date
              and (gm.ends_on is null or gm.ends_on >= current_date)
         )
       )
  );
$function$;

CREATE OR REPLACE FUNCTION study.est_inscrit_classe(classe uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'study'
AS $function$
  select exists (
    select 1
      from study.class_enrollments ce
      join study.organization_memberships m
        on m.organization_id = ce.organization_id
       and m.profile_id = ce.profile_id
     join study.organizations o on o.id = m.organization_id
     where ce.class_id = classe and o.state in ('actif', 'preparation')
       and ce.profile_id = study.current_user_id()
       and ce.starts_on <= current_date
       and (ce.ends_on is null or ce.ends_on >= current_date)
       and m.state = 'active'
       and m.account_state = 'actif'
       and m.must_change_password = false
  );
$function$;

CREATE OR REPLACE FUNCTION study.teaches_space(space uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'study'
AS $function$
  select exists (
    select 1 from study.teacher_assignments ta
    join study.organization_memberships m
      on m.organization_id=ta.organization_id and m.profile_id=ta.profile_id
    join study.teaching_spaces ts on ts.id=ta.teaching_space_id
    join study.organizations o on o.id=ts.organization_id
    join study.subjects s on s.id=ts.subject_id
    where ta.teaching_space_id=space and ta.profile_id=study.current_user_id()
      and ta.starts_on<=current_date and (ta.ends_on is null or ta.ends_on>=current_date)
      and ts.archived_at is null and o.state in ('actif', 'preparation')
      and m.state='active' and m.account_state='actif' and m.must_change_password=false
      and (not o.autonome and not exists (
        select 1 from study.teacher_subject_declarations d where d.profile_id=ta.profile_id
      ) or exists (
        select 1 from study.teacher_subject_declarations d
        where d.profile_id=ta.profile_id and d.subject_key=study.cle_matiere(s.label)
      ))
  );
$function$;

-- La politique lit une fois les adhésions autorisées par requête.
create function study.adhesions_scolaires_actives()
returns setof uuid language sql stable security definer set search_path = pg_catalog
as $$
  select m.organization_id from study.organization_memberships m
    join study.organizations o on o.id = m.organization_id
   where m.profile_id = (select study.current_user_id())
     and m.state = 'active' and m.account_state = 'actif' and not m.must_change_password
     and o.state in ('actif', 'preparation');
$$;
revoke all on function study.adhesions_scolaires_actives() from public, anon;
grant execute on function study.adhesions_scolaires_actives() to authenticated, service_role;

-- Ces contenus relèvent d'une adhésion scolaire. Les permissions explicites
-- des fonctions d'exploitation, de facturation et d'admission sont distinctes.
do $$
declare relation text;
begin
  foreach relation in array array[
    'agenda_evenements', 'annotations', 'assignment_corrections', 'assignment_recipients',
    'assignments', 'ateliers', 'bibliotheque', 'carnet_erreurs', 'chapters', 'class_join_codes',
    'consultation_reponses', 'consultation_syntheses', 'consultations', 'content_versions',
    'decisions', 'delegate_terms', 'demandes_adulte', 'document_versions', 'etats_revision',
    'evaluation_amenagements', 'evaluation_attendus', 'evaluation_copies', 'evaluation_corrections',
    'evaluation_corriges', 'evaluation_photos', 'evaluation_questions', 'evaluation_reponses',
    'evaluations', 'exercice_corriges', 'exercice_versions', 'exercices', 'feedback', 'fiches_revision',
    'files', 'fils_entraide', 'help_signals', 'lesson_blocks', 'lesson_corrections',
    'lesson_publications', 'lessons', 'messages', 'messages_salon', 'messages_salon_versions',
    'moderation_actions', 'notifications', 'notions', 'nouveautes', 'orientation_pistes',
    'passages_incompris', 'personal_notes', 'pieces_salon', 'projets', 'quiz_answer_keys',
    'quiz_attempts', 'quizzes', 'recherche_documents', 'reponses_entraide', 'reports',
    'revision_cards', 'revisions_collectives', 'rework_entries', 'salons', 'sessions_entrainement',
    'shared_documents', 'studio_documents', 'submission_versions', 'submissions', 'tentatives',
    'travaux_faits', 'visites', 'workgroup_members', 'workgroups'
  ] loop
    execute format('create policy adhesion_etablissement on study.%I as restrictive for all to authenticated
      using (organization_id in (select study.adhesions_scolaires_actives()))
      with check (organization_id in (select study.adhesions_scolaires_actives()))', relation);
  end loop;
end;
$$;

-- Sérialise le dernier emplacement et les rejouages sur le message.
CREATE OR REPLACE FUNCTION study.salon_joindre(p_message uuid, p_fichier uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'study'
AS $function$
declare
  le_message study.messages_salon%rowtype;
  nb integer;
begin
  select * into le_message from study.messages_salon m where m.id = p_message for update;
  if not found or le_message.author_id <> study.current_user_id() or le_message.deleted_at is not null then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  if not study.salon_lisible(le_message.salon_id) then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  perform 1 from study.files f where f.id = p_fichier for update;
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
  if exists (select 1 from study.pieces_salon where message_id = p_message and file_id = p_fichier) then
    return true;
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
$function$;

-- Le BFF écarte uniquement sa nouvelle pièce si elle est restée sans lien.
create function study.salon_ecarter_fichier(p_auteur uuid, p_message uuid, p_fichier uuid)
returns text language plpgsql security invoker set search_path = pg_catalog
as $$
declare cle text;
begin
  perform 1 from study.messages_salon where id = p_message for update;
  perform 1 from study.files where id = p_fichier for update;
  update study.files f set state = 'supprime', deleted_at = now()
   where f.id = p_fichier and f.owner_id = p_auteur and f.attached_id = p_message
     and f.attached_kind = 'message' and f.state = 'disponible' and f.bucket = 'course-materials'
     and not exists (select 1 from study.pieces_salon l where l.file_id = f.id)
   returning f.storage_key into cle;
  return cle;
end;
$$;
revoke all on function study.salon_ecarter_fichier(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function study.salon_ecarter_fichier(uuid, uuid, uuid) to service_role;
notify pgrst, 'reload schema';
