-- #105 : moteur uniquement. Aucun changement de comptes ou navigation.
-- Les droits existants sur revision_tenter sont préservés.
create or replace function study.revision_tenter(
  p_version uuid,
  p_reponse jsonb,
  p_client_id uuid,
  p_session uuid default null,
  p_temps_s integer default null
)
returns table (
  tentative_id uuid, correct boolean, explication text, source_lesson_id uuid,
  source_block_id uuid, statut text, prochaine_revision date, rejouee boolean
)
language plpgsql
security definer
set search_path = pg_catalog, study
as $fn$
declare
  moi uuid := study.current_user_id();
  v study.exercice_versions%rowtype;
  ex study.exercices%rowtype;
  corrige study.exercice_corriges%rowtype;
  existante study.tentatives%rowtype;
  juste boolean;
  aide boolean;
  etat study.etats_revision%rowtype;
  nouveau_stade smallint;
  delai integer;
  nouveau_statut text;
  id_tentative uuid;
  delais integer[] := array[1, 3, 7, 14, 30];
begin
  if moi is null then
    raise exception 'NON_AUTHENTIFIE' using errcode = '28000';
  end if;

  -- Sérialise les événements d'un élève, y compris le premier état de notion.
  perform pg_advisory_xact_lock(hashtextextended(moi::text, 105));
  if p_session is not null then
    perform 1 from study.sessions_entrainement se
      where se.id = p_session and se.owner_id = moi and p_version = any(se.versions) for update;
    if not found then raise exception 'NON_ACCESSIBLE' using errcode = '42501'; end if;
    select * into existante from study.tentatives t
      where t.profile_id = moi and t.session_id = p_session and t.exercice_version_id = p_version
      order by t.created_at, t.id limit 1;
    if found then p_client_id := existante.client_attempt_id; end if;
  end if;
  select * into v from study.exercice_versions where id = p_version;
  if not found or v.published_at is null then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  select * into ex from study.exercices where id = v.exercice_id;
  if ex.archived_at is not null or not study.attends_space(ex.teaching_space_id)
     or not exists (select 1 from study.teaching_spaces ts join study.academic_years ay on ay.id=ts.academic_year_id
       where ts.id=ex.teaching_space_id and ts.archived_at is null and ay.archived_at is null and ay.is_current)
     or (ex.lesson_id is not null and not study.seance_lisible_par(moi, ex.lesson_id))
     or (ex.notion_id is not null and not exists (select 1 from study.notions n where n.id = ex.notion_id and n.archived_at is null)) then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  select * into corrige from study.exercice_corriges where exercice_version_id = p_version;

  -- Rejeu : même résultat, aucune progression supplémentaire.
  select * into existante from study.tentatives t where t.profile_id = moi and t.client_attempt_id = p_client_id;
  if found then
    if existante.exercice_version_id <> p_version then
      raise exception 'NON_ACCESSIBLE' using errcode = '42501';
    end if;
    select * into etat from study.etats_revision e where e.profile_id = moi and e.notion_id = ex.notion_id;
    return query select existante.id, existante.correct, corrige.explication, corrige.source_lesson_id,
                        corrige.source_block_id, etat.statut, etat.prochaine_revision, true;
    return;
  end if;

  if p_reponse is null or jsonb_typeof(p_reponse) <> 'object' or octet_length(p_reponse::text) > 16000 then
    raise exception 'REPONSE_INVALIDE' using errcode = '22023';
  end if;

  if (select count(*) from study.tentatives t where t.profile_id = moi and t.created_at > now() - interval '1 minute') >= 60 then
    raise exception 'DEBIT_DEPASSE' using errcode = '54000';
  end if;

  juste := case v.kind
    when 'qcm' then (p_reponse ->> 'index') ~ '^\d+$'
                    and (p_reponse ->> 'index')::int = (corrige.bonne_reponse ->> 'index')::int
    when 'numerique' then (p_reponse ->> 'valeur') ~ '^-?\d+([.,]\d+)?$'
                    and abs(replace(p_reponse ->> 'valeur', ',', '.')::numeric
                            - (corrige.bonne_reponse ->> 'valeur')::numeric)
                        <= coalesce((corrige.bonne_reponse ->> 'tolerance')::numeric, 0)
    else null  -- texte libre : retour indicatif, pas de correction automatique
  end;

  aide := exists (select 1 from study.aides_demandees a where a.profile_id = moi and a.exercice_version_id = p_version);

  insert into study.tentatives
    (organization_id, profile_id, exercice_version_id, session_id, reponse, correct, aide_utilisee,
     client_attempt_id, temps_actif_s)
  values
    (v.organization_id, moi, p_version, p_session, p_reponse, juste, aide, p_client_id,
     least(greatest(coalesce(p_temps_s, 0), 0), 1800))
  on conflict (profile_id, client_attempt_id) do nothing
  returning id into id_tentative;

  if id_tentative is null then
    -- Deux envois simultanés : l'autre a enregistré, on rend son résultat.
    select t.id, t.correct into id_tentative, juste from study.tentatives t
     where t.profile_id = moi and t.client_attempt_id = p_client_id;
    select * into etat from study.etats_revision e where e.profile_id = moi and e.notion_id = ex.notion_id;
    return query select id_tentative, juste, corrige.explication, corrige.source_lesson_id,
                        corrige.source_block_id, etat.statut, etat.prochaine_revision, true;
    return;
  end if;

  if juste is false then
    insert into study.carnet_erreurs (organization_id, owner_id, tentative_id, notion_id, exercice_version_id)
    values (v.organization_id, moi, id_tentative, ex.notion_id, p_version);
  end if;

  if ex.notion_id is not null and juste is not null then
    select * into etat from study.etats_revision e where e.profile_id = moi and e.notion_id = ex.notion_id for update;
    if not found then
      etat.stade := 0;
    end if;

    if not juste then
      nouveau_stade := 0; delai := 1; nouveau_statut := 'a_revoir';
    elsif aide then
      nouveau_stade := etat.stade; delai := 1; nouveau_statut := 'en_cours';
    else
      nouveau_stade := least(etat.stade + 1, 4); delai := delais[etat.stade + 1]; nouveau_statut := 'en_cours';
    end if;

    if juste and study.revision_consolidee(moi, ex.notion_id) then
      nouveau_statut := 'consolide';
    end if;

    insert into study.etats_revision (profile_id, notion_id, organization_id, stade, statut, prochaine_revision, updated_at)
    values (moi, ex.notion_id, v.organization_id, nouveau_stade, nouveau_statut,
            (now() at time zone 'Europe/Paris')::date + delai, now())
    on conflict (profile_id, notion_id) do update
      set stade = excluded.stade, statut = excluded.statut,
          prochaine_revision = excluded.prochaine_revision, updated_at = now();

    select * into etat from study.etats_revision e where e.profile_id = moi and e.notion_id = ex.notion_id;
  end if;

  return query select id_tentative, juste, corrige.explication, corrige.source_lesson_id,
                      corrige.source_block_id, etat.statut, etat.prochaine_revision, false;
end;
$fn$;


-- Préférences privées ; suppression du profil => effacement en cascade.
create table study.pedagogie_preferences (
  owner_id uuid primary key references study.profiles(id) on delete cascade,
  suggestions boolean not null default true,
  duree smallint not null default 10 check (duree in (5,10,20))
);
alter table study.pedagogie_preferences enable row level security;
alter table study.pedagogie_preferences force row level security;
revoke all on study.pedagogie_preferences from public, anon;
grant select, insert, update, delete on study.pedagogie_preferences to authenticated;
grant all on study.pedagogie_preferences to service_role;
create policy pedagogie_soi on study.pedagogie_preferences for all to authenticated
using (owner_id = study.current_user_id()) with check (owner_id = study.current_user_id());

-- Idempotence du geste d'ouverture, y compris deux requêtes simultanées.
alter table study.sessions_entrainement add column pedagogie_cle uuid;
alter table study.sessions_entrainement add column pedagogie_duree smallint check (pedagogie_duree in (5,10,20));
create unique index sessions_pedagogie_cle on study.sessions_entrainement(owner_id, pedagogie_cle)
where pedagogie_cle is not null;

create function study.pedagogie_ouvrir(p_titre text, p_versions uuid[], p_cle uuid, p_duree smallint)
returns uuid language plpgsql security definer set search_path = pg_catalog, study as $$
declare moi uuid := study.current_user_id(); ouverte uuid; v uuid; org uuid;
begin
  if moi is null then raise exception 'NON_AUTHENTIFIE' using errcode = '28000'; end if;
  if p_cle is null or p_duree is null or p_duree not in (5,10,20) or p_versions is null
    or cardinality(p_versions) < 1 or cardinality(p_versions) > (case p_duree when 5 then 2 when 10 then 5 else 10 end)
    or array_position(p_versions, null) is not null
    or cardinality(p_versions) <> (select count(distinct x) from unnest(p_versions) x) then
    raise exception 'EXERCICES_INVALIDES' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(moi::text, 105));
  -- Revérifier les droits même lors d'un rejeu.
  foreach v in array p_versions loop
    if not exists (select 1 from study.exercice_versions ev join study.exercices e on e.id = ev.exercice_id
      join study.notions n on n.id = e.notion_id and n.archived_at is null
      where ev.id = v and ev.published_at is not null and e.archived_at is null
        and study.attends_space(e.teaching_space_id)
        and exists (select 1 from study.teaching_spaces ts join study.academic_years ay on ay.id=ts.academic_year_id
          where ts.id=e.teaching_space_id and ts.archived_at is null and ay.archived_at is null and ay.is_current)
        and (e.lesson_id is null or study.seance_lisible_par(moi, e.lesson_id))
        and not exists (select 1 from study.exercice_versions newer where newer.exercice_id = e.id
          and newer.published_at is not null and newer.version > ev.version)) then
      raise exception 'NON_ACCESSIBLE' using errcode = '42501';
    end if;
  end loop;
  select se.id into ouverte from study.sessions_entrainement se where se.owner_id = moi and se.pedagogie_cle = p_cle;
  if ouverte is not null then return ouverte; end if;
  if (select count(*) from study.sessions_entrainement se where se.owner_id = moi and se.created_at > now() - interval '1 minute') >= 10 then
    raise exception 'DEBIT_DEPASSE' using errcode = '54000';
  end if;
  ouverte := study.entrainement_ouvrir(p_titre, p_versions);
  update study.sessions_entrainement set pedagogie_cle = p_cle, pedagogie_duree = p_duree where id = ouverte;
  return ouverte;
end;
$$;
revoke all on function study.pedagogie_ouvrir(text, uuid[], uuid, smallint) from public, anon;
grant execute on function study.pedagogie_ouvrir(text, uuid[], uuid, smallint) to authenticated;
notify pgrst, 'reload schema';

-- Mesures pédagogiques de la classe actuelle, sans accès aux réponses privées.
-- Le minimum de cinq participants s'applique à toutes les mesures d'une notion.
create function study.pedagogie_classe(p_espace uuid)
returns table(notion_id uuid, notion text, effectif integer, participants integer,
  evaluees integer, reussies integer, non_evaluees integer, a_revoir integer, masque boolean)
language plpgsql stable security definer set search_path = pg_catalog, study as $$
begin
  if not study.teaches_space(p_espace) then raise exception 'NON_ACCESSIBLE' using errcode = '42501'; end if;
  return query
  with inscrits as materialized (select el.profile_id from study.eleves_de_l_espace(p_espace) el),
  mesures as (
    select n.id, n.label, count(distinct t.profile_id)::int as participants,
      count(t.id) filter(where t.correct is not null)::int as evaluees,
      count(t.id) filter(where t.correct is true)::int as reussies,
      count(t.id) filter(where t.correct is null)::int as non_evaluees,
      (select count(*)::int from study.etats_revision er join inscrits i on i.profile_id=er.profile_id
        where er.notion_id=n.id and er.statut='a_revoir') as a_revoir
    from study.notions n
    left join study.exercices e on e.notion_id=n.id and e.teaching_space_id=p_espace and e.archived_at is null
    left join study.exercice_versions v on v.exercice_id=e.id and v.published_at is not null
    left join study.tentatives t on t.exercice_version_id=v.id and t.profile_id in(select i.profile_id from inscrits i)
      and t.created_at >= now()-interval '90 days'
    where n.teaching_space_id=p_espace and n.archived_at is null
    group by n.id,n.label
  )
  select m.id,m.label,(select count(*)::int from inscrits),
    case when m.participants>=5 then m.participants end,
    case when m.participants>=5 then m.evaluees end,
    case when m.participants>=5 then m.reussies end,
    -- Un LEFT JOIN sans tentative ne représente pas une réponse rédigée.
    case when m.participants>=5 then m.non_evaluees end,
    case when m.participants>=5 and m.a_revoir>=5 then m.a_revoir end,
    m.participants<5
  from mesures m order by m.label,m.id limit 200;
end;
$$;
revoke all on function study.pedagogie_classe(uuid) from public, anon;
grant execute on function study.pedagogie_classe(uuid) to authenticated;

-- Support dérivé privé, enregistré atomiquement, toujours à vérifier.
alter table study.studio_documents add column pedagogie_cle uuid;
create unique index studio_pedagogie_cle on study.studio_documents(owner_id,pedagogie_cle) where pedagogie_cle is not null;
create function study.pedagogie_deriver(p_source uuid,p_revision uuid,p_cle uuid,p_corps jsonb)
returns uuid language plpgsql security invoker set search_path = pg_catalog, study as $$
declare source study.studio_documents%rowtype; nouvelle uuid; version_id uuid; moi uuid := study.current_user_id();
begin
  select * into source from study.studio_documents where id=p_source and owner_id=moi and archived_at is null for update;
  if not found or source.current_revision_id is distinct from p_revision or p_cle is null then
    raise exception 'NON_ACCESSIBLE' using errcode = '42501';
  end if;
  if p_corps is null or octet_length(p_corps::text)>200000 or jsonb_typeof(p_corps->'document'->'blocs') is distinct from 'array'
    or jsonb_array_length(p_corps->'document'->'blocs')>200 or coalesce(length(p_corps->'document'->>'titre'),0)=0 then
    raise exception 'DOCUMENT_INVALIDE' using errcode='22023';
  end if;
  select d.id into nouvelle from study.studio_documents d where d.owner_id=moi and d.pedagogie_cle=p_cle;
  if nouvelle is not null then return nouvelle; end if;
  if (select count(*) from study.studio_documents d where d.owner_id=moi and d.created_at>now()-interval '1 minute')>=10 then
    raise exception 'DEBIT_DEPASSE' using errcode='54000';
  end if;
  insert into study.studio_documents(organization_id,owner_id,title,state,pedagogie_cle)
    values(source.organization_id,moi,left(p_corps->'document'->>'titre',120),'a_verifier',p_cle) returning id into nouvelle;
  insert into study.content_versions(organization_id,created_by,studio_document_id,version_number,body)
    values(source.organization_id,moi,nouvelle,1,p_corps || jsonb_build_object('provenance',jsonb_build_object('document',p_source,'revision',p_revision,'type','support-derive-1')))
    returning id into version_id;
  update study.studio_documents set current_revision_id=version_id where id=nouvelle;
  return nouvelle;
end;
$$;
revoke all on function study.pedagogie_deriver(uuid,uuid,uuid,jsonb) from public,anon;
grant execute on function study.pedagogie_deriver(uuid,uuid,uuid,jsonb) to authenticated;
notify pgrst,'reload schema';

-- EXPLAIN sur 50 000 tentatives synthétiques : recherche d'une nouvelle séance
-- p95 6,634 ms -> 0,028 ms ; cas existant 0,012 -> 0,090 ms, sous 1 ms.
-- L'index n'impose aucune unicité rétroactive aux événements historiques.
create index tentatives_session_version_idx on study.tentatives(profile_id,session_id,exercice_version_id)
where session_id is not null;
