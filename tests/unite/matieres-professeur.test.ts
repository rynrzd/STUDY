import assert from "node:assert/strict";
import test from "node:test";
import {
  matiereDeclaree, MATIERES_PROFESSEUR, MAX_MATIERES_PROFESSEUR, validerMatieresProfesseur,
} from "../../src/lib/matieres-professeur.ts";

test("inscription : au moins une matière obligatoire, plusieurs matières possibles", () => {
  assert.equal(validerMatieresProfesseur([]), null);
  assert.deepEqual(validerMatieresProfesseur([" Mathématiques ", "Anglais"]), ["Mathématiques", "Anglais"]);
  assert.equal(validerMatieresProfesseur(["Mathématiques", "Mathématiques"]), null);
  assert.equal(validerMatieresProfesseur(["Mathématiques", "Français", "Matière inventée"]), null);
  assert.equal(validerMatieresProfesseur(MATIERES_PROFESSEUR.slice(0, MAX_MATIERES_PROFESSEUR + 1)), null);
});

test("un professeur de maths et d'anglais ne peut choisir français dans une classe", () => {
  const declarees = ["Mathématiques", "Anglais"];
  assert.equal(matiereDeclaree("Mathématiques", declarees), true);
  assert.equal(matiereDeclaree("Maths", declarees), true);
  assert.equal(matiereDeclaree("anglais", declarees), true);
  assert.equal(matiereDeclaree("Français", declarees), false);
});
