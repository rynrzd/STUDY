-- Les écritures partagent un verrou de devoir et sérialisent uniquement les
-- remises d’un même élève. Une dépublication attend les remises en cours.
create or replace function study.devoir_remettre(
  p_eleve uuid,
  p_assignment uuid,
  p_file uuid,
  p_idempotence text
)
returns table (
  version_id     uuid,
  numero         integer,
  remis_le       timestamptz,
  en_retard      boolean,
  reference      text
)
language plpgsql
security definer
set search_path = pg_catalog, study, study_prive
as $fn$
declare
  devoir      record;
  copie       uuid;
  org         uuid;
  existante   record;
  rang        integer;
  tardif      boolean;
  etat_metier text;
begin
  select a.id, a.organization_id, a.teaching_space_id, a.due_at, a.state,
         a.submission_mode, a.allow_replacement, a.late_policy, a.archived_at
    into devoir
    from study.assignments a
   where a.id = p_assignment
     for share;

  if not found then
    raise exception 'devoir introuvable';
  end if;

  org := devoir.organization_id;

  -- Contrôle dans la transaction car cette RPC est réservée au rôle de service.
  if not exists (
    select 1
      from study.teaching_spaces ts
      join study.organization_memberships m
        on m.organization_id = ts.organization_id and m.profile_id = p_eleve
      join study.assignment_recipients r
        on r.assignment_id = p_assignment and r.profile_id = m.profile_id
     where ts.id = devoir.teaching_space_id and ts.archived_at is null
       and m.state = 'active' and m.account_state = 'actif'
       and not m.must_change_password and 'eleve' = any(m.roles)
       and r.status = 'concerne'
       and (
         exists (select 1 from study.class_enrollments ce
                  where ce.class_id = ts.class_id and ce.profile_id = p_eleve
                    and ce.starts_on <= current_date
                    and (ce.ends_on is null or ce.ends_on >= current_date))
         or exists (select 1 from study.group_memberships gm
                      where gm.group_id = ts.group_id and gm.profile_id = p_eleve
                        and gm.starts_on <= current_date
                        and (gm.ends_on is null or gm.ends_on >= current_date))
       )
  ) then
    raise exception 'cet eleve ne suit pas ce cours ou ne recoit pas ce devoir';
  end if;

  if devoir.submission_mode not in ('numerique', 'mixte') then
    raise exception 'ce devoir n attend pas de fichier';
  end if;

  etat_metier := study.devoir_etat(
    devoir.state::text, devoir.due_at, devoir.late_policy, devoir.archived_at
  );

  if etat_metier in ('brouillon', 'archive') then
    raise exception 'ce devoir n est pas ouvert';
  end if;
  if etat_metier = 'ferme' then
    raise exception 'la remise est fermee';
  end if;

  tardif := devoir.due_at is not null and now() > devoir.due_at;

  -- L’index unique arbitre la première remise. Le verrou de ligne sérialise
  -- ensuite les versions de cette seule copie, sans bloquer les autres élèves.
  insert into study.submissions (organization_id, assignment_id, profile_id, state)
  values (org, p_assignment, p_eleve, 'non_commence')
  on conflict (assignment_id, profile_id) do nothing;

  select s.id into strict copie
    from study.submissions s
   where s.assignment_id = p_assignment and s.profile_id = p_eleve
     for no key update;

  -- Idempotence : la même clé ne produit qu'une version. Un double clic, un
  -- rechargement, un réseau qui rejoue la requête — un seul rendu.
  if p_idempotence is not null then
    select sv.id, sv.version_number, sv.submitted_at, sv.late
      into existante
      from study.submission_versions sv
     where sv.submission_id = copie and sv.idempotency_key = p_idempotence;

    if found then
      return query
        select existante.id, existante.version_number, existante.submitted_at, existante.late,
               study.remise_reference(existante.id);
      return;
    end if;
  end if;

  -- Remplacer : autorisé seulement si le devoir le prévoit.
  if exists (select 1 from study.submission_versions where submission_id = copie)
     and not devoir.allow_replacement then
    raise exception 'ce devoir n autorise pas le remplacement';
  end if;

  if not exists (
    select 1 from study.files f
    where f.id = p_file and f.organization_id = org and f.owner_id = p_eleve
      and f.state = 'disponible' and f.attached_kind = 'copie'
      -- Les pièces historiques ont parfois été créées sans rattachement.
      and (f.attached_id is null or f.attached_id = p_assignment)
  ) then
    raise exception 'fichier de remise inaccessible';
  end if;

  select coalesce(max(sv.version_number), 0) + 1 into rang
    from study.submission_versions sv where sv.submission_id = copie;

  insert into study.submission_versions
    (organization_id, submission_id, version_number, body, file_id, late, idempotency_key)
  values (org, copie, rang, '{}'::jsonb, p_file, tardif, p_idempotence)
  returning id, version_number, submitted_at, late into existante;

  update study.submissions
     set state = (case when tardif then 'remis_en_retard' else 'remis' end)::study.submission_state,
         submitted_count = submitted_count + 1
   where id = copie;

  return query
    select existante.id, existante.version_number, existante.submitted_at, existante.late,
           study.remise_reference(existante.id);
end;
$fn$;

create function study_prive.devoir_garder_les_remises()
returns trigger language plpgsql security definer
set search_path = pg_catalog, study
as $fn$
begin
  if exists (
    select 1 from study.submissions s
    where s.assignment_id = old.id
      and (s.submitted_count > 0 or s.state in ('remis', 'remis_en_retard'))
  ) then
    raise exception 'DEVOIR_DEJA_REMIS' using errcode = '23514';
  end if;
  return new;
end;
$fn$;

revoke all on function study_prive.devoir_garder_les_remises() from public, anon, authenticated;

create trigger devoir_garder_les_remises
before update of state on study.assignments
for each row when (old.state = 'publiee' and new.state = 'brouillon')
execute function study_prive.devoir_garder_les_remises();
