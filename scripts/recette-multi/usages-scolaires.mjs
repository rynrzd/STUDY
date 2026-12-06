import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID, randomFillSync } from "node:crypto";
import { readFile } from "node:fs/promises";
import { setTimeout as pause } from "node:timers/promises";
import { chromium } from "playwright-core";
import { createCanvas } from "@napi-rs/canvas";
import PDFDocument from "pdfkit";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";
import { chiffrer } from "../../src/lib/chiffrement.ts";

assert.equal(process.env.STUDY_ENV_ISOLE, "1");
assert.equal(process.env.APP_ENV, "recette");
for (const [valeur, protocoles] of [
  [process.env.SITE_BASE, ["http:"]], [process.env.SUPABASE_URL, ["http:"]],
  [process.env.WORKER_DATABASE_URL, ["postgres:", "postgresql:"]],
]) {
  const cible = new URL(valeur);
  assert.ok(cible.hostname === "127.0.0.1" && protocoles.includes(cible.protocol), "Pile loopback jetable obligatoire");
}
const origine = new URL(process.env.SITE_BASE).origin;
const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
const service = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth });
const cle = Buffer.from(process.env.SESSION_ENCRYPTION_KEY, "base64");
const sql = new pg.Client({ connectionString: process.env.WORKER_DATABASE_URL, statement_timeout: 30_000 });
const mille = process.argv.includes("--mille");
const paliers = mille ? [100, 300, 500, 1000] : process.argv.includes("--ci") ? [30] : [30, 100, 300];
const effectif = mille ? paliers.reduce((total, n) => total + n, 0) : Math.max(...paliers);
const etalement = mille ? 0 : process.argv.includes("--ci") ? 12_000 : 25_000;
const empreinte = octets => createHash("sha256").update(octets).digest("hex");
const portee = ["aaaaaaaa", "bbbbbbbb"];

async function ligne(requete, parametres) {
  return (await sql.query(requete, parametres)).rows[0];
}

async function fixerSession(identifiant, organisation) {
  const jetonCookie = randomBytes(32).toString("base64url");
  const email = `charge-${identifiant}@exemple.invalid`;
  const password = randomBytes(32).toString("base64url");
  const compte = await service.auth.admin.createUser({ id: identifiant, email, password, email_confirm: true });
  assert.equal(compte.error, null);
  assert.equal(compte.data.user.id, identifiant);
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, { auth });
  const connexion = await client.auth.signInWithPassword({ email, password });
  assert.equal(connexion.error, null);
  assert.equal(connexion.data.user.id, identifiant);
  const session = connexion.data.session;
  const sceau = chiffrer(JSON.stringify({
    access: session.access_token, refresh: session.refresh_token,
    expire: new Date(session.expires_at * 1000).toISOString(),
  }), [{ version: 1, octets: cle }]);
  await sql.query(`select study.auth_creer_session($1,$2,$3,'etablissement','personnel','aal1',
    now()+interval '1 hour',now()+interval '2 hours',$4,1)`,
  [identifiant, organisation, createHash("sha256").update(jetonCookie).digest(), Buffer.from(sceau)]);
  return jetonCookie;
}

async function terrain() {
  assert.equal((await ligne("select count(*)::int as n from study.organizations")).n, 0,
    "Base applicative vide obligatoire");
  await sql.query(await readFile(new URL("../../supabase/seed/seed_recette.sql", import.meta.url), "utf8"));
  const eleves = [];
  for (let classe = 0; classe < Math.ceil(effectif / 30); classe++) {
    const prefixe = portee[classe % 2];
    const organisation = `${prefixe}-0000-4000-8000-000000000001`;
    const annee = `${prefixe}-0001-4000-8000-000000000001`;
    const prof = `${prefixe}-1111-4000-8000-00000000000${classe % 2 ? 1 : 2}`;
    const titre = `Devoir témoin ${classe + 1} — fonctions`;
    const { id: groupe } = await ligne("insert into study.classes (organization_id,academic_year_id,label,class_code) values ($1,$2,$3,'BANC') returning id",
      [organisation, annee, `Seconde recette ${classe + 1}`]);
    const { id: cours } = await ligne("insert into study.teaching_spaces (organization_id,academic_year_id,subject_id,class_id) values ($1,$2,$3,$4) returning id",
      [organisation, annee, `${prefixe}-3334-4000-8000-000000000001`, groupe]);
    const { id: contenu } = await ligne(`insert into study.content_versions
      (organization_id,body,version_number,sealed_at,created_by) values ($1,$2,1,now(),$3) returning id`,
    [organisation, JSON.stringify({ blocs: [{ type: "texte", texte: "Lire puis tracer la courbe." }] }), prof]);
    const { id: seance } = await ligne(`insert into study.lessons
      (organization_id,teaching_space_id,title,content_version_id,state,published_at,created_by)
       values ($1,$2,$3,$4,'publiee',now(),$5) returning id`,
    [organisation, cours, `Séance témoin ${classe + 1}`, contenu, prof]);
    const { id: devoir } = await ligne(`insert into study.assignments
      (organization_id,teaching_space_id,lesson_id,title,submission_mode,state,published_at,due_at,created_by,allow_replacement,instructions)
      values ($1,$2,$3,$4,'numerique','publiee',now(),now()+interval '3 days',$5,true,'{"consigne":"Lire puis tracer la courbe."}'::jsonb) returning id`,
    [organisation, cours, seance, titre, prof]);
    for (let i = 0; i < 30 && eleves.length < effectif; i++) {
      const id = randomUUID();
      await sql.query("insert into study.profiles (id,first_name,last_name) values ($1,'Élève','Recette scolaire')", [id]);
      await sql.query(`insert into study.organization_memberships
        (organization_id,profile_id,roles,local_login,account_state,activated_at,must_change_password)
        values ($1,$2,array['eleve']::study.role_type[],$3,'actif',now(),false)`, [organisation, id, `recette.${id.slice(0, 8)}`]);
      await sql.query("insert into study.class_enrollments (organization_id,class_id,profile_id,starts_on,is_principal) values ($1,$2,$3,current_date-1,true)", [organisation, groupe, id]);
      await sql.query("insert into study.assignment_recipients (organization_id,assignment_id,profile_id) values ($1,$2,$3)", [organisation, devoir, id]);
      const cookie = await fixerSession(id, organisation);
      eleves.push({ id, devoir, titre, cookie });
    }
  }
  return eleves;
}

async function creerCopie() {
  const image = createCanvas(256, 192);
  const contexte = image.getContext("2d");
  const pixels = contexte.createImageData(256, 192);
  randomFillSync(pixels.data);
  for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = 255;
  contexte.putImageData(pixels, 0, 0);
  const pdf = new PDFDocument();
  const morceaux = [];
  const fini = new Promise((resolve, reject) => {
    pdf.on("data", bloc => morceaux.push(bloc));
    pdf.on("end", () => resolve(Buffer.concat(morceaux)));
    pdf.on("error", reject);
  });
  pdf.fontSize(18).text("Copie fictive — étude d’une courbe").moveDown();
  pdf.fontSize(12).text("1. Justifier le calcul et joindre le relevé de mesures.").moveDown();
  pdf.image(image.toBuffer("image/png"), { width: 256 });
  pdf.end();
  return fini;
}

const cheminDevoir = v => `/app/devoirs/${v.devoir}`;
const cookies = v => ({ cookie: `__Host-avecstudy_session=${v.cookie}` });
async function modeleDepot(v, pdf) {
  const navigateur = await chromium.launch();
  try {
    const contexte = await navigateur.newContext();
    await contexte.addCookies([{ name: "__Host-avecstudy_session", value: v.cookie, domain: "127.0.0.1", path: "/", secure: true, httpOnly: true }]);
    const page = await contexte.newPage();
    await page.addInitScript(() => {
      const fetchOriginal = globalThis.fetch;
      globalThis.fetch = (url, options) => {
        const action = new Headers(options?.headers).get("next-action");
        if (action && options.body instanceof FormData) {
          globalThis.recetteDepot = {
            action, navigation: [...new Headers(options.headers)].filter(([nom]) => nom === "next-router-state-tree" || nom === "next-url"),
            champs: [...options.body].map(([nom, valeur]) => [nom, typeof valeur === "string" ? valeur : null]),
            fichier: [...options.body].find(([, valeur]) => valeur instanceof File)?.[0],
          };
        }
        return fetchOriginal(url, options);
      };
    });
    const reponse = await page.goto(origine + cheminDevoir(v), { waitUntil: "networkidle" });
    assert.equal(reponse.status(), 200);
    await page.getByTestId("remise-fichier").setInputFiles({ name: "copie.pdf", mimeType: "application/pdf", buffer: pdf });
    await page.getByTestId("remise-choisi").waitFor();
    await page.getByTestId("remise-envoyer").click();
    await page.getByTestId("remise-accuse").waitFor();
    const modele = await page.evaluate(() => globalThis.recetteDepot);
    assert.ok(modele?.action && modele.fichier?.endsWith("_copie"));
    const prefixe = modele.fichier.slice(0, -"copie".length);
    assert.equal(new Map(modele.champs).get(prefixe + "devoir"), v.devoir);
    return { ...modele, pdf, prefixe };
  } finally { await navigateur.close(); }
}

function formulaire(modele, eleve, idempotence) {
  const copie = new FormData();
  // L'argument racine React vient après le fichier. Conserver l'ordre pour
  // que le décodeur en flux ait déjà lu les champs quand il ouvre l’argument.
  for (const [nom, valeur] of modele.champs) {
    if (nom === modele.fichier) copie.append(nom, new File([modele.pdf], "copie.pdf", { type: "application/pdf" }));
    else if (nom === modele.prefixe + "devoir") copie.append(nom, eleve.devoir);
    else if (nom === modele.prefixe + "idempotence") copie.append(nom, idempotence);
    else if (valeur !== null) copie.append(nom, valeur);
  }
  return copie;
}

async function deposer(modele, eleve, idempotence) {
  return fetch(origine + cheminDevoir(eleve), {
    method: "POST", redirect: "manual", signal: AbortSignal.timeout(30_000),
    headers: { ...Object.fromEntries(modele.navigation), ...cookies(eleve), origin: origine, accept: "text/x-component", "next-action": modele.action },
    body: formulaire(modele, eleve, idempotence),
  });
}

function recus(texte) {
  return [...new Set(texte.match(/R-[0-9A-F]{8}/gu) ?? [])];
}

async function verifierObjet(eleve, pdf, cible = origine) {
  const copie = await ligne(`select f.id,f.storage_key,s.submitted_count
      from study.submissions s join study.submission_versions v on v.submission_id=s.id
      join study.files f on f.id=v.file_id
      where s.profile_id=$1 and s.assignment_id=$2 order by v.version_number desc limit 1`, [eleve.id, eleve.devoir]);
  const reponse = await fetch(cible + `/documents/${copie.id}`, { headers: cookies(eleve), redirect: "manual" });
  assert.equal(reponse.status, 200);
  assert.equal(empreinte(Buffer.from(await reponse.arrayBuffer())), empreinte(pdf));
  const trace = await ligne("select count(*)::int as n from storage.objects where bucket_id='course-materials' and name=$1", [copie.storage_key]);
  assert.equal(trace.n, 1);
  return copie;
}

async function concurrence(modele, eleve, pdf) {
  const id = randomUUID();
  const debut = performance.now();
  const reponses = await Promise.all(Array.from({ length: 8 }, () => deposer(modele, eleve, id)));
  const references = (await Promise.all(reponses.map(async r => {
    assert.equal(r.status, 200);
    const texte = await r.text();
    const references = recus(texte);
    assert.ok(references.length, JSON.stringify({
      type: r.headers.get("content-type"),
      etat: texte.match(/"etat":"(?:erreur|remis|initial)"[^\n]{0,135}/u)?.[0],
      champs: modele.champs.map(([nom]) => nom),
    }));
    return references;
  }))).flat();
  assert.ok(references.length >= 8);
  assert.equal(new Set(references).size, 1);
  const authentique = await verifierObjet(eleve, pdf);
  assert.equal(authentique.submitted_count, 1);
  const fichiers = await ligne(`select count(*) filter (where f.state='disponible')::int as disponibles,
    count(o.id)::int as objets, count(*) filter (where f.state='supprime')::int as retires
    from study.files f left join storage.objects o on o.bucket_id=f.bucket and o.name=f.storage_key
    where f.owner_id=$1 and f.attached_id=$2`, [eleve.id, eleve.devoir]);
  assert.deepEqual(fichiers, { disponibles: 1, objets: 1, retires: 7 });
  const etranger = "bbbbbbbb-2222-4000-8000-000000000001";
  const cookieEtranger = await fixerSession(etranger, "bbbbbbbb-0000-4000-8000-000000000001");
  const lectureCroisee = await fetch(origine + `/documents/${authentique.id}`, {
    headers: cookies({ cookie: cookieEtranger }), redirect: "manual",
  });
  assert.equal(lectureCroisee.status, 404);
  const copieCroisee = await deposer(modele, { ...eleve, cookie: cookieEtranger }, randomUUID());
  assert.equal(copieCroisee.status, 200);
  assert.match(await copieCroisee.text(), /Action refusée/u);
  assert.equal((await ligne("select count(*)::int as n from study.files where owner_id=$1", [etranger])).n, 0);
  const versions = await Promise.all(Array.from({ length: 4 }, async () => {
    const r = await deposer(modele, eleve, randomUUID());
    assert.equal(r.status, 200);
    assert.ok(recus(await r.text()).length >= 1);
  }));
  assert.equal((await verifierObjet(eleve, pdf)).submitted_count, 1 + versions.length);
  console.log(JSON.stringify({ mesure: "concurrence-http", reponses: 8, recus: 1, ...fichiers,
    remplacements: versions.length, empreinteExacte: true, cloisonnementHttp: true, octetsFichier: pdf.length, ms: Math.round(performance.now()-debut) }));
  if (process.env.SITE_BASE_ROLLBACK) {
    const avant = new URL(process.env.SITE_BASE_ROLLBACK);
    assert.ok(avant.protocol === "http:" && avant.hostname === "127.0.0.1" && avant.origin !== origine);
    const preuve = await fetch(avant.origin + cheminDevoir(eleve) + "/preuve", { headers: cookies(eleve), redirect: "manual" });
    assert.equal(preuve.status, 200);
    assert.match(await preuve.text(), /data-testid="preuve-reference"/u);
    assert.equal((await verifierObjet(eleve, pdf, avant.origin)).submitted_count, 5);
    console.log(JSON.stringify({ mesure: "retour-arriere", preuveRelue: true, octetsIdentiques: true, schemaConserve: true }));
  }
}

async function palier(modele, eleves) {
  const r = [];
  const recusParEleve = new Map();
  const debut = Date.now();
  const usages = async (nom, action, valide) => {
    const debut = performance.now();
    let resultat;
    let corps;
    try {
      resultat = await action();
      corps = await resultat.text();
    } catch (error) {
      r.push({ nom, ok: false, statut: error.name, octets: 0, ms: performance.now()-debut });
      return;
    }

    if (resultat.status === 307) {
      const cible = new URL(resultat.headers.get("location") ?? "/", origine);
      console.log(JSON.stringify({ mesure: "redirection", usage: nom,
        route: new URL(resultat.url).pathname, destination: cible.pathname }));
    }
    r.push({ nom, ok: resultat.status === 200 && valide(corps), statut: resultat.status,
      octets: Buffer.byteLength(corps), ms: performance.now()-debut });
  };
  await Promise.all(eleves.map(async (eleve, index) => {
    const h = Math.round(index * etalement / eleves.length);
    await pause(h);
    const lire = (chemin, texte, nom) => usages(nom,
      () => fetch(origine + chemin, { headers: cookies(eleve), redirect: "manual", signal: AbortSignal.timeout(30_000) }),
      corps => corps.includes(texte));
    await lire(index % 2 ? "/app/cours" : "/app/devoirs", index % 2 ? "Math" : eleve.titre, "liste");
    await pause(500 + index % 7 * 100);
    await lire(cheminDevoir(eleve), eleve.titre, "devoir");
    if (index % 5 === 0) {
      await pause(800);
      await usages("remise", () => deposer(modele, eleve, randomUUID()), texte => {
        const [reference] = recus(texte);
        if (reference) recusParEleve.set(eleve.id, reference);
        return Boolean(reference);
      });
      await lire(cheminDevoir(eleve) + "/preuve", "Preuve de remise", "preuve");
    }
  }));
  const detail = Object.fromEntries([...new Set(r.map(x => x.nom))].map(nom => {
    const lignes = r.filter(x => x.nom === nom);
    const durees = lignes.map(x => x.ms).sort((a,b) => a-b);
    return [nom, { requetes: lignes.length, conformes: lignes.filter(x => x.ok).length,
      erreurs: lignes.filter(x => !x.ok).reduce((a,x) => ({...a,[x.statut]:(a[x.statut]??0)+1}), {}),
      p95Ms: Math.round(durees[Math.ceil(.95 * durees.length)-1]),
      maximumMs: Math.round(durees.at(-1)), auDelaDe7s: durees.filter(ms => ms > 7_000).length, auDelaDe10s: durees.filter(ms => ms > 10_000).length,
      octetsDecodes: lignes.reduce((a,x) => a+x.octets,0) }];
  }));
  console.log(JSON.stringify({ mesure: "palier-scolaire", eleves: eleves.length, etalementMs: etalement, detail }));
  if (mille) {
    const mesures = (await readFile("tests/.tmp/serveur-scolaire.log", "utf8")).split("\n")
      .filter(l => l.startsWith('{"mesure":"lecture-session"')).map(l => JSON.parse(l))
      .filter(m => m.instant >= debut);
    const durees = mesures.map(m => m.ms).sort((a,b) => a-b);
    console.log(JSON.stringify({ mesure: "sessions", eleves: eleves.length, debut, fin: Date.now(),
      lectures: durees.length, p95Ms: durees[Math.ceil(durees.length * .95)-1],
      codes: mesures.reduce((codes,m) => { codes[m.code] = (codes[m.code] ?? 0)+1; return codes; }, {}) }));
    let copies = 0, preuves = 0;
    for (const eleve of eleves.filter((_, i) => i % 5 === 0)) {
      try {
        await verifierObjet(eleve, modele.pdf);
        copies++;
        const preuve = await fetch(origine + cheminDevoir(eleve) + "/preuve", { headers: cookies(eleve), redirect: "manual", signal: AbortSignal.timeout(10000) });
        const reference = recusParEleve.get(eleve.id);
        if (preuve.ok && reference && recus(await preuve.text()).includes(reference)) preuves++;
      } catch { /* Absence ou erreur de relecture comptabilisée dans le bilan. */ }
    }
    console.log(JSON.stringify({ mesure: "copies-relues", eleves: eleves.length, attendues: eleves.length/5, copies, preuves }));
    return copies === eleves.length/5 && preuves === copies && r.every(x => x.ok) && detail.devoir.auDelaDe7s === 0;
  }
  return r.every(x => x.ok);
}

await sql.connect();
try {
  const eleves = await terrain();
  const pdf = await creerCopie();
  const modele = await modeleDepot(eleves[1], pdf);
  await concurrence(modele, eleves[2], pdf);
  if (mille) {
    const navigateur = await chromium.launch();
    try {
      const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
      const page = await contexte.newPage();
      const durees = [];
      for (const eleve of eleves.slice(0, 20)) {
        await contexte.addCookies([{ name: "__Host-avecstudy_session", value: eleve.cookie,
          domain: "127.0.0.1", path: "/", secure: true, httpOnly: true }]);
        const debut = performance.now();
        await page.goto(origine + cheminDevoir(eleve), { waitUntil: "commit" });
        await page.getByText("Lire puis tracer la courbe.", { exact: true }).waitFor({ state: "visible" });
        durees.push(performance.now()-debut);
      }
      durees.sort((a,b) => a-b);
      console.log(JSON.stringify({ mesure: "consigne-mobile-sans-charge", lectures: durees.length,
        p95Ms: Math.round(durees[18]), maximumMs: Math.round(durees[19]) }));
    } finally { await navigateur.close(); }
  }
  let position = 0;
  let conforme = true;
  for (const n of paliers) {
    const ok = await palier(modele, eleves.slice(position, position+n));
    if (!mille) assert.ok(ok, `Échec du palier ${n}`);
    conforme = conforme && ok;
    if (mille) position += n;
  }
  assert.ok(conforme, "Un ou plusieurs paliers sont dégradés");
} finally { await sql.end(); }
