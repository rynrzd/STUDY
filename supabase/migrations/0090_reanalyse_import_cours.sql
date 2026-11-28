-- Relancer un même PDF source doit recréer un travail exécutable.
-- L'ancienne clé (document, fichier) était idempotente mais gardait le nombre
-- d'essais de la première conversion ; au bout de trois analyses, le job ne
-- pouvait plus être pris par study_prive.prendre_job.
create or replace function study.programmer_import_cours(
  p_organisation uuid,
  p_document uuid,
  p_fichier uuid
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, study, study_prive
as $fn$
declare
  doc study.studio_documents%rowtype;
  job uuid;
begin
  select * into doc from study.studio_documents where id = p_document;
  if not found or doc.organization_id <> p_organisation then
    raise exception 'document introuvable';
  end if;

  if not exists (
    select 1 from study.files
     where id = p_fichier and organization_id = p_organisation and owner_id = doc.owner_id
  ) then
    raise exception 'fichier introuvable';
  end if;

  insert into study_prive.jobs (organization_id, kind, payload, idempotency_key, max_attempts)
  values (
    p_organisation,
    'import_cours',
    jsonb_build_object(
      'document', p_document::text,
      'fichier', p_fichier::text,
      'proprietaire', doc.owner_id::text,
      'organisation', p_organisation::text
    ),
    p_document::text || ':' || p_fichier::text,
    3
  )
  on conflict (kind, idempotency_key) where idempotency_key is not null
  do update set state = 'en_attente', attempts = 0, max_attempts = 3,
                scheduled_at = now(), locked_until = null, locked_by = null,
                heartbeat_at = null, finished_at = null, last_error = null
  returning id into job;

  return job;
end;
$fn$;

revoke all on function study.programmer_import_cours(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function study.programmer_import_cours(uuid, uuid, uuid) to service_role;

notify pgrst, 'reload schema';
