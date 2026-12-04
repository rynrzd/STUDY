-- Le BFF doit distinguer le fichier retenu du nouveau dépôt après un rejeu.
-- L’ancienne RPC et sa signature restent utilisables au retour arrière.
create function study.devoir_remettre_avec_fichier(
  p_eleve uuid, p_assignment uuid, p_file uuid, p_idempotence text
)
returns table (
  version_id uuid, numero integer, remis_le timestamptz, en_retard boolean,
  reference text, fichier_id uuid
)
language plpgsql volatile security invoker
set search_path = pg_catalog, study
as $fn$
declare
  recu record;
  retenu uuid;
begin
  perform 1 from study.files f where f.id = p_file for update;
  select * into recu from study.devoir_remettre(p_eleve, p_assignment, p_file, p_idempotence);
  select v.file_id into retenu from study.submission_versions v where v.id = recu.version_id;
  return query select recu.version_id, recu.numero, recu.remis_le, recu.en_retard, recu.reference, retenu;
end;
$fn$;

create index submission_versions_file_idx on study.submission_versions (file_id) where file_id is not null;

-- Un dépôt n’est écarté qu’après un refus explicite ou un reçu désignant un
-- autre fichier. Le chemin reste en base pour permettre la réconciliation
-- si le DELETE Storage échoue ou si sa réponse est perdue.
create function study.devoir_ecarter_fichier(p_eleve uuid, p_assignment uuid, p_file uuid)
returns text
language plpgsql volatile security invoker
set search_path = pg_catalog, study
as $fn$
declare
  cle text;
begin
  perform 1 from study.files f where f.id = p_file for update;
  update study.files f set state = 'supprime', deleted_at = clock_timestamp()
   where f.id = p_file and f.owner_id = p_eleve and f.attached_id = p_assignment
     and f.attached_kind = 'copie' and f.bucket = 'course-materials'
     and f.state = 'disponible'
     and not exists (select 1 from study.submission_versions v where v.file_id = f.id)
   returning f.storage_key into cle;
  return cle;
end;
$fn$;

revoke all on function study.devoir_remettre_avec_fichier(uuid, uuid, uuid, text),
  study.devoir_ecarter_fichier(uuid, uuid, uuid) from public, anon, authenticated;
grant execute on function study.devoir_remettre_avec_fichier(uuid, uuid, uuid, text),
  study.devoir_ecarter_fichier(uuid, uuid, uuid) to service_role;
notify pgrst, 'reload schema';
