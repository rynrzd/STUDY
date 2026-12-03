import assert from "node:assert/strict";
import test from "node:test";
import {
  affectationsDeLaBanque, banquesDesCoursSuivis, cleMatiereBanque, ressourcesPour, RESSOURCES_BANQUE,
} from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { PARCOURS_COMPLEMENTAIRES, RESSOURCES_COMPLEMENTAIRES } from "../../src/lib/banque-contenus-etendus.ts";

const COURS = [
  ["Français", "2nde générale", "narrateur", "francais-2-roman"],
  ["Français", "Première STI2D", "poésie", "francais-1-poesie"],
  ["Anglais", "Première STMG", "however", "anglais-argumentation"],
  ["Mathématiques", "Première générale", "forme canonique", "maths-second-degre"],
  ["Mathématiques", "Terminale STI2D", "arithmétique", "maths-suites"],
  ["SVT", "Première générale", "mutation", "svt-gen-1-adn"],
  ["SVT", "Terminale générale", "climats passés", "svt-gen-t-climat"],
  ["Physique-chimie", "Première générale", "mole", "pc-chimie-quantite"],
  ["SNT", "2nde GT", "navigateur", "snt-web"],
  ["SNT", "2nde générale", "données", "snt-donnees"],
  ["Enseignement scientifique", "Première générale", "soleil", "scientifique-soleil"],
  ["Enseignement scientifique", "Terminale générale", "climat", "scientifique-climat"],
  ["Management", "Première STMG", "organisation", "management-stmg-1-organisation"],
  ["Management", "Terminale STMG", "décision", "management-stmg-t-decision"],
  ["Économie-gestion", "Première STMG", "marché", "eco-gestion-stmg-marche"],
  ["HLP", "Première générale", "parole", "hlp-1-parole"],
  ["HLP", "Terminale générale", "identité", "hlp-t-soi"],
  ["LLCER", "Première générale", "source", "llcer-anglais-culture"],
  ["Arts", "Première générale", "cadrage", "arts-cadrage"],
  ["Italien", "Première générale", "italiano", "italien-comprendre"],
  ["Chinois", "2nde GT", "caractères", "chinois-document"],
  ["Latin", "Première générale", "nominatif", "latin-cas"],
  ["Grec ancien", "Terminale générale", "alphabet", "grec-ancien-alphabet"],
  ["Architecture et construction", "Terminale STI2D", "structure", "ac-sti2d-projet"],
  ["Énergies et environnement", "Terminale STI2D", "bilan", "ee-sti2d-bilan"],
  ["Innovation technologique et éco-conception", "Terminale STI2D", "cycle de vie", "itec-sti2d-materiaux"],
  ["Systèmes d'information et numérique", "Terminale STI2D", "capteur", "sin-sti2d-information"],
] as const;

for (const [matiere, classe, recherche, id] of COURS) {
  test(`parcours professeur → élève : ${matiere} / ${classe} / ${recherche}`, () => {
    const affectations = affectationsDeLaBanque([matiere], [{ id: `cours-${id}`, matiere, classe, enseigne: true }], []);
    const professeur = affectations[0];
    assert.ok(professeur);
    assert.equal(professeur.coursId, `cours-${id}`);
    const eleve = banquesDesCoursSuivis([{ id: `cours-${id}`, matiere, classe, enseigne: false }])[0];
    assert.ok(eleve);
    assert.equal(eleve.cle, professeur.cle);
    assert.ok(ressourcesPour(professeur, recherche).some((r) => r.id === id));
    assert.ok(ressourcesPour(eleve, recherche).some((r) => r.id === id));
    assert.ok(ressourcesPour(eleve, recherche).every((r) => cleMatiereBanque(r.matiere) === cleMatiereBanque(matiere)));
    const autreMatiere = matiere === "Français" ? "Mathématiques" : "Français";
    const autreEleve = banquesDesCoursSuivis([{ id: `cours-autre-${id}`, matiere: autreMatiere, classe, enseigne: false }])[0];
    assert.ok(autreEleve);
    assert.equal(ressourcesPour(autreEleve, recherche).some((r) => r.id === id), false);
  });
}

test("l'ancien libellé Arts plastiques et la matière déclarée Arts renvoient à une même banque", () => {
  assert.equal(cleMatiereBanque("Arts"), cleMatiereBanque("Arts plastiques"));
  const [professeur] = affectationsDeLaBanque(["Arts"], [{ id: "cours-arts", matiere: "Arts", classe: "Première générale", enseigne: true }], []);
  assert.ok(professeur);
  assert.ok(ressourcesPour(professeur).some((r) => r.id === "arts-cadrage"));
  assert.ok(ressourcesPour(professeur).some((r) => r.id === "arts-composition"));
});

test("le programme STMG ne se mélange pas avec le programme STI2D dans les fiches de management", () => {
  const [stmg] = affectationsDeLaBanque(["Management"], [], [{ matiere: "Management", classe: "Première STMG" }]);
  const [sti2d] = affectationsDeLaBanque(["Management"], [], [{ matiere: "Management", classe: "Première STI2D" }]);
  assert.ok(stmg && sti2d);
  assert.ok(ressourcesPour(stmg).some((r) => r.id === "management-stmg-1-organisation"));
  assert.equal(ressourcesPour(sti2d).some((r) => r.id === "management-stmg-1-organisation"), false);
});

test("les enseignements spécifiques STI2D et leurs chapitres restent en terminale", () => {
  for (const [matiere, chapitreTerminale] of [
    ["Architecture et construction", "ac-sti2d-efforts-structures"],
    ["Énergies et environnement", "ee-sti2d-solaire-energie"],
    ["Innovation technologique et éco-conception", "itec-sti2d-cycle-vie"],
    ["Systèmes d'information et numérique", null],
  ] as const) {
    const [premiere] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Première STI2D" }]);
    const [stmg] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Terminale STMG" }]);
    const [terminale] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Terminale STI2D" }]);
    assert.ok(premiere && stmg && terminale);
    const idsPremiere = ressourcesPour(premiere).map((r) => r.id);
    assert.deepEqual(idsPremiere, [], matiere);
    if (chapitreTerminale) assert.ok(ressourcesPour(terminale).some((r) => r.id === chapitreTerminale), matiere);
    assert.equal(ressourcesPour(stmg).length, 0, matiere);
    assert.ok(ressourcesPour(terminale).length > 0, matiere);
  }
});

test("aucun chapitre destiné aux spécialités générales n'est présenté dans une classe technologique", () => {
  for (const matiere of ["SVT", "HLP", "LLCER", "Enseignement scientifique"]) {
    const [classeTech] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Première STMG" }]);
    assert.ok(classeTech);
    assert.equal(ressourcesPour(classeTech).some((r) => ["hlp-1-parole", "llcer-anglais-culture", "svt-gen-1-adn", "scientifique-soleil"].includes(r.id)), false);
  }
});

test("les nouvelles ressources éditoriales et leurs exercices sont uniques, vérifiables et liés", () => {
  const ids = new Set(RESSOURCES_BANQUE.map((r) => r.id));
  assert.equal(ids.size, RESSOURCES_BANQUE.length, "aucune fiche dupliquée");
  assert.ok(RESSOURCES_BANQUE.length >= 74);
  const toutesMatieres = new Set(RESSOURCES_BANQUE.map((r) => cleMatiereBanque(r.matiere)));
  assert.ok(toutesMatieres.size >= 31);
  assert.ok(PARCOURS_BANQUE.length >= 32);
  assert.equal(new Set(PARCOURS_BANQUE.map((p) => p.ressourceId)).size, PARCOURS_BANQUE.length);
  for (const fiche of RESSOURCES_COMPLEMENTAIRES) {
    assert.ok(fiche.resume.length >= 55 && fiche.points.length >= 3, fiche.id);
    assert.ok(fiche.points.every((p) => p.length >= 25), fiche.id);
    assert.ok(new URL(fiche.source).hostname === "eduscol.education.gouv.fr", fiche.id);
    assert.ok(fiche.sourceTitre.startsWith("Éduscol"), fiche.id);
  }
  for (const parcours of PARCOURS_COMPLEMENTAIRES) {
    assert.ok(ids.has(parcours.ressourceId), parcours.ressourceId);
    const disponible = parcoursPourRessource(parcours.ressourceId);
    assert.ok(disponible, parcours.ressourceId);
    assert.deepEqual({ ...disponible, exercices: parcours.exercices }, parcours);
    assert.deepEqual(disponible.exercices.slice(0, parcours.exercices.length), parcours.exercices);
    assert.ok(parcours.parties.length >= 2 && parcours.exercices.length >= 3, parcours.ressourceId);
    const partieIds = new Set(parcours.parties.map((p) => p.id));
    const exerciceIds = new Set(parcours.exercices.map((e) => e.id));
    assert.equal(exerciceIds.size, parcours.exercices.length, parcours.ressourceId);
    assert.ok(parcours.parties.every((p) => p.paragraphes.length >= 2 && p.paragraphes.every((texte) => texte.length > 95)), parcours.ressourceId);
    for (const exercice of parcours.exercices) {
      assert.ok(partieIds.has(exercice.partieId), `${parcours.ressourceId} : ${exercice.partieId}`);
      assert.ok(exercice.correction.length >= 75, exercice.id);
      assert.ok(exercice.indice.length >= 20, exercice.id);
      if (exercice.type === "qcm") assert.ok(exercice.choix && exercice.bonneReponse !== undefined && exercice.choix[exercice.bonneReponse], exercice.id);
    }
  }
});
