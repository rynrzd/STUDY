import assert from "node:assert/strict";
import test from "node:test";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const IDS = ["svt-cellules", "svt-biodiversite", "svt-gen-1-adn", "svt-gen-t-climat", "svt-1-mitose-replication", "svt-1-immunite-adaptative", "svt-1-enzymes", "svt-2-photosynthese", "svt-t-meiose", "svt-t-selection"];
test("dix chapitres SVT approfondis : dix activités autonomes, variées et reliées au cours", () => {
  for (const id of IDS) {
    const p = PARCOURS_BANQUE.find(c => c.ressourceId === id);
    assert.ok(p);
    assert.ok(p.exercices.length >= 10, id + " : " + p.exercices.length + "/10");
    assert.equal(new Set(p.exercices.map(e => e.id)).size, p.exercices.length);
    assert.equal(new Set(p.exercices.map(e => e.enonce.normalize("NFC").toLowerCase().trim())).size, p.exercices.length);
    assert.deepEqual(new Set(p.exercices.map(e => e.niveau)), new Set(["Découvrir", "Appliquer", "Approfondir"]));
    const ajouts = p.exercices.filter(e => e.id.includes("-revision-svt-"));
    assert.ok(new Set(ajouts.map(e => e.rubrique)).size >= 4, id);
    for (const e of ajouts) {
      assert.ok(p.parties.some(s => s.id === e.partieId), e.id);
      assert.ok(e.indice.length >= 20 && e.correction.length >= 100, e.id);
    }
  }
});
