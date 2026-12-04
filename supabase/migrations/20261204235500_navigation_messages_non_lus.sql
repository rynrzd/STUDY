create or replace function study.contexte_navigation()
returns table (contextes jsonb, notifications bigint, messages bigint, copies_locales boolean)
language plpgsql
stable
security invoker
set search_path = pg_catalog, study
as $$
begin
  return query select
    coalesce((select jsonb_agg(to_jsonb(c) order by c.libelle, c.classe, c.role)
      from study.mes_contextes() c), '[]'::jsonb),
    (select count(*) from study.nouveautes n where n.lu_le is null),
    (select count(*)
       from study.messages_salon m
       left join study.lectures_salon l on l.salon_id = m.salon_id
         and l.profile_id = (select study.current_user_id())
       where m.deleted_at is null and m.hidden_at is null
         -- La lecture d’un salon ne sert que pour un message candidat.
         and (select s.archived_at is null from study.salons s where s.id = m.salon_id)
         and m.author_id <> (select study.current_user_id())
         and m.created_at > coalesce(l.lu_jusqu_a, '-infinity'::timestamptz)),
    coalesce((select p.copies_locales from study.preferences_notifications p
      where p.profile_id = study.current_user_id()), false);
end;
$$;

revoke all on function study.contexte_navigation() from public, anon, service_role;
grant execute on function study.contexte_navigation() to authenticated;
notify pgrst, 'reload schema';
