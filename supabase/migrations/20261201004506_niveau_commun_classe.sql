-- Le niveau d'une classe partagée est commun à ses professeurs et élèves.
-- Seul le professeur responsable ou l'administration du lycée peut le fixer.
create table study.class_level_settings (
  class_id uuid primary key references study.classes(id) on delete cascade,
  level text not null check (level in ('seconde', 'premiere', 'terminale')),
  updated_by uuid not null references study.profiles(id),
  updated_at timestamptz not null default now()
);

alter table study.class_level_settings enable row level security;
alter table study.class_level_settings force row level security;
grant select,insert,update on study.class_level_settings to authenticated;
grant all on study.class_level_settings to service_role;

create policy class_level_settings_read on study.class_level_settings
  for select to authenticated using (
    study.membre_classe(class_id) or study.responsable_classe(class_id)
  );
create policy class_level_settings_write on study.class_level_settings
  for all to authenticated using (
    study.responsable_classe(class_id)
  ) with check (
    study.responsable_classe(class_id) and updated_by=study.current_user_id()
  );
