import assert from "node:assert/strict";
import test from "node:test";
import { FileSauvegarde } from "../../src/lib/sauvegarde-en-serie.ts";
import { mettreEnForme } from "../../src/lib/mise-en-forme-studio.ts";
import { decouperAccentuation } from "../../src/lib/accentuation-inline.ts";

test("le clic manuel pendant l'autosauvegarde attend la nouvelle version", async () => {
  const file = new FileSauvegarde();
  let libererPremiere: (() => void) | undefined;
  let version = "initiale";
  const versionsEnvoyees: string[] = [];
  let appels = 0;
  const enregistrer = async () => {
    versionsEnvoyees.push(version);
    appels++;
    if (appels === 1) await new Promise<void>((resolve) => { libererPremiere = resolve; });
    version = `v${appels}`;
    return true;
  };
  const premier = file.executer(enregistrer);
  await file.executer(enregistrer);
  assert.deepEqual(versionsEnvoyees, ["initiale"], "aucune requête concurrente avec une version périmée");
  libererPremiere?.();
  await premier;
  assert.deepEqual(versionsEnvoyees, ["initiale", "v1"]);
});

test("un vrai conflit arrête la file sans écraser la version distante", async () => {
  const file = new FileSauvegarde();
  let liberer: (() => void) | undefined;
  let passages = 0;
  const enregistrer = async () => {
    passages++;
    await new Promise<void>((resolve) => { liberer = resolve; });
    return false;
  };
  const premier = file.executer(enregistrer);
  await file.executer(enregistrer);
  liberer?.();
  await premier;
  assert.equal(passages, 1);
});

test("les commandes remplacent l'aide Markdown sans perdre le texte", () => {
  assert.deepEqual(mettreEnForme("Bonjour", 0, 7, "gras")?.texte, "**Bonjour**");
  assert.deepEqual(mettreEnForme("Bonjour", 0, 7, "italique")?.texte, "*Bonjour*");
  assert.deepEqual(mettreEnForme("un\ndeux", 0, 7, "liste")?.texte, "- un\n- deux");
  assert.deepEqual(mettreEnForme("x^2", 0, 3, "formule")?.texte, "$x^2$");
  assert.equal(mettreEnForme("Bonjour", 0, 7, "gras", 8), null);
});

test("le gras et l'italique deviennent des fragments visibles sans interpréter le HTML", () => {
  assert.deepEqual(decouperAccentuation("Le **triangle** est *rectangle*."), [
    { type: "texte", valeur: "Le " },
    { type: "gras", valeur: "triangle" },
    { type: "texte", valeur: " est " },
    { type: "italique", valeur: "rectangle" },
    { type: "texte", valeur: "." },
  ]);
  assert.deepEqual(decouperAccentuation("<script>test</script>"), [
    { type: "texte", valeur: "<script>test</script>" },
  ]);
});
