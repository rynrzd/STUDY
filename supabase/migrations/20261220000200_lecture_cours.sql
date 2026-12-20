-- Même identité, mêmes contrôles et même instant de lecture pour toute la page.
create function study.lecture_cours()
returns table (contextes jsonb, notifications bigint, messages bigint, copies_locales boolean,
               cours jsonb, ateliers jsonb)
language sql stable security invoker
set search_path = pg_catalog, study
as $$
  select n.contextes, n.notifications, n.messages, n.copies_locales,
    coalesce((select jsonb_agg(to_jsonb(c)) from study.mes_cours() c), '[]'::jsonb),
    coalesce((select jsonb_agg(to_jsonb(a)) from (
      select t.id, t.titre, t.kind, t.etat from study.ateliers t
      where t.etat <> 'brouillon' order by t.published_at desc limit 6
    ) a), '[]'::jsonb)
  from study.contexte_navigation() n;
$$;
revoke all on function study.lecture_cours() from public, anon, service_role;
grant execute on function study.lecture_cours() to authenticated;
notify pgrst, 'reload schema';
