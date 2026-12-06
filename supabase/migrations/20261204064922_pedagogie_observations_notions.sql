-- #105 : lecture bornée par notion, sans fenêtre globale trompeuse.
create function study.pedagogie_observations(p_notions uuid[],p_courantes boolean default true)
returns table(notion_id uuid,id uuid,version_id uuid,correct boolean,aide boolean,difficulte smallint,date timestamptz)
language plpgsql stable security invoker set search_path=pg_catalog,study as $$
begin
  if p_notions is null or cardinality(p_notions)>50 or array_position(p_notions,null) is not null then
    raise exception 'NOTIONS_INVALIDES' using errcode='22023';
  end if;
  return query
  select n.id,t.id,t.exercice_version_id,t.correct,t.aide_utilisee,t.difficulte,t.created_at
  from study.notions n
  join study.teaching_spaces ts on ts.id=n.teaching_space_id and ts.archived_at is null
  join study.academic_years ay on ay.id=ts.academic_year_id and ay.is_current and ay.archived_at is null
  cross join lateral (
    (select t.id,t.exercice_version_id,t.correct,t.aide_utilisee,v.difficulte,t.created_at
     from study.tentatives t join study.exercice_versions v on v.id=t.exercice_version_id
     join study.exercices e on e.id=v.exercice_id and e.notion_id=n.id
     where t.profile_id=study.current_user_id() and t.correct is not null
       and t.created_at<=now() and (not coalesce(p_courantes,true) or
         (e.archived_at is null and v.published_at is not null and not exists
           (select 1 from study.exercice_versions v2 where v2.exercice_id=e.id and v2.published_at is not null and v2.version>v.version)))
     order by t.created_at desc,t.id desc limit 8)
    union all
    (select t.id,t.exercice_version_id,t.correct,t.aide_utilisee,v.difficulte,t.created_at
     from study.tentatives t join study.exercice_versions v on v.id=t.exercice_version_id
     join study.exercices e on e.id=v.exercice_id and e.notion_id=n.id
     where t.profile_id=study.current_user_id() and t.correct is null
       and t.created_at<=now() and (not coalesce(p_courantes,true) or
         (e.archived_at is null and v.published_at is not null and not exists
           (select 1 from study.exercice_versions v2 where v2.exercice_id=e.id and v2.published_at is not null and v2.version>v.version)))
     order by t.created_at desc,t.id desc limit 8)
  )t
  where n.id=any(p_notions) and n.archived_at is null
  order by n.id,t.created_at desc,t.id desc;
end;
$$;
revoke all on function study.pedagogie_observations(uuid[],boolean) from public,anon;
grant execute on function study.pedagogie_observations(uuid[],boolean) to authenticated;

-- Pagination par identifiant stable. Le compteur et la dernière tentative de
-- chaque version restent exacts même si une notion a plus de huit évaluations.
create function study.pedagogie_activites(p_apres uuid default null,p_limite integer default 100)
returns table(exercice_id uuid,notion_id uuid,version_id uuid,difficulte smallint,kind text,essais bigint,derniere timestamptz)
language plpgsql stable security invoker set search_path=pg_catalog,study as $$
begin
  if p_limite is null or p_limite<1 or p_limite>100 then raise exception 'LIMITE_INVALIDE' using errcode='22023'; end if;
  return query
  select e.id,e.notion_id,v.id,v.difficulte,v.kind,
    (select count(*) from study.tentatives t where t.profile_id=study.current_user_id() and t.exercice_version_id=v.id and t.created_at<=now()),
    (select max(t.created_at) from study.tentatives t where t.profile_id=study.current_user_id() and t.exercice_version_id=v.id and t.created_at<=now())
  from study.exercices e
  join study.notions n on n.id=e.notion_id and n.archived_at is null
  join study.teaching_spaces ts on ts.id=e.teaching_space_id and ts.archived_at is null
  join study.academic_years ay on ay.id=ts.academic_year_id and ay.is_current and ay.archived_at is null
  cross join lateral(select ev.id,ev.difficulte,ev.kind from study.exercice_versions ev
    where ev.exercice_id=e.id and ev.published_at is not null order by ev.version desc limit 1)v
  where e.archived_at is null and (p_apres is null or e.id>p_apres)
    and study.attends_space(e.teaching_space_id)
    and (e.lesson_id is null or exists(select 1 from study.lessons l where l.id=e.lesson_id and l.state='publiee' and l.archived_at is null))
  order by e.id limit p_limite;
end;
$$;
revoke all on function study.pedagogie_activites(uuid,integer) from public,anon;
grant execute on function study.pedagogie_activites(uuid,integer) to authenticated;
create index tentatives_version_recente_idx on study.tentatives(profile_id,exercice_version_id,created_at desc);
notify pgrst,'reload schema';
