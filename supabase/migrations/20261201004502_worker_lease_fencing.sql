-- Migration appliquée après le durcissement des permissions (20261201004501).
-- Un bail expiré peut être repris pendant que le worker précédent travaille.
-- Chaque prise reçoit un jeton différent : seul le détenteur du bail courant
-- peut battre, terminer ou échouer le travail. La vérification du seul UUID
-- du job ne suffit pas (en particulier après une reprogrammation du Studio).
alter table study_prive.jobs add column if not exists lease_token uuid;

create or replace function study_prive.prendre_job(types text[], worker text, bail_secondes integer default 300)
returns study_prive.jobs
language plpgsql security definer
set search_path = pg_catalog, study_prive
as $fn$
declare
  choisi study_prive.jobs;
begin
  select * into choisi from study_prive.jobs j
   where j.kind = any(types)
     and ((j.state = 'en_attente' and j.scheduled_at <= now())
       or (j.state = 'en_cours' and j.locked_until < now()))
     and j.attempts < j.max_attempts
   order by j.scheduled_at for update skip locked limit 1;
  if not found then return null; end if;

  update study_prive.jobs
     set state = 'en_cours', attempts = attempts + 1,
         locked_until = now() + make_interval(secs => greatest(1, least(bail_secondes, 3600))),
         locked_by = left(coalesce(worker, 'worker'), 60),
         lease_token = gen_random_uuid(), heartbeat_at = now()
   where id = choisi.id returning * into choisi;
  return choisi;
end;
$fn$;

-- La forme de la réponse change : PostgreSQL impose de recréer la fonction.
drop function study.travaux_prendre(text[], text, integer);
create function study.travaux_prendre(p_types text[], p_worker text, p_bail_secondes integer default 120)
returns table (id uuid, kind text, payload jsonb, attempts integer, max_attempts integer, lease_token uuid)
language plpgsql security definer
set search_path = pg_catalog, study, study_prive
as $fn$
declare
  pris study_prive.jobs;
begin
  pris := study_prive.prendre_job(p_types, p_worker, p_bail_secondes);
  if pris.id is null then return; end if;
  id := pris.id;
  kind := pris.kind;
  payload := pris.payload;
  attempts := pris.attempts;
  max_attempts := pris.max_attempts;
  lease_token := pris.lease_token;
  return next;
end;
$fn$;

drop function study.travaux_terminer(uuid);
create function study.travaux_terminer(p_job uuid, p_bail uuid)
returns boolean
language sql security definer
set search_path = pg_catalog, study, study_prive
as $fn$
  with termine as (
    update study_prive.jobs
       set state = 'termine', finished_at = now(), locked_until = null,
           locked_by = null, lease_token = null
     where id = p_job and state = 'en_cours' and lease_token = p_bail
       and locked_until > now()
     returning id
  )
  select exists(select 1 from termine);
$fn$;

drop function study.travaux_echouer(uuid, text);
create function study.travaux_echouer(p_job uuid, p_bail uuid, p_motif text)
returns boolean
language plpgsql security definer
set search_path = pg_catalog, study, study_prive
as $fn$
declare
  ligne study_prive.jobs;
begin
  select * into ligne from study_prive.jobs
   where id = p_job and state = 'en_cours' and lease_token = p_bail
     and locked_until > now()
   for update;
  if not found then return false; end if;

  update study_prive.jobs
     set state = case when ligne.attempts >= ligne.max_attempts then 'abandonne' else 'en_attente' end,
         last_error = left(coalesce(p_motif, 'erreur inconnue'), 500),
         finished_at = case when ligne.attempts >= ligne.max_attempts then now() else null end,
         scheduled_at = case when ligne.attempts >= ligne.max_attempts then ligne.scheduled_at
           else now() + make_interval(secs => least(300, power(2, ligne.attempts)::int * 10)) end,
         locked_until = null, locked_by = null, lease_token = null
   where id = p_job;
  return true;
end;
$fn$;

drop function study.travaux_battement(uuid, integer);
create function study.travaux_battement(p_job uuid, p_bail uuid, p_bail_secondes integer default 120)
returns boolean
language sql security definer
set search_path = pg_catalog, study, study_prive
as $fn$
  with prolonge as (
    update study_prive.jobs
       set heartbeat_at = now(),
           locked_until = now() + make_interval(secs => greatest(1, least(p_bail_secondes, 3600)))
     where id = p_job and state = 'en_cours' and lease_token = p_bail
       and locked_until > now()
     returning id
  )
  select exists(select 1 from prolonge);
$fn$;

revoke all on function study.travaux_prendre(text[], text, integer) from public, anon, authenticated;
revoke all on function study.travaux_terminer(uuid, uuid) from public, anon, authenticated;
revoke all on function study.travaux_echouer(uuid, uuid, text) from public, anon, authenticated;
revoke all on function study.travaux_battement(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function study.travaux_prendre(text[], text, integer) to service_role;
grant execute on function study.travaux_terminer(uuid, uuid) to service_role;
grant execute on function study.travaux_echouer(uuid, uuid, text) to service_role;
grant execute on function study.travaux_battement(uuid, uuid, integer) to service_role;

notify pgrst, 'reload schema';
