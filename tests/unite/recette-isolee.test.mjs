import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const source = readFileSync(new URL("../../scripts/recette-isolee/lancer.mjs", import.meta.url), "utf8");
const configuration = {
  APP_ENV: "recette", APP_ORIGIN: "http://127.0.0.1:3101", SITE_BASE: "http://127.0.0.1:3101",
  SUPABASE_URL: "http://127.0.0.1:54321", SUPABASE_PUBLISHABLE_KEY: "publique-synthetique",
  SUPABASE_SECRET_KEY: "privee-synthetique", SESSION_ENCRYPTION_KEY: "chiffrement-synthetique",
  WORKER_DATABASE_URL: "postgresql://test:test@127.0.0.1:54322/postgres", CRON_SECRET: "",
};
function lancer(modifications = {}, production = {}, verifier = true) {
  const racine = mkdtempSync(path.join(tmpdir(), "avecstudy-isolation-"));
  const serialiser = (valeurs) => Object.entries(valeurs).map(([k, v]) => `${k}=${v}`).join("\n");
  try {
    mkdirSync(path.join(racine, "scripts/recette-isolee"), { recursive: true });
    writeFileSync(path.join(racine, "scripts/recette-isolee/lancer.mjs"), source);
    writeFileSync(path.join(racine, ".env.example"), serialiser(configuration));
    writeFileSync(path.join(racine, ".env.recette"), serialiser({ ...configuration, ...modifications }));
    writeFileSync(path.join(racine, ".env.local"), serialiser(production));
    writeFileSync(path.join(racine, "preuve.mjs"), "if (process.env.STUDY_ENV_ISOLE !== '1') process.exit(42);");
    return spawnSync(process.execPath, [path.join(racine, "scripts/recette-isolee/lancer.mjs"),
      ...(verifier ? ["--verifier"] : ["--", process.execPath, path.join(racine, "preuve.mjs")])],
    { encoding: "utf8", timeout: 30_000 });
  } finally { rmSync(racine, { recursive: true, force: true }); }
}
test("la recette refuse une clé vide que chargerEnv reprendrait de production", () => {
  const resultat = lancer({ SUPABASE_SECRET_KEY: "" }, { SUPABASE_SECRET_KEY: "secret-production-synthetique" });
  assert.equal(resultat.status, 1, resultat.stdout);
  assert.match(resultat.stderr, /SUPABASE_SECRET_KEY/);
  assert.doesNotMatch(resultat.stderr, /secret-production-synthetique/);
});
test("la recette refuse le projet historique même sans fichier de production local", () => {
  const resultat = lancer({ SUPABASE_URL: "https://gvqqywlqayzaefzarhot.supabase.co" });
  assert.equal(resultat.status, 1, resultat.stdout);
});
test("la recette refuse un site différent de l'origine CSRF", () => {
  assert.equal(lancer({ SITE_BASE: "http://127.0.0.1:3999" }).status, 1);
});
test("le processus enfant reçoit l'interdiction de charger les fichiers de production", () => {
  const resultat = lancer({}, {}, false);
  assert.equal(resultat.status, 0, resultat.stderr + resultat.stdout);
});
