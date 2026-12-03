import assert from "node:assert/strict";
import test from "node:test";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

test("chaque chapitre de physique-chimie propose dix activités liées et trois difficultés", () => {
  const fiches = RESSOURCES_BANQUE.filter((f) => f.matiere === "Physique-chimie");
  assert.equal(fiches.length, 10);
  for (const fiche of fiches) {
    const chapitre = PARCOURS_BANQUE.find((p) => p.ressourceId === fiche.id);
    assert.ok(chapitre, fiche.id);
    assert.ok(chapitre.exercices.length >= 10, `${fiche.id} : ${chapitre.exercices.length}/10`);
    assert.deepEqual(new Set(chapitre.exercices.map((e) => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    assert.equal(new Set(chapitre.exercices.map((e) => e.enonce.normalize("NFC").toLowerCase().trim())).size, chapitre.exercices.length);
    for (const exercice of chapitre.exercices) {
      assert.ok(chapitre.parties.some((p) => p.id === exercice.partieId), exercice.id);
      assert.ok(exercice.correction.length >= 35 && exercice.indice.length >= 10, exercice.id);
    }
  }
});
