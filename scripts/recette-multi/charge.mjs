import assert from "node:assert/strict";
import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import { Agent, createServer, request } from "node:http";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { setTimeout as pause } from "node:timers/promises";
import pg from "pg";
import { chiffrer } from "../../src/lib/chiffrement.ts";

const pgUrl = new URL(process.env.BANC_POSTGRES ?? "");
const rest = new URL(process.env.BANC_POSTGREST ?? "");
assert.equal(process.env.STUDY_ENV_ISOLE, "1");
assert.equal(pgUrl.hostname, "127.0.0.1");
assert.equal(pgUrl.protocol, "postgresql:");
assert.equal(pgUrl.pathname, "/study_multi");
assert.equal(rest.hostname, "127.0.0.1");
assert.equal(rest.protocol, "http:");
assert.equal(rest.pathname, "/");
const jwtSecret = process.env.BANC_JWT_FICTIF;
assert.ok(jwtSecret?.startsWith("study-fictif-"), "Clé du banc fictif requise");
const racines = process.argv.slice(2).map((racine) => resolve(racine));
assert.ok(racines.length >= 1 && racines.length <= 2, "Indiquer les dossiers des builds avant et après");
const etalementMs = Number(process.env.BANC_ETALEMENT_MS ?? "0");
assert.ok(Number.isInteger(etalementMs) && etalementMs >= 0 && etalementMs <= 60_000);

const key = randomBytes(32);
const cron = randomBytes(32).toString("hex");
const jeton = (role, sub, session_id, aal) => {
  const b64 = (valeur) => Buffer.from(JSON.stringify(valeur)).toString("base64url");
  const corps = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ role, sub, session_id, aal, exp: Math.floor(Date.now() / 1000) + 3600 })}`;
  return `${corps}.${createHmac("sha256", jwtSecret).update(corps).digest("base64url")}`;
};
const appel = new Map();
const agent = new Agent({ keepAlive: true, maxSockets: 32 });
let panne = null;
const passerelle = createServer((entree, sortie) => {
  const url = new URL(entree.url, "http://127.0.0.1");
  const chemin = url.pathname;
  appel.set(chemin, (appel.get(chemin) ?? 0) + 1);
  if (panne === "silence" && chemin.startsWith("/rest/v1/")) return;
  if (panne === "sessions" && chemin === "/rest/v1/rpc/auth_lire_session_v2") return;
  if (panne === "travaux" && chemin === "/rest/v1/rpc/travaux_prendre") {
    sortie.writeHead(503, { "content-type": "application/json" }).end('{"message":"indisponible"}');
    return;
  }
  if (chemin.startsWith("/auth/v1/")) {
    if (panne === "auth-silence") return;
    const statut = panne === "auth" ? 503 : 400;
    const contenu = panne === "auth" ? { message: "indisponible" } : { code: "invalid_credentials", message: "Invalid login credentials" };
    sortie.writeHead(statut, { "content-type": "application/json" }).end(JSON.stringify(contenu));
    return;
  }
  if (!chemin.startsWith("/rest/v1/")) {
    sortie.writeHead(404).end();
    return;
  }
  const amont = request(new URL(chemin.slice("/rest/v1".length) + url.search, rest), {
    agent, method: entree.method, headers: { ...entree.headers, host: rest.host },
  }, (reponse) => {
    sortie.writeHead(reponse.statusCode, reponse.headers);
    reponse.pipe(sortie);
  });
  amont.on("error", () => { if (!sortie.headersSent) sortie.writeHead(503); sortie.end(); });
  sortie.on("close", () => amont.destroy());
  entree.pipe(amont);
});

const db = new pg.Client({ connectionString: pgUrl.href, statement_timeout: 15_000 });
const acteurs = [
  ["editeur", "eeeeeeee-1111-4000-8000-000000000001", null],
  ["eleve-a", "aaaaaaaa-2222-4000-8000-000000000001", "aaaaaaaa-0000-4000-8000-000000000001"],
  ["eleve-b", "bbbbbbbb-2222-4000-8000-000000000001", "bbbbbbbb-0000-4000-8000-000000000001"],
  ["professeur", "aaaaaaaa-1111-4000-8000-000000000002", "aaaaaaaa-0000-4000-8000-000000000001"],
];
const cookies = new Map();
const elevesDistincts = process.env.BANC_ELEVES === "1";
const parcoursEleves = [];

async function creerClasses() {
  const cours = [];
  for (let classe = 0; classe < 34; classe++) {
    const prefixe = classe % 2 ? "bbbbbbbb" : "aaaaaaaa";
    const org = `${prefixe}-0000-4000-8000-000000000001`;
    const annee = `${prefixe}-0001-4000-8000-000000000001`;
    const groupe = `bca00000-0000-4000-8000-${String(classe).padStart(12, "0")}`;
    const espace = `bcb00000-0000-4000-8000-${String(classe).padStart(12, "0")}`;
    cours.push(espace);
    await db.query("insert into study.classes (id,organization_id,academic_year_id,label,class_code) values ($1,$2,$3,$4,'BANC') on conflict (id) do nothing",
      [groupe,org,annee,`Seconde pic ${classe + 1}`]);
    await db.query("insert into study.teaching_spaces (id,organization_id,academic_year_id,subject_id,class_id) values ($1,$2,$3,$4,$5) on conflict (id) do nothing",
      [espace,org,annee,`${prefixe}-3334-4000-8000-000000000001`,groupe]);
    for (let i = classe * 30; i < Math.min(1000, (classe + 1) * 30); i++) {
      const profil = `bcc00000-0000-4000-8000-${String(i).padStart(12, "0")}`;
      const nom = "pic." + i;
      await db.query("insert into study.profiles (id,first_name,last_name) values ($1,'Élève','Fictif') on conflict (id) do nothing", [profil]);
      await db.query(`insert into study.organization_memberships
        (organization_id,profile_id,roles,local_login,account_state,activated_at,must_change_password)
        values ($1,$2,array['eleve']::study.role_type[],$3,'actif',now(),false) on conflict do nothing`, [org,profil,nom]);
      await db.query(`insert into study.class_enrollments (organization_id,class_id,profile_id,starts_on,is_principal)
        select $1,$2,$3,current_date-1,true where not exists (select 1 from study.class_enrollments where profile_id=$3 and class_id=$2)`, [org,groupe,profil]);
      acteurs.push([nom, profil, org]);
      parcoursEleves.push(["/app/cours", nom, espace]);
    }
  }
  for (const parcours of parcoursEleves) parcours.push(cours[cours.indexOf(parcours[2]) ^ 1]);
  assert.equal(new Set(parcoursEleves.map(p => p[1])).size, 1000);
}

const instances = Number(process.env.BANC_INSTANCES ?? "1");
assert.ok(Number.isInteger(instances) && instances >= 1 && instances <= 8);
const enfants = [];

async function terrain() {
  const { rows } = await db.query("select slug from study.organizations where slug not like 'banc-multi-%' order by slug");
  if (rows.length === 0) {
    await db.query(await readFile(new URL("../../supabase/seed/seed_recette.sql", import.meta.url), "utf8"));
  } else {
    assert.deepEqual(rows.map(({ slug }) => slug), ["lycee-des-tests-a", "lycee-des-tests-b"]);
  }
  await db.query(`
    update study_prive.editor_staff set capabilities = array['commercial','assistance','administration']
      where profile_id = 'eeeeeeee-1111-4000-8000-000000000001';
    insert into study.organizations (slug, public_code, name, legal_kind, state, created_at)
      select 'banc-multi-' || i, 'BANCM' || i, 'Établissement fictif ' || i, 'public', 'actif',
        '2030-01-01'::timestamptz - i * interval '1 minute'
      from generate_series(1,36) i on conflict (slug) do nothing;
    insert into study.profiles (id, first_name, last_name)
      select md5('banc-multi-' || i)::uuid, 'Élève', 'Fictif ' || i
      from generate_series(1,1200) i on conflict (id) do nothing;
    insert into study.organization_memberships (organization_id, profile_id, roles, local_login, account_state)
      select o.id, md5('banc-multi-' || i)::uuid, array['eleve']::study.role_type[], 'banc.' || lpad(i::text,4,'0'), 'actif'
      from generate_series(1,1200) i join study.organizations o on o.slug = 'banc-multi-1'
      on conflict do nothing;
  `);
  // Même doublure que tests/db/audit-final-acces, dans la base jetable uniquement.
  // Refuser tout schéma Auth existant qui ne porte pas la marque du banc.
  await db.query("create schema if not exists auth");
  const marque = await db.query("select to_regclass('auth.sessions') as sessions, to_regclass('auth.banc_multi_fictif') as banc");
  if (!marque.rows[0].banc) {
    assert.equal(marque.rows[0].sessions, null, "Le banc requiert une base sans serveur Auth");
    await db.query(`create table auth.sessions(id uuid primary key, user_id uuid not null, not_after timestamptz);
      create table auth.banc_multi_fictif(id uuid primary key references auth.sessions(id) on delete cascade)`);
  }
  await db.query("delete from auth.sessions where id in (select id from auth.banc_multi_fictif)");
  if (elevesDistincts) await creerClasses();
  for (const [nom, profil, organisation] of acteurs) {
    const session = randomUUID();
    await db.query(`with fictive as (
      insert into auth.sessions values ($1,$2,now()+interval '1 hour') returning id
    ) insert into auth.banc_multi_fictif select id from fictive`, [session, profil]);
    const cookie = randomBytes(32).toString("base64url");
    const chiffre = chiffrer(JSON.stringify({ access: jeton("authenticated", profil, session, organisation ? "aal1" : "aal2"), expire: new Date(Date.now() + 3600_000).toISOString() }), [{ version: 1, octets: key }]);
    await db.query(`select study.auth_creer_session($1,$2,$3,$4,'personnel',$5,now()+interval '1 hour',now()+interval '2 hours',$6,1)`, [
      profil, organisation, createHash("sha256").update(cookie).digest(), organisation ? "etablissement" : "editeur",
      organisation ? "aal1" : "aal2", Buffer.from(chiffre),
    ]);
    cookies.set(nom, `__Host-avecstudy_session=${cookie}`);
  }
}

const devoirSuivi = "aaaaaaaa-6666-4000-8000-000000000001";
const cheminSuivi = `/professeur/devoirs/${devoirSuivi}`;

async function preparerSuivi() {
  const contexte = `
    from generate_series(1,30) i
    cross join study.assignments a
    join study.teaching_spaces ts on ts.id = a.teaching_space_id
    where a.id = '${devoirSuivi}'
  `;
  await db.query(`
    insert into study.profiles (id, first_name, last_name)
      select md5('banc-suivi-profil-' || i)::uuid, 'Élève', 'Suivi ' || i ${contexte}
      on conflict do nothing;
    insert into study.organization_memberships (organization_id, profile_id, roles, local_login,
        account_state, activated_at, must_change_password)
      select a.organization_id, md5('banc-suivi-profil-' || i)::uuid, array['eleve']::study.role_type[],
        'suivi.' || i, 'actif', now(), false ${contexte}
      on conflict do nothing;
    insert into study.class_enrollments (organization_id, class_id, profile_id, starts_on)
      select a.organization_id, ts.class_id, md5('banc-suivi-profil-' || i)::uuid, current_date-1 ${contexte}
      on conflict do nothing;
    insert into study.submissions (id, organization_id, assignment_id, profile_id, state, submitted_count)
      select md5('banc-suivi-copie-' || i)::uuid, a.organization_id, a.id,
        md5('banc-suivi-profil-' || i)::uuid, 'remis', 1 ${contexte}
      on conflict do nothing;
    insert into study.submission_versions (id, organization_id, submission_id, version_number, body)
      select md5('banc-suivi-version-' || i)::uuid, a.organization_id,
        md5('banc-suivi-copie-' || i)::uuid, 1, '{}'::jsonb ${contexte}
      on conflict do nothing;
    insert into study.feedback (organization_id, submission_version_id, general_comment, created_by)
      select a.organization_id, md5('banc-suivi-version-' || i)::uuid, 'Retour fictif ' || i, a.created_by ${contexte}
      on conflict do nothing;
  `);
}

async function mesurerSuivi(origine, build) {
  const verifier = async () => {
    const rep = await lire(origine, cheminSuivi, "professeur");
    assert.equal(rep.statut, 200);
    for (let i = 1; i <= 30; i++) {
      assert.match(rep.texte, new RegExp(`Retour fictif ${i}[^0-9]`, "u"));
    }
    return rep.ms;
  };
  await verifier();
  appel.clear();
  const mesures = [];
  for (let i = 0; i < 10; i++) mesures.push(await verifier());
  mesures.sort((a, b) => a - b);
  console.log(JSON.stringify({ build, mesure: "suivi-devoir", corrections: 30, passages: mesures.length,
    p50Ms: quantile(mesures, .5), p95Ms: quantile(mesures, .95),
    lecturesCorrections: appel.get("/rest/v1/feedback") ?? 0,
    appelsPostgrest: [...appel].filter(([k]) => k.startsWith("/rest/v1/")).reduce((s, [, n]) => s + n, 0) }));
}

async function lire(origine, chemin, acteur, delai = 30_000) {
  const date = performance.now();
  const response = await fetch(origine + chemin, {
    headers: acteur ? { cookie: cookies.get(acteur) } : {}, redirect: "manual", signal: AbortSignal.timeout(delai),
  });
  const texte = await response.text();
  return { statut: response.status, texte, octets: Buffer.byteLength(texte), ms: performance.now() - date };
}

const liste = "/administration/etablissements";
const trafic = [
  ["/", undefined, "AvecStudy"],
  ["/app/cours", "eleve-a", "aaaaaaaa-4444-4000-8000-000000000001", "bbbbbbbb-4444-4000-8000-000000000001"],
  ["/app/cours", "eleve-b", "bbbbbbbb-4444-4000-8000-000000000001", "aaaaaaaa-4444-4000-8000-000000000001"],
  ["/professeur/classes", "professeur", "Seconde 1"],
  ["/app/devoirs", "eleve-a", "Exercice 3 - Fonctions affines"],
  ["/connexion", undefined, "Connexion"],
  [liste, "editeur", "Établissement fictif 1"],
  ["/api/v1/etat", undefined, '"etat":"ok"'],
];
const quantile = (valeurs, n) => Math.round(valeurs[Math.ceil(valeurs.length * n) - 1] ?? 0);
const contenuConforme = (texte, attendu, interdit) => texte.includes(attendu) && (!interdit || !texte.includes(interdit));

async function palier(origines, utilisateurs) {
  appel.clear();
  const debut = performance.now();
  let actifs = 0;
  let pic = 0;
  const resultats = await Promise.all(Array.from({ length: utilisateurs }, async (_, i) => {
    if (etalementMs) await pause(Math.floor(i * etalementMs / utilisateurs));
    const [chemin, acteur, attendu, interdit] = elevesDistincts ? parcoursEleves[i] : trafic[i % trafic.length];
    const depart = performance.now();
    actifs++;
    pic = Math.max(pic, actifs);
    try {
      // Décaler à chaque tour complet pour répartir chaque parcours sur toutes les instances.
      const cible = origines[(i + Math.floor(i / trafic.length)) % origines.length];
      const rep = await lire(cible, chemin, acteur);
      const conforme = rep.statut === 200 && contenuConforme(rep.texte, attendu, interdit);
      const statut = rep.statut === 200 && !conforme ? "contenu-inattendu" : rep.statut;
      return { chemin, statut, conforme, ms: rep.ms, octets: rep.octets };
    } catch (error) {
      return { chemin, statut: error?.name ?? "erreur", conforme: false, ms: performance.now() - depart, octets: 0 };
    } finally { actifs--; }
  }));
  const durees = resultats.map((r) => r.ms).sort((a, b) => a - b);
  const erreurs = Object.groupBy(resultats.filter((r) => !r.conforme), (r) => `${r.chemin} ${r.statut}`);
  return {
    instances, elevesDistincts, utilisateurs, pic, etalementMs, requetes: resultats.length,
    reussies: resultats.filter((r) => r.conforme).length,
    erreurs: Object.fromEntries(Object.entries(erreurs).map(([k, v]) => [k, v.length])),
    maximumMs: Math.ceil(durees.at(-1)), auDelaDe7s: durees.filter(ms => ms > 7000).length,
    p50Ms: quantile(durees, .5), p95Ms: quantile(durees, .95), p99Ms: quantile(durees, .99),
    requetesSeconde: Math.round(utilisateurs * 1000 / (performance.now() - debut)),
    octets: resultats.reduce((somme, r) => somme + r.octets, 0),
    appelsPostgrest: [...appel].filter(([k]) => k.startsWith("/rest/v1/")).reduce((s, [, n]) => s + n, 0),
    lecturesMembres: appel.get("/rest/v1/organization_memberships") ?? 0,
    detail: Object.fromEntries(Object.entries(Object.groupBy(resultats, (r) => r.chemin)).map(([chemin, lignes]) => [
      chemin, { p95Ms: quantile(lignes.map((r) => r.ms).sort((a, b) => a - b), .95), erreurs: lignes.filter((r) => !r.conforme).length },
    ])),
  };
}

async function arreter() {
  await Promise.all(enfants.splice(0).map(async enfant => {
    if (enfant.exitCode !== null || enfant.signalCode !== null) return;
    const fin = once(enfant, "exit");
    enfant.kill();
    await fin;
  }));
}

async function verifierPanneAuth(env) {
  for (const nom of ["APP_ENV", "APP_ORIGIN", "SUPABASE_URL", "SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY"]) {
    process.env[nom] = env[nom];
  }
  const { FournisseurSupabase } = await import("../../src/lib/fournisseur-supabase.ts");
  const { tenterConnexion } = await import("../../src/lib/authentification.ts");
  let tentatives = 0;
  const connu = { profileId: acteurs[1][1], alias: "compte-fictif@exemple.invalid", accountState: "actif", membershipState: "active" };
  const depot = {
    resoudreIdentifiant: async (_code, login) => login === "connu" ? connu : null,
    compterEchecsRecents: async () => 0, compterBalayage: async () => 0,
    enregistrerEchec: async () => { tentatives++; },
  };
  const verifier = (identifiant) => tenterConnexion({ codeEtablissement: "TESTA1", identifiant, secret: "incorrect-fictif" }, {
    depot, fournisseur: new FournisseurSupabase(), chiffrer: () => { throw new Error("Une panne n'ouvre aucune session"); },
  });
  panne = "auth";
  const indisponibles = await Promise.all([verifier("connu"), verifier("inconnu")]);
  assert.ok(indisponibles.every((r) => r.motif === "service_indisponible"));
  panne = "auth-silence";
  const debut = performance.now();
  assert.equal((await verifier("connu")).motif, "service_indisponible");
  const delaiAuthMs = Math.round(performance.now() - debut);
  assert.ok(delaiAuthMs < 8_000);
  assert.equal(tentatives, 0);
  panne = null;
  assert.equal((await verifier("connu")).motif, "identifiants_invalides");
  assert.equal(tentatives, 1);
  return { delaiAuthMs, panneAuthSansPenalite: true, identifiantsInvalidesComptes: true };
}

async function verifierBail() {
  const { rows: [{ id }] } = await db.query("insert into study_prive.jobs(kind, payload) values ('banc_reprise', '{}'::jsonb) returning id");
  const prendre = async (nom) => (await db.query("select * from study.travaux_prendre(array['banc_reprise'], $1, 120)", [nom])).rows[0];
  try {
    const processus = spawn(process.execPath, ["--input-type=module", "-e", `
      import pg from 'pg';
      const db = new pg.Client({ connectionString: process.env.BANC_POSTGRES });
      await db.connect();
      const { rows } = await db.query("select * from study.travaux_prendre(array['banc_reprise'], 'interrompu', 3)");
      process.send(rows[0]);
      setInterval(() => {}, 1_000);
    `], { env: { BANC_POSTGRES: pgUrl.href }, stdio: ["ignore", "ignore", "inherit", "ipc"] });
    let premier;
    try {
      premier = await Promise.race([
        once(processus, "message").then(([ligne]) => ligne),
        once(processus, "exit").then(() => { throw new Error("Le worker de recette s’est arrêté avant la prise du bail"); }),
        pause(5_000, undefined, { ref: false }).then(() => { throw new Error("Prise du bail hors délai"); }),
      ]);
    } finally {
      if (processus.exitCode === null && processus.signalCode === null) {
        const fin = once(processus, "exit");
        processus.kill("SIGKILL");
        await fin;
      }
    }
    assert.equal(premier.id, id);
    assert.ok(!(await prendre("trop-tot"))?.id);
    await pause(3_100);
    const second = await prendre("reprise");
    assert.equal(second.id, id);
    assert.notEqual(premier.lease_token, second.lease_token);
    const terminer = async (bail) => (await db.query("select study.travaux_terminer($1,$2) as ok", [id, bail])).rows[0].ok;
    assert.equal(await terminer(premier.lease_token), false);
    assert.equal(await terminer(second.lease_token), true);
    assert.ok(!(await prendre("apres-reprise"))?.id);
  } finally { await db.query("delete from study_prive.jobs where id=$1", [id]); }
  return { workerInterrompu: true, bailReprisUneFois: true, ancienneConfirmationRefusee: true };
}

async function verifierAdministrationNavigateur(origine) {
  const { chromium } = await import("playwright-core");
  const navigateur = await chromium.launch();
  const largeurs = [390, 1280];
  try {
    for (const width of largeurs) {
      const contexte = await navigateur.newContext({ viewport: { width, height: 900 } });
      try {
        const [nom, valeur] = cookies.get("editeur").split("=");
        await contexte.addCookies([{ name: nom, value: valeur, domain: new URL(origine).hostname, path: "/", secure: true, httpOnly: true, sameSite: "Lax" }]);
        const page = await contexte.newPage();
        assert.equal((await page.goto(origine + liste)).status(), 200);
        const fiche = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Établissement fictif 1", exact: true }) });
        await fiche.getByRole("link", { name: "Comptes (1200)" }).press("Enter");
        await fiche.getByText("banc.0001", { exact: true }).waitFor();
        await fiche.getByRole("link", { name: "Suivante", exact: true }).press("Enter");
        await fiche.getByText("banc.0051", { exact: true }).waitFor();
        assert.equal(await fiche.getByText("banc.0001", { exact: true }).count(), 0);
        await fiche.getByRole("link", { name: "État et accès", exact: true }).press("Enter");
        await fiche.getByText("Créer un administrateur", { exact: true }).first().waitFor();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.getByRole("navigation", { name: "Pages des établissements" }).getByRole("link", { name: "Suivante" }).press("Enter");
        await page.getByRole("heading", { name: "Établissement fictif 36", exact: true }).waitFor();
      } finally { await contexte.close(); }
    }
    console.log(JSON.stringify({ mesure: "administration-navigateur", moteur: navigateur.version(), largeurs, navigationClavier: true, comptesPages: true, actionsEtablissement: true }));
  } finally { await navigateur.close(); }
}

try {
  await db.connect();
  await terrain();
  if (process.env.BANC_SUIVI === "1") await preparerSuivi();
  const org = (await db.query("select id from study.organizations where slug='banc-multi-1'")).rows[0].id;
  passerelle.listen(0, "127.0.0.1"); await once(passerelle, "listening");
  for (const [i, racine] of racines.entries()) {
    const port = 31491 + i;
    const origine = `http://127.0.0.1:${port}`;
    const env = {
      PATH: process.env.PATH, APP_ENV: "recette", NEXT_TELEMETRY_DISABLED: "1",
      APP_ORIGIN: origine, SITE_BASE: origine,
      SUPABASE_URL: `http://127.0.0.1:${passerelle.address().port}`,
      SUPABASE_PUBLISHABLE_KEY: jeton("anon"), SUPABASE_SECRET_KEY: jeton("service_role"),
      SESSION_ENCRYPTION_KEY: key.toString("base64"), CRON_SECRET: cron,
    };
    const origines = Array.from({ length: instances }, (_, index) => `http://127.0.0.1:${port + index}`);
    await Promise.all(origines.map(async (cible, index) => {
      const enfant = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port + index)], {
        cwd: racine, env: { ...env, APP_ORIGIN: cible, SITE_BASE: cible }, stdio: ["ignore", "ignore", "inherit"],
      });
      enfants.push(enfant);
      let pret = false;
      for (let essai = 0; essai < 50 && !pret; essai++) {
        if (enfant.exitCode !== null) throw new Error("Arrêt du build de recette");
        pret = await lire(cible, "/", undefined, 1000).then((r) => r.statut === 200, () => false);
        if (!pret) await pause(250);
      }
      assert.ok(pret, "Démarrage du build");
      for (const [chemin, acteur, attendu, interdit] of trafic) {
        const rep = await lire(cible, chemin, acteur);
        assert.equal(rep.statut, 200, `Échauffement ${chemin} ${acteur ?? ""}`);
        assert.ok(contenuConforme(rep.texte, attendu, interdit), `Contenu attendu sur ${chemin} ${acteur ?? ""}`);
      }
    }));
    appel.clear();
    const admin = await lire(origine, liste, "editeur");
    assert.ok(admin.texte.includes("Établissement fictif 1"));
    console.log(JSON.stringify({ build: i + 1, mesure: "administration", octets: admin.octets,
      lecturesMembres: appel.get("/rest/v1/organization_memberships") ?? 0, ms: Math.round(admin.ms) }));
    if (i === racines.length - 1 && process.env.BANC_VERIFIER_CORRECTIFS === "1") {
      assert.ok(admin.texte.includes("1200 comptes"), "Le total affiché couvre les 1 200 comptes");
      assert.ok(!admin.texte.includes("banc.0001"), "Aucun compte sur l’index");
      assert.ok((await lire(origine, `${liste}?page=2`, "editeur")).texte.includes("Établissement fictif 36"));
      const comptes = await lire(origine, `${liste}?comptes=${org}&pageComptes=24`, "editeur");
      assert.ok(comptes.texte.includes("banc.1200") && !comptes.texte.includes("banc.0001"));
      const etat = await lire(origine, `${liste}?etablissement=${org}`, "editeur");
      assert.ok(etat.texte.includes("Créer un administrateur"), "Les actions d’établissement restent accessibles");
      const interdit = await lire(origine, liste, "eleve-a");
      assert.ok(!interdit.texte.includes("Établissement fictif"), "Pas de donnée administrative sous session élève");
    }
    if (process.env.BANC_SUIVI === "1") await mesurerSuivi(origine, i + 1);
    if (i === racines.length - 1 && process.env.BANC_VERIFIER_INTERFACE === "1") await verifierAdministrationNavigateur(origine);
    for (const utilisateurs of [100, 500, 1000]) {
      console.log(JSON.stringify({ build: i + 1, mesure: "charge", ...await palier(origines, utilisateurs) }));
      await pause(750);
    }
    if (i === racines.length - 1 && process.env.BANC_VERIFIER_CORRECTIFS === "1") {
      appel.clear();
      assert.equal((await lire(origine, trafic[1][0], trafic[1][1])).statut, 200);
      const lecturesSession = appel.get("/rest/v1/rpc/auth_lire_session_v2");
      assert.equal(lecturesSession, 1, "Une seule lecture de session par rendu privé");
      console.log(JSON.stringify({ mesure: "session-par-rendu", lecturesSession }));
      const options = { method: "POST", headers: { authorization: `Bearer ${cron}` }, signal: AbortSignal.timeout(10_000) };
      const url = `${origine}/api/v1/travaux?mode=file`;
      panne = "travaux";
      const KO = await fetch(url, options);
      assert.equal(KO.status, 503);
      assert.equal((await KO.json()).indisponible, true);
      panne = null;
      appel.clear();
      assert.equal((await fetch(url, options)).status, 200);
      assert.ok(appel.has("/rest/v1/rpc/travaux_prendre"));
      const entretien = ["auth_purger_tentatives", "purger_journal_audit", "publier_seances_echues"];
      assert.ok(entretien.every((rpc) => !appel.has(`/rest/v1/rpc/${rpc}`)), "Un réveil ne déclenche pas l’entretien");
      panne = "silence";
      const attente = await lire(origine, "/api/v1/etat", undefined, 6_000);
      // Un bon résultat recent de disponibilité peut rester mémorisé quinze secondes.
      if (attente.statut === 200) await pause(15_100);
      const degrade = await lire(origine, "/api/v1/etat", undefined, 6_000);
      assert.equal(degrade.statut, 503);
      assert.equal(degrade.texte, '{"etat":"degrade"}');
      panne = null;
      await pause(3_100);
      assert.equal((await lire(origine, "/api/v1/etat")).statut, 200);
      const cours = trafic[1];
      panne = "sessions";
      const sessionDegradee = await lire(origine, cours[0], cours[1], 9_000);
      assert.equal(sessionDegradee.statut, 307);
      assert.ok(!sessionDegradee.texte.includes(cours[2]));
      panne = null;
      const sessionRetablie = await lire(origine, cours[0], cours[1]);
      assert.equal(sessionRetablie.statut, 200);
      assert.ok(contenuConforme(sessionRetablie.texte, cours[2], cours[3]));
      console.log(JSON.stringify({ mesure: "reprise", file503: true, repriseFile200: true, delaiSondePanneMs: Math.round(degrade.ms), repriseSonde200: true,
        delaiSessionPanneMs: Math.round(sessionDegradee.ms), espacePriveFerme: true, sessionRetablie: true,
        ...await verifierPanneAuth(env), ...await verifierBail() }));
    }
    await arreter();
    await pause(1500);
  }
} finally {
  await arreter();
  passerelle.closeAllConnections();
  agent.destroy();
  await new Promise((ok) => passerelle.close(ok));
  await db.end();
}
