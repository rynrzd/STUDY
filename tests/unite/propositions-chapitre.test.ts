import assert from "node:assert/strict";
import test from "node:test";
import { proposerChapitreExistant } from "../../src/lib/propositions-chapitre.ts";

const chapitres = [
  { id: "geo", label: "Rotterdam et littoralisation" },
  { id: "trigo", label: "Trigonométrie" },
  { id: "maths", label: "Mathématiques" },
  { id: "court", label: "Moteur" },
];

test("l'atelier propose un chapitre existant à partir d'un titre libre", () => {
  assert.equal(proposerChapitreExistant("Leçon 3 : trigonométrie, sinus et cosinus", chapitres)?.id, "trigo");
  assert.equal(proposerChapitreExistant("Définir Rotterdam et littoralisation", chapitres)?.id, "geo");
});

test("les titres trop vagues ne déclenchent pas de réutilisation hasardeuse", () => {
  assert.equal(proposerChapitreExistant("Les moteurs électriques", chapitres), null);
  assert.equal(proposerChapitreExistant("Cours", chapitres), null);
  assert.equal(proposerChapitreExistant("Histoire et géographie", chapitres), null);
});

test("la recherche respecte les accents et ne modifie pas les chapitres", () => {
  const existants = [...chapitres];
  assert.equal(proposerChapitreExistant("TRIGONOMETRIE : résoudre un triangle", existants)?.id, "trigo");
  assert.deepEqual(existants, chapitres);
});
