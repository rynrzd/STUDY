-- Restreindre les candidats avant les vérifications de droits par classe.
create or replace function study.mes_contextes()
returns table (
  classe uuid,
  libelle text,
  annee text,
  organisation uuid,
  role text
)
language sql
stable
security definer
set search_path = pg_catalog, study
as $$
  with moi as (select study.current_user_id() as id)
  select c.id, c.label, y.label, c.organization_id,
         case when study.est_delegue(c.id) then 'delegue' else 'eleve' end
    from study.class_enrollments ce
    join moi on ce.profile_id = moi.id
    join study.classes c on c.id = ce.class_id and c.archived_at is null
    join study.academic_years y on y.id = c.academic_year_id
   where study.est_inscrit_classe(c.id)
  union
  select c.id, c.label, y.label, c.organization_id, 'professeur'
    from study.classes c
    join study.academic_years y on y.id = c.academic_year_id
   where c.archived_at is null
     and c.id in (
       select ts.class_id from study.teacher_assignments ta
       join study.teaching_spaces ts on ts.id = ta.teaching_space_id
       where ta.profile_id = (select study.current_user_id())
       union all
       select titulaire.id from study.classes titulaire
       where titulaire.professeur_principal = (select study.current_user_id())
     )
     and study.enseigne_classe(c.id)
     and not study.est_inscrit_classe(c.id)
  order by 2;
$$;

-- Compter les messages visibles sous RLS sans énumérer tous les salons.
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
    (select count(*)
       from study.messages_salon m
       join study.salons s on s.id = m.salon_id and s.archived_at is null
       left join study.lectures_salon l on l.salon_id = m.salon_id
         and l.profile_id = (select study.current_user_id())
       where m.deleted_at is null and m.hidden_at is null
         and m.author_id <> (select study.current_user_id())
         and m.created_at > coalesce(l.lu_jusqu_a, '-infinity'::timestamptz)),
    coalesce((select p.copies_locales from study.preferences_notifications p
      where p.profile_id = study.current_user_id()), false);
$$;

revoke all on function study.contexte_navigation() from public, anon, service_role;
grant execute on function study.contexte_navigation() to authenticated;
notify pgrst, 'reload schema';
