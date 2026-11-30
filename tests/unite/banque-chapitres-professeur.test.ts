import assert from "node:assert/strict";
import test from "node:test";
import { rubriquesProfesseur } from "../../src/lib/banque-chapitres-professeur.ts";
import type { ChapitreAvecSeances } from "../../src/lib/v6/cours.ts";

const lecon = (id: string, titre: string) => ({
  id, titre, objectif: null, publieeLe: "2026-11-30T08:00:00Z", prevueLe: null, chapitreId: null,
});

test("les chapitres publiés restent rangés par chapitre du cours", () => {
  const chapitres: ChapitreAvecSeances[] = [
    { id: "chap-maths", libelle: "Trigonométrie", seances: [lecon("sin", "Sinus"), lecon("cos", "Cosinus")] },
    { id: "chap-autre", libelle: "Suites", seances: [lecon("suite", "Suite géométrique")] },
  ];
  assert.deepEqual(rubriquesProfesseur(chapitres, "trigo").map((r) => [r.titre, r.lecons.length]), [["Trigonométrie", 2]]);
  assert.deepEqual(rubriquesProfesseur(chapitres, "cosinus").map((r) => r.titre), ["Trigonométrie"]);
  assert.deepEqual(rubriquesProfesseur(chapitres, "géométrique").map((r) => r.titre), ["Suites"]);
});

test("une ancienne leçon sans chapitre apparaît sous son propre sujet", () => {
  const chapitres: ChapitreAvecSeances[] = [{ id: null, libelle: "Autres séances", seances: [lecon("trigo", "Trigonométrie"), lecon("air", "Pression de l'air")] }];
  assert.deepEqual(rubriquesProfesseur(chapitres).map((r) => r.titre), ["Trigonométrie", "Pression de l'air"]);
  assert.deepEqual(rubriquesProfesseur(chapitres, "trigo").map((r) => r.id), ["trigo"]);
});
