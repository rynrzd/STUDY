import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";
import { demonterEtablissement, demonterProfils } from "../recette/nettoyage.mjs";

const local = (valeur) => {
  try { return ["127.0.0.1", "localhost", "[::1]"].includes(new URL(valeur).hostname); }
  catch { return false; }
};
const base = process.env.SITE_BASE;
if (process.env.APP_ENV !== "recette" || process.env.STUDY_ENV_ISOLE !== "1" ||
    !local(base) || !local(process.env.SUPABASE_URL) || !local(process.env.WORKER_DATABASE_URL)) {
  throw new Error("Inscription réelle réservée à la pile locale explicitement isolée.");
}
const mailpit = "http://127.0.0.1:54324";
const sql = new pg.Client({ connectionString: process.env.WORKER_DATABASE_URL });
const service = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } });
const courriels = [];
const resultats = [];
let phase = "initialisation";
let navigateur;
let echecs = 0;
function verifier(condition, libelle) {
  assert.ok(condition, libelle);
  resultats.push({ controle: libelle, reussi: true });
  console.log(`ok ${libelle}`);
}
async function attendreCode(email) {
  const limite = Date.now() + 30_000;
  while (Date.now() < limite) {
    const reponse = await fetch(`${mailpit}/api/v1/messages`);
    assert.ok(reponse.ok, "Mailpit local joignable");
    const liste = await reponse.json();
    const message = liste.messages?.find((m) => m.To?.some((destinataire) => destinataire.Address === email));
    if (message) {
      const detail = await fetch(`${mailpit}/api/v1/message/${encodeURIComponent(message.ID)}`);
      assert.ok(detail.ok, "Courriel capturé lisible");
      const contenu = await detail.json();
      const codes = [...new Set((contenu.Text ?? contenu.HTML ?? "").match(/\b\d{6}\b/gu) ?? [])];
      assert.equal(codes.length, 1, "Un seul vrai code à six chiffres dans le courriel local");
      return codes[0];
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error("Courriel de confirmation non reçu dans Mailpit local.");
}

await sql.connect();
try {
  navigateur = await chromium.launch();
  for (const [profil, matieres, classe, largeur] of [
    ["A", ["Mathématiques"], "Première générale 1", 390],
    ["B", ["Histoire-géographie"], "Terminale STI2D2", 1280],
    ["C", ["Mathématiques", "Physique-chimie"], "Première générale 2", 390],
  ]) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, reducedMotion: "reduce" });
    const page = await contexte.newPage();
    page.setDefaultTimeout(30_000);
    const email = `prof-${profil.toLowerCase()}-${randomBytes(8).toString("hex")}@recette.test`;
    courriels.push(email);
    const password = `Recette-${randomBytes(24).toString("base64url")}!`;
    try {
      phase = `${profil}: compte et matières dans le navigateur`;
      const reponse = await page.goto(`${base}/inscription/professeur`, { waitUntil: "networkidle" });
      verifier(reponse.ok(), `${profil}: formulaire d'inscription servi`);
      await page.locator("#prenom").fill("Synthétique");
      await page.locator("#nom").fill(`Professeur ${profil}`);
      await page.locator("#email").fill(email);
      await page.locator("#motDePasse").fill(password);
      await page.locator("#confirmation").fill(password);
      await page.getByRole("button", { name: "Continuer", exact: true }).click();
      await page.locator("#titre-matieres").waitFor({ state: "visible" });
      for (const matiere of matieres) await page.getByRole("checkbox", { name: matiere, exact: true }).check();
      await page.getByRole("button", { name: "Continuer", exact: true }).click();
      await page.locator("#etablissement").fill(`Lycée synthétique de recette ${profil}`);
      await page.locator("#classe-0").fill(classe);
      await page.locator("#matiere-0").selectOption(matieres[0]);
      await page.getByRole("button", { name: "Continuer vers la vérification", exact: true }).click();
      await page.locator("#confirmation-code-valeur").waitFor({ state: "visible" });
      verifier(await page.getByRole("list", { name: "Progression de l'inscription" }).locator("li").count() === 4,
        `${profil}: vérification dans la quatrième étape`);
      phase = `${profil}: réception du vrai courriel OTP local`;
      const code = await attendreCode(email);
      const avant = await sql.query("select email_confirmed_at from auth.users where email=$1", [email]);
      verifier(avant.rows.length === 1 && avant.rows[0].email_confirmed_at === null,
        `${profil}: compte Auth créé mais non confirmé avant le code`);
      await page.locator("#confirmation-code-valeur").fill(code === "000000" ? "111111" : "000000");
      await page.getByRole("button", { name: "Valider le code", exact: true }).click();
      await page.getByRole("alert").filter({ hasText: /incorrect, expiré/u }).waitFor();
      verifier(new URL(page.url()).pathname === "/inscription/professeur", `${profil}: faux code refusé sans ouverture de session`);
      phase = `${profil}: validation du code et session applicative`;
      await page.locator("#confirmation-code-valeur").fill(code);
      await page.getByRole("button", { name: "Valider le code", exact: true }).click();
      await page.waitForURL((url) => url.pathname === "/professeur", { timeout: 30_000 });
      const apres = await sql.query("select id,email_confirmed_at from auth.users where email=$1", [email]);
      verifier(Boolean(apres.rows[0]?.email_confirmed_at), `${profil}: confirmation Auth constatée en base`);
      await page.locator("h1:visible").first().waitFor({ state: "visible" });
      verifier(await page.locator("h1:visible").count() > 0, `${profil}: espace professeur connecté rendu`);
      const declarations = await sql.query("select label from study.teacher_subject_declarations where profile_id=$1", [apres.rows[0].id]);
      verifier(declarations.rows.length === matieres.length, `${profil}: nombre exact de matières déclarées enregistré`);
      const cookies = await contexte.cookies();
      verifier(cookies.some((c) => c.name.includes("avecstudy_session") && c.httpOnly), `${profil}: session BFF opaque HttpOnly présente`);
      phase = `${profil}: déconnexion et accès privé interdit`;
      const sortie = await contexte.request.post(`${base}/deconnexion`, { headers: { Origin: base }, maxRedirects: 0 });
      verifier(sortie.status() === 303, `${profil}: déconnexion serveur réelle`);
      await page.goto(`${base}/professeur`, { waitUntil: "networkidle" });
      verifier(new URL(page.url()).pathname === "/connexion", `${profil}: espace privé inaccessible après déconnexion`);
    } finally { await contexte.close(); }
  }
} catch (erreur) {
  echecs += 1;
  const diagnostic = erreur instanceof Error ? erreur.name : "Erreur";
  resultats.push({ controle: phase, reussi: false, diagnostic });
  console.error(`ECHEC ${phase} (${diagnostic})`);
} finally {
  await navigateur?.close();
  try {
    const { rows } = await sql.query("select id from auth.users where email=any($1::text[])", [courriels]);
    const profils = rows.map((r) => r.id);
    const organisations = await sql.query("select distinct organization_id from study.organization_memberships where profile_id=any($1::uuid[])", [profils]);
    for (const { organization_id: organisation } of organisations.rows) await demonterEtablissement(sql, organisation);
    await demonterProfils(sql, profils);
    for (const id of profils) {
      const suppression = await service.auth.admin.deleteUser(id);
      assert.equal(suppression.error, null, "Suppression du compte synthétique");
    }
    const restes = await sql.query("select count(*)::int nombre from auth.users where email=any($1::text[])", [courriels]);
    verifier(restes.rows[0].nombre === 0, "comptes synthétiques d'inscription retirés");
  } catch { echecs += 1; resultats.push({ controle: "nettoyage synthétique", reussi: false }); }
  await sql.end();
  const dossier = new URL("../../docs/recette-finale/preuves/reprise/", import.meta.url);
  await mkdir(dossier, { recursive: true });
  await writeFile(new URL("inscription-connectee.json", dossier), JSON.stringify({
    date: new Date().toISOString(), environnement: "Supabase GoTrue et Mailpit locaux réels", echecs, resultats,
    limites: ["Aucun courriel externe envoyé.", "Aucune preuve de délivrabilité iCloud ou de connexion Google.", "Les demandes d'accès partagées sont testées séparément."],
  }, null, 2));
}
process.exitCode = echecs ? 1 : 0;
