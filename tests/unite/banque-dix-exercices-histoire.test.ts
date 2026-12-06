import assert from "node:assert/strict";
import test from "node:test";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

test("les dix-sept chapitres d'histoire-géographie proposent dix exercices et trois difficultés", () => {
  const fiches = RESSOURCES_BANQUE.filter((f) => f.matiere === "Histoire-géographie");
  assert.equal(fiches.length, 17);
  const tousLesIds = new Set<string>();
  for (const fiche of fiches) {
    const chapitre = PARCOURS_BANQUE.find((p) => p.ressourceId === fiche.id);
    assert.ok(chapitre, fiche.id);
    assert.ok(chapitre.exercices.length >= 10, `${fiche.id} : ${chapitre.exercices.length}/10`);
    assert.deepEqual(new Set(chapitre.exercices.map((e) => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    assert.equal(new Set(chapitre.exercices.map((e) => e.enonce.normalize("NFC").toLowerCase().trim())).size, chapitre.exercices.length);
    for (const exercice of chapitre.exercices) {
      assert.equal(tousLesIds.has(exercice.id), false, exercice.id);
      tousLesIds.add(exercice.id);
      assert.ok(chapitre.parties.some((p) => p.id === exercice.partieId), exercice.id);
      if (exercice.id.includes("-revision-hg-")) {
        assert.ok(exercice.indice.length >= 20 && exercice.correction.length >= 100, exercice.id);
      }
    }
  }
});

test("les nouvelles activités d'histoire-géographie nomment des capacités distinctes dans chaque chapitre", () => {
  const chapitres = PARCOURS_BANQUE.filter((p) => p.exercices.some((e) => e.id.includes("-revision-hg-")));
  assert.equal(chapitres.length, 17);
  assert.equal(chapitres.flatMap((p) => p.exercices.filter((e) => e.id.includes("-revision-hg-"))).length, 115);
  for (const chapitre of chapitres) {
    const nouvelles = chapitre.exercices.filter((e) => e.id.includes("-revision-hg-"));
    assert.ok(new Set(nouvelles.map((e) => e.rubrique)).size >= 4, chapitre.ressourceId);
  }
});
