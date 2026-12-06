import assert from "node:assert/strict";
import { randomBytes, createHash } from "node:crypto";
import { mkdir, readFile, writeFile, rm } from "node:fs/promises";
import pg from "pg";
import { createClient } from "@supabase/supabase-js";

const local = (valeur, protocoles) => {
  try { const u = new URL(valeur); return protocoles.includes(u.protocol) && ["127.0.0.1", "localhost", "[::1]"].includes(u.hostname); }
  catch { return false; }
};
assert.ok(process.env.STUDY_ENV_ISOLE === "1" && process.env.APP_ENV === "recette" &&
  local(process.env.SUPABASE_URL, ["http:"]) && local(process.env.WORKER_DATABASE_URL, ["postgres:", "postgresql:"]),
"Restauration réservée à la pile Supabase locale explicitement isolée.");
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, options);
const clientAuth = () => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, options);
const sql = new pg.Client({ connectionString: process.env.WORKER_DATABASE_URL });
const marque = randomBytes(12).toString("hex");
const email = `restauration-${marque}@recette.test`;
const password = `Recette-${randomBytes(24).toString("base64url")}!`;
const bucket = "course-materials";
const cle = `recette-restauration/${marque}.pdf`;
const dossier = new URL(`../../tests/.tmp/restauration-${marque}/`, import.meta.url);
const fichierAuth = new URL("auth.json", dossier);
const fichierObjet = new URL("objet.pdf", dossier);
const controles = [];
let profil;
let phase = "préparation";
let echecs = 0;
let empreinteObjet = null;
const debut = Date.now();
function verifier(condition, libelle) {
  assert.ok(condition, libelle); controles.push({ controle: libelle, reussi: true }); console.log(`ok ${libelle}`);
}
async function insererLigne(table, ligne) {
  // Noms issus du catalogue PostgreSQL, valeurs paramétrées. Les colonnes
  // générées ne sont pas réinjectées ; aucune protection applicative modifiée.
  const { rows } = await sql.query("select attname from pg_attribute where attrelid=$1::regclass and attnum>0 and not attisdropped and attgenerated='' order by attnum", [`auth.${table}`]);
  const colonnes = rows.map((r) => `"${r.attname.replaceAll('"', '""')}"`).join(",");
  await sql.query(`insert into auth.${table} (${colonnes}) overriding system value select ${colonnes} from jsonb_populate_record(null::auth.${table},$1::jsonb)`, [JSON.stringify(ligne)]);
}
await sql.connect();
await mkdir(dossier, { recursive: true });
try {
  phase = "création du compte synthétique";
  const creation = await service.auth.admin.createUser({ email, password, email_confirm: true });
  verifier(!creation.error && Boolean(creation.data.user?.id), "compte Auth synthétique créé");
  profil = creation.data.user.id;
  const connexion = await clientAuth().auth.signInWithPassword({ email, password });
  verifier(!connexion.error && Boolean(connexion.data.session), "connexion GoTrue réussie avant sauvegarde");
  const source = Buffer.from(`%PDF-1.4\n% AvecStudy restauration synthetique ${marque}\n%%EOF\n`);
  const depot = await service.storage.from(bucket).upload(cle, source, { contentType: "application/pdf" });
  verifier(!depot.error, "objet synthétique déposé dans le bucket privé");

  phase = "capture des données réelles et octets";
  const utilisateur = await sql.query("select to_jsonb(u) ligne from auth.users u where id=$1", [profil]);
  const identites = await sql.query("select to_jsonb(i) ligne from auth.identities i where user_id=$1 order by id", [profil]);
  verifier(utilisateur.rows.length === 1 && identites.rows.length > 0, "utilisateur et identité Auth capturés depuis PostgreSQL");
  const copie = await service.storage.from(bucket).download(cle);
  verifier(!copie.error && Boolean(copie.data), "objet téléchargé pour la sauvegarde");
  await writeFile(fichierAuth, JSON.stringify({ utilisateur: utilisateur.rows[0].ligne, identites: identites.rows.map((r) => r.ligne) }), { mode: 0o600 });
  await writeFile(fichierObjet, Buffer.from(await copie.data.arrayBuffer()), { mode: 0o600 });
  const sauvegarde = JSON.parse(await readFile(fichierAuth, "utf8"));
  const octets = await readFile(fichierObjet);
  verifier(octets.equals(source), "sauvegarde relue sur disque, octets exacts");
  empreinteObjet = createHash("sha256").update(octets).digest("hex");

  phase = "perte contrôlée limitée aux deux identifiants synthétiques";
  const retraitObjet = await service.storage.from(bucket).remove([cle]);
  const retraitCompte = await service.auth.admin.deleteUser(profil);
  verifier(!retraitObjet.error && !retraitCompte.error, "compte et objet de recette supprimés avant restauration");
  const absent = await clientAuth().auth.signInWithPassword({ email, password });
  verifier(Boolean(absent.error) && !absent.data.session, "connexion effectivement impossible après perte du compte");
  const objetAbsent = await service.storage.from(bucket).download(cle);
  verifier(Boolean(objetAbsent.error) && !objetAbsent.data, "fichier effectivement absent avant restauration");

  phase = "restauration transactionnelle Auth";
  await sql.query("begin");
  try {
    await insererLigne("users", sauvegarde.utilisateur);
    for (const identite of sauvegarde.identites) await insererLigne("identities", identite);
    await sql.query("commit");
  } catch (erreur) { await sql.query("rollback"); throw erreur; }
  const restauree = await sql.query("select to_jsonb(u)=$2::jsonb conforme from auth.users u where id=$1", [profil, JSON.stringify(sauvegarde.utilisateur)]);
  verifier(restauree.rows.length === 1 && restauree.rows[0].conforme, "ligne Auth restaurée identique avant nouvelle connexion");
  const retour = await clientAuth().auth.signInWithPassword({ email, password });
  verifier(!retour.error && retour.data.user?.id === profil && Boolean(retour.data.session), "GoTrue reconnecte le même compte avec son mot de passe restauré");
  phase = "restauration Storage";
  const restaurationObjet = await service.storage.from(bucket).upload(cle, octets, { contentType: "application/pdf" });
  verifier(!restaurationObjet.error, "objet restauré à la même clé Storage");
  const resultat = await service.storage.from(bucket).download(cle);
  verifier(!resultat.error && Buffer.from(await resultat.data.arrayBuffer()).equals(source), "objet restauré identique octet pour octet");
} catch (erreur) {
  echecs += 1; controles.push({ controle: phase, reussi: false, diagnostic: erreur instanceof Error ? erreur.name : "Erreur" });
  console.error(`ECHEC restauration : ${phase}`);
} finally {
  try {
    const retrait = await service.storage.from(bucket).remove([cle]);
    verifier(!retrait.error, "objet synthétique final retiré");
    if (profil) await service.auth.admin.deleteUser(profil);
    const restes = await sql.query("select count(*)::int nombre from auth.users where email=$1", [email]);
    verifier(restes.rows[0].nombre === 0, "aucun compte synthétique de restauration restant");
  } catch { echecs += 1; controles.push({ controle: "nettoyage", reussi: false }); }
  await sql.end();
  await rm(fichierAuth, { force: true }); await rm(fichierObjet, { force: true });
  const preuves = new URL("../../docs/recette-finale/preuves/reprise/", import.meta.url);
  await mkdir(preuves, { recursive: true });
  await writeFile(new URL("restauration-locale.json", preuves), JSON.stringify({
    date: new Date().toISOString(), dureeMs: Date.now() - debut, controles, echecs,
    empreinteObjet,
    limites: ["Exercice ciblé sur un compte et un objet synthétiques dans la même pile locale.", "Aucun PITR, MFA, restauration d'établissement complet ou RTO de production certifié.", "Sauvegardes temporaires locales effacées ; aucune empreinte de mot de passe publiée."],
  }, null, 2));
}
process.exitCode = echecs ? 1 : 0;
