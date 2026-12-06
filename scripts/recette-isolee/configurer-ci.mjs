import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

// Ne lit que le statut de la pile locale créée dans ce checkout. Aucun appel
// au Management API, aucun secret GitHub/Supabase hébergé nécessaire.
const statut = JSON.parse(readFileSync("tests/.tmp/stack-status.json", "utf8"));
const hoteLocal = (valeur) => ["localhost", "127.0.0.1", "::1", "[::1]"].includes(new URL(valeur).hostname);
if (!hoteLocal(statut.API_URL) || !hoteLocal(statut.DB_URL)) throw new Error("Pile locale requise.");
if (!statut.ANON_KEY || !statut.SERVICE_ROLE_KEY) throw new Error("Clés locales absentes du statut Supabase.");
const valeurs = Object.fromEntries(readFileSync(".env.example", "utf8").split(/\r?\n/u)
  .filter((ligne) => /^[A-Z][A-Z_0-9]*=/u.test(ligne))
  .map((ligne) => [ligne.slice(0, ligne.indexOf("=")), ""]));
Object.assign(valeurs, {
  APP_ENV: "recette", APP_ORIGIN: "http://127.0.0.1:3101", SITE_BASE: "http://127.0.0.1:3101",
  SUPABASE_URL: statut.API_URL, SUPABASE_PUBLISHABLE_KEY: statut.ANON_KEY,
  SUPABASE_SECRET_KEY: statut.SERVICE_ROLE_KEY, WORKER_DATABASE_URL: statut.DB_URL,
  SESSION_ENCRYPTION_KEY: randomBytes(32).toString("base64"), SESSION_ENCRYPTION_KEY_VERSION: "1",
  STUDENT_ALIAS_DOMAIN: "eleves.recette.test", BILLING_MODE: "manual_public",
  CRON_SECRET: randomBytes(32).toString("hex"), STUDY_EDITEUR_IDENTIFIANT: "exploitant.recette",
  STUDY_EDITEUR_MOT_DE_PASSE: randomBytes(32).toString("base64url"), NAVIGATEUR_RECETTE: "chromium",
});
if (process.env.GITHUB_ACTIONS === "true") {
  for (const nom of ["SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "WORKER_DATABASE_URL", "SESSION_ENCRYPTION_KEY", "CRON_SECRET", "STUDY_EDITEUR_MOT_DE_PASSE"]) {
    process.stdout.write(`::add-mask::${valeurs[nom]}\n`);
  }
}
writeFileSync(".env.recette", Object.entries(valeurs).map(([k, v]) => `${k}=${v}`).join("\n") + "\n", { mode: 0o600 });
console.log("Configuration locale isolée créée ; aucune valeur affichée.");
