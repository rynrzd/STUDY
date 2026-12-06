import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const empreinte = (valeur: unknown) => createHash("sha256").update(JSON.stringify(valeur)).digest("hex");
const original = JSON.parse(readFileSync(new URL("../fixtures/banque-90b5947.json", import.meta.url), "utf8")) as {
  chapitres: { id: string; lecon: string; exercices: { id: string; sha256: string }[] }[];
};

test("l'enrichissement conserve les 327 leçons et chaque activité du SHA 90b5947 sans modification", () => {
  assert.equal(original.chapitres.length, 327);
  assert.equal(original.chapitres.flatMap((p) => p.exercices).length, 1028);
  for (const chapitre of original.chapitres) {
    const actuel = PARCOURS_BANQUE.find((p) => p.ressourceId === chapitre.id);
    assert.ok(actuel, `Chapitre historique manquant : ${chapitre.id}`);
    assert.equal(empreinte({ ...actuel, exercices: undefined }), chapitre.lecon, chapitre.id);
    for (const exercice of chapitre.exercices) {
      assert.equal(empreinte(actuel.exercices.find((e) => e.id === exercice.id)), exercice.sha256, exercice.id);
    }
  }
});

test("chaque chapitre de mathématiques propose dix activités et les trois difficultés", () => {
  const mathematiques = PARCOURS_BANQUE.filter((p) => p.ressourceId.startsWith("maths-"));
  assert.equal(mathematiques.length, 10);
  for (const chapitre of mathematiques) {
    assert.ok(chapitre.exercices.length >= 10, `${chapitre.ressourceId} : ${chapitre.exercices.length}/10`);
    assert.deepEqual(new Set(chapitre.exercices.map((e) => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    assert.equal(new Set(chapitre.exercices.map((e) => e.enonce.normalize("NFC").toLowerCase().trim())).size, chapitre.exercices.length);
    for (const exercice of chapitre.exercices) {
      assert.ok(chapitre.parties.some((p) => p.id === exercice.partieId), exercice.id);
      assert.ok(exercice.indice.length >= 10 && exercice.correction.length >= 35, exercice.id);
      if (exercice.type === "qcm") {
        assert.ok(exercice.choix && exercice.bonneReponse !== undefined, exercice.id);
        assert.ok(exercice.bonneReponse >= 0 && exercice.bonneReponse < exercice.choix.length, exercice.id);
        assert.equal(new Set(exercice.choix).size, exercice.choix.length);
      }
    }
  }
});
