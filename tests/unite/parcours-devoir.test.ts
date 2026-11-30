import assert from "node:assert/strict";
import test from "node:test";
import { dateDeRemiseRapide, selectionInitialeDevoir } from "../../src/lib/parcours-devoir.ts";

test("un cours unique permet de commencer directement par les consignes", () => {
  assert.deepEqual(selectionInitialeDevoir(["maths"]), {
    cours: "maths",
    passerChoixClasse: true,
  });
});

test("une classe précisée dans l'URL doit appartenir aux cours disponibles", () => {
  assert.deepEqual(selectionInitialeDevoir(["maths", "anglais"], "anglais"), {
    cours: "anglais",
    passerChoixClasse: true,
  });
  assert.deepEqual(selectionInitialeDevoir(["maths", "anglais"], "francais"), {
    cours: "maths",
    passerChoixClasse: false,
  });
  assert.deepEqual(selectionInitialeDevoir(["maths", "anglais"]), {
    cours: "maths",
    passerChoixClasse: false,
  });
});

test("une liste vide ne fabrique pas de classe", () => {
  assert.deepEqual(selectionInitialeDevoir([]), { cours: "", passerChoixClasse: false });
});

test("les raccourcis de date utilisent le calendrier parisien, même lors du changement d'heure", () => {
  assert.equal(dateDeRemiseRapide(1, new Date("2026-03-28T23:30:00Z")), "2026-03-30");
  assert.equal(dateDeRemiseRapide(7, new Date("2026-10-24T23:30:00Z")), "2026-11-01");
  assert.equal(dateDeRemiseRapide(1, new Date("2026-12-31T22:30:00Z")), "2027-01-01");
});
