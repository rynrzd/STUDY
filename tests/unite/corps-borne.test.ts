import test from "node:test";
import assert from "node:assert/strict";
import { CorpsTropLong, formulaireBorne } from "../../src/lib/corps-borne.ts";

test("le plafond multipart compte aussi les corps sans taille annoncée", async () => {
  const donnees = new FormData();
  donnees.set("fichier", new File(["fichier fictif"], "cours.txt"));
  const requete = new Request("http://localhost", { method: "POST", body: donnees });
  assert.equal(requete.headers.has("content-length"), false);
  const taille = (await requete.clone().arrayBuffer()).byteLength;
  const fichier = (await formulaireBorne(requete.clone(), taille)).get("fichier");
  assert.ok(fichier instanceof File);
  assert.equal(await fichier.text(), "fichier fictif");
  await assert.rejects(formulaireBorne(requete, taille - 1), CorpsTropLong);
});
