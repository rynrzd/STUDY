import test from "node:test";
import assert from "node:assert/strict";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const chapitres = PARCOURS_BANQUE.filter((p) => p.ressourceId.startsWith("nsi-"));
test("les dix chapitres NSI offrent dix activités, trois difficultés et des corrections autonomes", () => {
  assert.equal(chapitres.length, 10);
  for (const chapitre of chapitres) {
    assert.ok(chapitre.exercices.length >= 10, `${chapitre.ressourceId} : ${chapitre.exercices.length}/10`);
    assert.deepEqual(new Set(chapitre.exercices.map((e) => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    const nouveaux = chapitre.exercices.filter((e) => e.id.includes("-revision-nsi-"));
    for (const exercice of nouveaux) {
      assert.ok(chapitre.parties.some((p) => p.id === exercice.partieId), exercice.id);
      assert.ok(exercice.enonce.length >= 70 && exercice.indice.length >= 35 && exercice.correction.length >= 100, exercice.id);
    }
    assert.equal(new Set(chapitre.exercices.map((e) => e.enonce)).size, chapitre.exercices.length);
  }
});
