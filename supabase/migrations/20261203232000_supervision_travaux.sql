-- Seul le serveur peut lire les compteurs de la file privée.
create or replace function study.travaux_etat()
returns table (en_retard integer, echecs_24h integer)
language sql
stable
security definer
set search_path = pg_catalog, study_prive
as $fonction$
  select
    (select count(*)::int from study_prive.jobs
      where state = 'en_attente' and scheduled_at < now() - interval '15 minutes'),
    (select count(*)::int from study_prive.jobs
      where state in ('echoue', 'abandonne') and finished_at > now() - interval '24 hours');
$fonction$;

revoke all on function study.travaux_etat() from public, anon, authenticated;
grant execute on function study.travaux_etat() to service_role;

notify pgrst, 'reload schema';
