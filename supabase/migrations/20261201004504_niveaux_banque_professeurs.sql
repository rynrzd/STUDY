-- Le nom local d'une classe (ex. « 2sti2d ») n'est pas une preuve de niveau.
-- Chaque enseignant peut préciser le cycle utilisé pour SA banque, y compris
-- avant l'approbation d'un lycée. Aucun droit sur une classe n'en découle.
create table study.teacher_bank_levels (
  profile_id uuid not null references study.profiles(id) on delete cascade,
  selection_key text not null,
  level text not null check (level in ('seconde', 'premiere', 'terminale')),
  updated_at timestamptz not null default now(),
  primary key (profile_id, selection_key),
  constraint bank_level_selection_valid check (length(selection_key) between 2 and 200)
);

alter table study.teacher_bank_levels enable row level security;
alter table study.teacher_bank_levels force row level security;
grant select, insert, update, delete on study.teacher_bank_levels to authenticated;
grant all on study.teacher_bank_levels to service_role;

create policy teacher_bank_levels_owner on study.teacher_bank_levels
  for all to authenticated
  using (profile_id = study.current_user_id())
  with check (profile_id = study.current_user_id());

comment on table study.teacher_bank_levels is
  'Choix du niveau pour filtrer les contenus éditoriaux ; ne représente pas une affectation scolaire.';
