import assert from "node:assert/strict";
import test from "node:test";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

test("les dix chapitres d'anglais ont dix activités contextualisées et trois difficultés", () => {
  const fiches = RESSOURCES_BANQUE.filter(f => !f.id.startsWith("atelier-") && f.matiere === "Anglais");
  assert.equal(fiches.length, 10);
  for (const fiche of fiches) {
    const p = PARCOURS_BANQUE.find(c => c.ressourceId === fiche.id);
    assert.ok(p);
    assert.ok(p.exercices.length >= 10, fiche.id + " : " + p.exercices.length + "/10");
    assert.deepEqual(new Set(p.exercices.map(e => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    assert.equal(new Set(p.exercices.map(e => e.id)).size, p.exercices.length);
    assert.equal(new Set(p.exercices.map(e => e.enonce.normalize("NFC").toLowerCase().trim())).size, p.exercices.length);
    const nouvelles = p.exercices.filter(e => e.id.includes("-revision-en-"));
    assert.ok(new Set(nouvelles.map(e => e.rubrique)).size >= 4, fiche.id);
    for (const e of nouvelles) {
      assert.ok(p.parties.some(s => s.id === e.partieId), e.id);
      assert.ok(e.indice.length >= 20 && e.correction.length >= 100, e.id);
      if (e.type === "qcm") {
        assert.ok(e.choix && e.choix.length >= 3);
        assert.ok(Number.isInteger(e.bonneReponse));
        assert.ok(e.bonneReponse !== undefined && e.bonneReponse >= 0 && e.bonneReponse < e.choix.length);
      }
    }
  }
});
