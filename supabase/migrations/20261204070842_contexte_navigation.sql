-- Un seul aller-retour pour la coque de l'espace connecté.
-- Les lectures directes conservent leurs politiques RLS et les deux RPC
-- historiques conservent leurs vérifications de contexte et de droits.
create or replace function study.contexte_navigation()
returns table (contextes jsonb, notifications bigint, messages bigint, copies_locales boolean)
language sql
stable
security invoker
set search_path = pg_catalog, study
as $$
  select
    coalesce((select jsonb_agg(to_jsonb(c) order by c.libelle, c.classe, c.role)
      from study.mes_contextes() c), '[]'::jsonb),
    (select count(*) from study.nouveautes n where n.lu_le is null),
    coalesce((select sum(s.non_lus) from study.mes_salons() s), 0),
    coalesce((select p.copies_locales from study.preferences_notifications p
      where p.profile_id = study.current_user_id()), false);
$$;

revoke all on function study.contexte_navigation() from public, anon, service_role;
grant execute on function study.contexte_navigation() to authenticated;
notify pgrst, 'reload schema';
