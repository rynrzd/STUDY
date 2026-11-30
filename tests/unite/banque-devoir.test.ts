import assert from "node:assert/strict";
import test from "node:test";
import { chapitreValidePourDevoir, chapitresDuCoursPourDevoir, propositionDevoirBanque, trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";
import { parcoursPourRessource } from "../../src/lib/banque-parcours.ts";

const histoirePremiere = { id: "cours-histoire", matiere: "Histoire-géographie", classe: "1STI2D2" };
const histoireTerminale = { id: "cours-terminale", matiere: "Histoire-géographie", classe: "TSTI2D2" };
const mathsPremiere = { id: "cours-maths", matiere: "Mathématiques", classe: "1STI2D2" };

test("parcours complet : un professeur d'histoire en première STI2D peut associer Rotterdam à son devoir", () => {
  const chapitre = chapitresDuCoursPourDevoir(histoirePremiere).find((r) => r.id === "geo-tech-1-rotterdam");
  assert.ok(chapitre);
  assert.equal(chapitreValidePourDevoir(histoirePremiere, chapitre.id), true);
  const proposition = propositionDevoirBanque(chapitre);
  assert.match(proposition.titre, /Rotterdam/iu);
  assert.match(proposition.consigne, /6 exercices/iu);
  assert.match(proposition.consigne, /correction/iu);
  assert.ok(proposition.consigne.length <= 5000);
  assert.equal(parcoursPourRessource(chapitre.id)?.exercices.length, 6);
});

test("un professeur de maths ne peut pas forger un devoir rattaché à Rotterdam", () => {
  assert.equal(chapitreValidePourDevoir(mathsPremiere, "geo-tech-1-rotterdam"), false);
  assert.ok(chapitresDuCoursPourDevoir(mathsPremiere).every((r) => r.matiere === "Mathématiques"));
});

test("un cours d'histoire en terminale STI2D ne peut pas associer un chapitre de première", () => {
  assert.equal(chapitreValidePourDevoir(histoireTerminale, "geo-tech-1-rotterdam"), false);
  assert.equal(chapitreValidePourDevoir(histoireTerminale, "histoire-tech-t-guerre"), true);
});

test("l'association vide reste toujours possible pour un devoir libre", () => {
  assert.equal(chapitreValidePourDevoir(mathsPremiere, null), true);
  assert.equal(chapitreValidePourDevoir(histoirePremiere, null), true);
  assert.equal(chapitreValidePourDevoir(histoirePremiere, "__inconnu__"), false);
});

test("le professeur garde son texte libre et la banque reconnaît le chapitre seulement si pertinent", () => {
  assert.equal(trouverChapitreDeBanque(histoirePremiere, {
    titre: "Étude de documents du vendredi", chapitre: "Rotterdam et son hinterland", consigne: "Compare les flux de marchandises.",
  }), "geo-tech-1-rotterdam");
  assert.equal(trouverChapitreDeBanque(histoirePremiere, {
    titre: "Étude de documents du vendredi", chapitre: "La Réunion en 2026", consigne: "Étudie l'histoire de ton choix.",
  }), null);
  assert.equal(trouverChapitreDeBanque(mathsPremiere, {
    titre: "Rotterdam", chapitre: "Rotterdam", consigne: "Parle du port.",
  }), null);
});
