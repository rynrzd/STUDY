-- Deux orthographes du même groupe et du même niveau ne créent plus deux
-- classes dans la même année scolaire d'un établissement. Un numéro final
-- (STI2D2) désigne le groupe : il n'est jamais interprété comme « seconde ».
create or replace function study.cle_libelle_classe(p_libelle text)
returns text language sql immutable
set search_path = pg_catalog, study as $$
  select case
    when study.normalize_code(p_libelle) ~ '^(PREMIERE|1ERE|1RE)'
      then regexp_replace(study.normalize_code(p_libelle), '^(PREMIERE|1ERE|1RE)', '1')
    when study.normalize_code(p_libelle) ~ '^(TERMINALE|TALE)'
      then regexp_replace(study.normalize_code(p_libelle), '^(TERMINALE|TALE)', 'T')
    when study.normalize_code(p_libelle) ~ '^(SECONDE|2NDE|2DE)'
      then regexp_replace(study.normalize_code(p_libelle), '^(SECONDE|2NDE|2DE)', '2')
    else study.normalize_code(p_libelle)
  end;
$$;

-- Historiquement, certains imports administratifs savent conserver deux
-- intitulés proches sans les fusionner (recette P03b). On ne change pas
-- leur contrat. Ce garde-fou cible EXCLUSIVEMENT la création libre dans
-- un espace autonome ; les classes scolaires sont sélectionnées par ID.
create or replace function study.classes_autonomes_refuser_alias()
returns trigger language plpgsql security definer
set search_path = pg_catalog, study as $$
begin
  if new.archived_at is null and exists (
    select 1 from study.organizations o
    where o.id=new.organization_id and o.autonome
  ) then
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(
      'classe-alias|'||new.organization_id::text||'|'||new.academic_year_id::text
        ||'|'||study.cle_libelle_classe(new.label), 0));
    if exists (
      select 1 from study.classes c
      where c.organization_id=new.organization_id
        and c.academic_year_id=new.academic_year_id
        and c.archived_at is null
        and study.cle_libelle_classe(c.label)=study.cle_libelle_classe(new.label)
    ) then raise exception 'CLASSE_EXISTANTE_REJOINDRE' using errcode='23505'; end if;
  end if;
  return new;
end;
$$;

create trigger classes_autonomes_alias before insert on study.classes
  for each row execute function study.classes_autonomes_refuser_alias();
revoke all on function study.classes_autonomes_refuser_alias() from public, anon, authenticated;
