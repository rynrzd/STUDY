import assert from "node:assert/strict";
import test from "node:test";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";
import { lireExercice } from "../../src/lib/revision/validation-exercice.ts";

test("ne propose aucune question sans passage lisible", () => {
  assert.deepEqual(proposerExercicesDepuisCours([{ titre: "PDF", texte: "" }]).propositions, []);
});

test("la loi d'Ohm donne des calculs corrects, variés et sourcés", () => {
  const source = [{ titre: "Électricité", origine: "page 3", texte: "Loi d’Ohm : la tension U = R × I aux bornes d'une résistance électrique." }];
  const premier = proposerExercicesDepuisCours(source, { limite: 7, lot: 0 });
  const deuxieme = proposerExercicesDepuisCours(source, { limite: 7, lot: 1 });
  assert.equal(premier.relationsReconnues, 1);
  assert.equal(premier.propositions.length, 7);
  assert.equal(new Set(premier.propositions.map((p) => p.enonce)).size, 7);
  assert.notEqual(premier.propositions[0]!.enonce, deuxieme.propositions[0]!.enonce);
  for (const proposition of premier.propositions.filter((p) => p.kind === "numerique")) {
    assert.equal(proposition.kind, "numerique");
    assert.match(proposition.source, /page 3/u);
    const nombres = /résistance de (\d+) Ω.*courant de (\d+(?:,\d+)?) A/u.exec(proposition.enonce)!;
    assert.equal(Number(proposition.bonne.replace(",", ".")), Number(nombres[1]) * Number(nombres[2]!.replace(",", ".")));
  }
  assert.deepEqual(proposerExercicesDepuisCours(source, { limite: 7, lot: 0 }), premier);
});

test("reconnaît plusieurs notions des matières scientifiques", () => {
  const sources = [
    { titre: "STI2D", texte: "Rendement énergétique = énergie utile ÷ énergie reçue. Le rendement compare ce qui sort et ce qui entre." },
    { titre: "Physique", texte: "La période et fréquence sont liées par T = 1 / f. Le signal varie au cours du temps." },
    { titre: "Maths", texte: "Le théorème de Pythagore s'utilise dans un triangle rectangle." },
  ];
  const resultat = proposerExercicesDepuisCours(sources, { limite: 12, lot: 3 });
  assert.equal(resultat.relationsReconnues, 3);
  assert.ok(resultat.propositions.some((p) => /rendement/u.test(p.enonce)));
  assert.ok(resultat.propositions.some((p) => /période/u.test(p.enonce)));
  assert.ok(resultat.propositions.some((p) => /hypoténuse/u.test(p.enonce)));
  assert.equal(resultat.propositions.length, 12);
});

test("les définitions fournies par le professeur permettent des QCM sans réponses inventées", () => {
  const texte = "Métaphore : rapprochement de deux images sans outil de comparaison.\nPersonnification : attribution de qualités humaines à un objet ou une idée.\nHyperbole : exagération volontaire pour produire un effet fort.";
  const resultat = proposerExercicesDepuisCours([{ titre: "Figures de style", texte }], { limite: 5 });
  const qcm = resultat.propositions.filter((p) => p.kind === "qcm");
  assert.equal(qcm.length, 3);
  for (const proposition of qcm) {
    assert.equal(proposition.choix.length, 3);
    assert.match(proposition.explication, /Figures de style/u);
    assert.ok(proposition.choix[Number(proposition.bonne) - 1]);
  }
});

test("les sujets non reconnus restent des questions rédigées, jamais corrigées automatiquement", () => {
  const resultat = proposerExercicesDepuisCours([{
    titre: "Histoire", origine: "page 6",
    texte: "Les acteurs de la révolution industrielle ont profondément transformé les paysages et les activités économiques.",
  }]);
  assert.equal(resultat.relationsReconnues, 0);
  assert.equal(resultat.propositions.length, 1);
  assert.equal(resultat.propositions[0]?.kind, "texte");
  assert.match(resultat.propositions[0]!.explication, /référence du cours/u);
});

test("borne les lots, les passages et le nombre de propositions", () => {
  const sources = Array.from({ length: 300 }, () => ({ titre: "Maths", texte: "Théorème de Pythagore : dans un triangle rectangle, le carré de l'hypoténuse est la somme des deux carrés." }));
  const resultat = proposerExercicesDepuisCours(sources, { limite: 500, lot: 99999 });
  assert.equal(resultat.passagesLus, 1); // mêmes passages dédupliqués
  assert.equal(resultat.propositions.length, 24);
});

test("toutes les propositions peuvent être enregistrées par le formulaire existant", () => {
  const source = [{
    titre: "Cours mixte",
    texte: "La loi d’Ohm donne U = R × I.\nAxe : grandeur représentée par un repère gradué sur un graphique.\nFonction : relation entre une variable et une valeur correspondante.\nOrdonnée : coordonnée verticale d'un point dans un repère cartésien.",
  }];
  for (const p of proposerExercicesDepuisCours(source, { limite: 12 }).propositions) {
    const formulaire = new FormData();
    formulaire.set("kind", p.kind);
    formulaire.set("enonce", p.enonce);
    formulaire.set("bonne", p.bonne);
    formulaire.set("tolerance", p.tolerance);
    formulaire.set("explication", p.explication);
    formulaire.set("indice", p.indice);
    for (const choix of p.choix) formulaire.append("choix", choix);
    const resultat = lireExercice(formulaire);
    assert.equal(resultat.valide, true, `${p.kind}: ${JSON.stringify(resultat.champs)}`);
  }
});
