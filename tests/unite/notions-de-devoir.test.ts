import assert from "node:assert/strict";
import test from "node:test";
import { notionsMentionneesDansDevoir } from "../../src/lib/revision/notions-de-devoir.ts";

const notions = [
  { id: "a", label: "Loi d'Ohm" },
  { id: "b", label: "Énergie et rendement" },
  { id: "c", label: "Fonctions affines" },
  { id: "d", label: "Électricité" },
  { id: "e", label: "STI2D" },
];

test("repère des notions dans le vrai titre et la consigne, sans confondre les autres", () => {
  assert.deepEqual(notionsMentionneesDansDevoir("Contrôle loi d’Ohm", "Calcule une résistance électrique dans un circuit.", notions), ["a"]);
  assert.deepEqual(notionsMentionneesDansDevoir("Exercice sur les fonctions affines", "Calculer une image", notions), ["c"]);
});

test("demande tous les mots significatifs d'une notion composée", () => {
  assert.deepEqual(notionsMentionneesDansDevoir("Rendement", "Calcule le rendement énergétique du dispositif.", notions), []);
  assert.deepEqual(notionsMentionneesDansDevoir("Énergie et rendement", "Expliquer le bilan d'énergie", notions), ["b"]);
});

test("aucune suggestion ne devient automatiquement une décision pédagogique", () => {
  assert.deepEqual(notionsMentionneesDansDevoir("Travail maison", "Relis le cours avant le devoir", notions), []);
});
