create or replace function study.mes_cours()
returns table (
  id uuid, matiere text, classe text, class_id uuid, enseignants text, seances integer,
  chapitre_courant text, derniere_publication timestamptz, enseigne boolean
)
language sql
stable
security definer
set search_path = pg_catalog, study
as $$
  -- Sélectionner les seuls espaces possibles avant les contrôles d’accès.
  -- Les droits et les dates restent vérifiés par attends_space et teaches_space.
  with sujet as materialized (select study.current_user_id() as id),
  candidats as materialized (
    select ts.id, ts.subject_id, ts.class_id, ts.group_id
      from study.teaching_spaces ts
     where ts.archived_at is null and (
       ts.class_id in (select ce.class_id from study.class_enrollments ce where ce.profile_id = (select id from sujet))
       or ts.group_id in (select gm.group_id from study.group_memberships gm where gm.profile_id = (select id from sujet))
       or ts.id in (select ta.teaching_space_id from study.teacher_assignments ta where ta.profile_id = (select id from sujet))
     )
  )
  select ts.id, sub.label, coalesce(c.label, g.label), ts.class_id,
         (select string_agg(p.first_name || ' ' || p.last_name, ', ' order by p.last_name)
            from study.teacher_assignments ta join study.profiles p on p.id = ta.profile_id
           where ta.teaching_space_id = ts.id and ta.starts_on <= current_date
             and (ta.ends_on is null or ta.ends_on >= current_date)),
         (select count(*)::int from study.lessons l
           where l.teaching_space_id = ts.id and l.state = 'publiee' and l.archived_at is null),
         (select ch.label from study.lessons l join study.chapters ch on ch.id = l.chapter_id
           where l.teaching_space_id = ts.id and l.state = 'publiee' and l.archived_at is null
           order by l.published_at desc nulls last limit 1),
         (select max(l.published_at) from study.lessons l
           where l.teaching_space_id = ts.id and l.state = 'publiee' and l.archived_at is null),
         study.teaches_space(ts.id)
    from candidats ts
    join study.subjects sub on sub.id = ts.subject_id
    left join study.classes c on c.id = ts.class_id
    left join study.teaching_groups g on g.id = ts.group_id
   where (study.attends_space(ts.id) or study.teaches_space(ts.id))
   order by sub.label, 3;
$$;
