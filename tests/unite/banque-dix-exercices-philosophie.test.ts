import assert from "node:assert/strict";
import test from "node:test";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

test("les dix chapitres de philosophie proposent dix activités argumentées sans réponse unique imposée", () => {
  const fiches = RESSOURCES_BANQUE.filter(f => !f.id.startsWith("atelier-") && f.matiere === "Philosophie");
  assert.equal(fiches.length, 10);
  for (const fiche of fiches) {
    const p = PARCOURS_BANQUE.find(c => c.ressourceId === fiche.id);
    assert.ok(p);
    assert.ok(p.exercices.length >= 10, fiche.id + " : " + p.exercices.length + "/10");
    assert.equal(new Set(p.exercices.map(e => e.id)).size, p.exercices.length);
    assert.equal(new Set(p.exercices.map(e => e.enonce.normalize("NFC").toLowerCase().trim())).size, p.exercices.length);
    assert.deepEqual(new Set(p.exercices.map(e => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    const ajouts = p.exercices.filter(e => e.id.includes("-revision-philo-"));
    assert.ok(new Set(ajouts.map(e => e.rubrique)).size >= 4, fiche.id);
    for (const e of ajouts) {
      assert.ok(p.parties.some(s => s.id === e.partieId), e.id);
      assert.ok(e.indice.length >= 20 && e.correction.length >= 100, e.id);
    }
  }
});
