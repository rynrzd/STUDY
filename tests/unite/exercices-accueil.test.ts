import assert from "node:assert/strict";
import test from "node:test";
import { corrigerExercice, matieres, trouverMatiere } from "../../src/app/(accueil)/matieres.ts";

test("l'accueil propose plusieurs interactions pedagogiques, pas seulement des QCM", () => {
  const exercices = matieres.flatMap((matiere) => matiere.exercices);
  const formats = new Set(exercices.map((exercice) => exercice.format ?? "choix"));
  assert.deepEqual([...formats].sort(), ["choix", "numerique", "ordre"]);

  for (const exercice of exercices) {
    assert.ok(exercice.question.length >= 10);
    assert.ok(exercice.indice.length > 10);
    assert.ok(exercice.explication.length > 10);
    if (exercice.format === "ordre") {
      assert.ok(exercice.mots && exercice.mots.length >= 3);
      assert.equal(exercice.mots.slice().sort().join(" "), exercice.bonneReponse.split(" ").sort().join(" "));
    } else if (exercice.format === "numerique") {
      assert.ok(Number.isFinite(Number(exercice.bonneReponse)));
    } else {
      assert.ok(exercice.choix.length >= 2);
      assert.ok(exercice.choix.includes(exercice.bonneReponse));
    }
  }
});

test("une recherche cible l'exercice numerique et la phrase a reconstituer", () => {
  assert.equal(trouverMatiere("fonctions")?.exercice.format, "numerique");
  assert.equal(trouverMatiere("anglais")?.exercice.format, "ordre");
});

test("les aperçus publics couvrent les matières générales, technologiques et les spécialités", () => {
  const recherches = new Map([
    ["physique", "Physique-chimie"],
    ["chimie", "Physique-chimie"],
    ["électricité", "Physique-chimie"],
    ["SVT", "SVT"],
    ["sciences économiques", "SES"],
    ["philo", "Philosophie"],
    ["HGGSP", "HGGSP"],
    ["Python", "NSI"],
    ["sciences de l'ingénieur", "Sciences de l’ingénieur"],
    ["STI2D", "STI2D"],
    ["espagnol", "Espagnol"],
    ["allemand", "Allemand"],
    ["STMG", "STMG"],
    ["enseignement scientifique", "Enseignement scientifique"],
    ["HLP", "Humanités, littérature et philosophie"],
    ["EMC", "EMC"],
  ]);
  for (const [recherche, titre] of recherches) {
    assert.equal(trouverMatiere(recherche)?.matiere.titre, titre, recherche);
  }
  assert.equal(trouverMatiere("astronomie"), undefined);
  assert.ok(matieres.length >= 18);
});

test("un calcul accepte la virgule française et son unité sans accepter du texte arbitraire", () => {
  const electricite = trouverMatiere("loi d’Ohm")?.exercice;
  const rendement = trouverMatiere("rendement")?.exercice;
  assert.ok(electricite);
  assert.ok(rendement);
  assert.equal(electricite.figure, "circuit");
  assert.equal(electricite.unite, "V");
  assert.equal(rendement.figure, "energie");
  assert.equal(rendement.unite, "%");
  for (const reponse of ["2", "2,0", "2.00", " 2 V "]) {
    assert.equal(corrigerExercice(electricite, reponse), true, reponse);
  }
  assert.equal(corrigerExercice(electricite, "2 + 0"), false);
  assert.equal(corrigerExercice(electricite, "3"), false);
  assert.equal(corrigerExercice(rendement, "80 %"), true);
  assert.equal(corrigerExercice(rendement, "81"), false);
});

test("la recherche respecte la matière explicite et distingue SI et SES des mots usuels", () => {
  for (const matiere of matieres) {
    assert.equal(trouverMatiere(matiere.titre)?.matiere.titre, matiere.titre);
  }
  assert.equal(trouverMatiere("physique puissance")?.matiere.titre, "Physique-chimie");
  assert.equal(trouverMatiere("français phrase")?.matiere.titre, "Français");
  assert.equal(trouverMatiere("si on révise ses fonctions")?.exercice.titre, "Fonctions");
  assert.equal(trouverMatiere("en SES le marché")?.exercice.titre, "Marché");
});
