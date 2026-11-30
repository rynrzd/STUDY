import assert from "node:assert/strict";
import test from "node:test";
import { MATIERES_PROFESSEUR } from "../../src/lib/matieres-professeur.ts";
import {
  affectationsDeLaBanque, cleMatiereBanque, ressourcesPour, RESSOURCES_BANQUE,
  type RessourceInformation,
} from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";

const fiches = new Map(RESSOURCES_BANQUE.map((fiche) => [fiche.id, fiche]));

function classeCorrespondante(fiche: RessourceInformation): string {
  const niveau = fiche.niveau === "terminale" ? "Terminale" : fiche.niveau === "seconde" ? "Seconde" : "Première";
  const section = fiche.serie ?? (fiche.voie === "technologique" ? "STI2D" : "générale");
  return `${niveau} ${section}`;
}

test("les 32 matières enseignables ont chacune une véritable leçon et ses exercices", () => {
  assert.equal(MATIERES_PROFESSEUR.length, 32);
  assert.equal(new Set(RESSOURCES_BANQUE.map((fiche) => fiche.id)).size, RESSOURCES_BANQUE.length);
  assert.equal(new Set(PARCOURS_BANQUE.map((chapitre) => chapitre.ressourceId)).size, PARCOURS_BANQUE.length);
  assert.equal(PARCOURS_BANQUE.length, RESSOURCES_BANQUE.length, "aucune fiche sans chapitre détaillé");
  assert.ok(RESSOURCES_BANQUE.length >= 75, "la banque doit conserver les contenus ajoutés");

  for (const matiere of MATIERES_PROFESSEUR) {
    const disponibles = RESSOURCES_BANQUE.filter((fiche) => cleMatiereBanque(fiche.matiere) === cleMatiereBanque(matiere));
    assert.ok(disponibles.length >= 1, `${matiere} ne doit pas montrer une banque vide`);
    assert.ok(disponibles.every((fiche) => parcoursPourRessource(fiche.id)), `${matiere} contient un résumé sans chapitre`);
  }
});

test("chaque chapitre a un vrai corps de cours et trois niveaux d'exercices corrigés", () => {
  const exercicesGlobaux = new Set<string>();
  let total = 0;
  for (const chapitre of PARCOURS_BANQUE) {
    assert.ok(fiches.has(chapitre.ressourceId), `${chapitre.ressourceId} n'a pas de fiche mère`);
    assert.ok(chapitre.objectifs.length >= 3, chapitre.ressourceId);
    assert.ok(chapitre.parties.length >= 2, chapitre.ressourceId);
    assert.ok(chapitre.vocabulaire.length >= 2, chapitre.ressourceId);
    assert.ok(chapitre.precisionSource.length >= 40, chapitre.ressourceId);

    const parties = new Set<string>();
    for (const partie of chapitre.parties) {
      assert.equal(parties.has(partie.id), false, `${chapitre.ressourceId}: partie dupliquée ${partie.id}`);
      parties.add(partie.id);
      assert.ok(partie.titre.length > 10, partie.id);
      assert.ok(partie.paragraphes.length >= 2 && partie.paragraphes.every((p) => p.length >= 95), chapitre.ressourceId);
    }
    assert.ok(chapitre.exercices.length >= 3, chapitre.ressourceId);
    for (const niveau of ["Découvrir", "Appliquer", "Approfondir"] as const) {
      assert.ok(chapitre.exercices.some((exo) => exo.niveau === niveau), `${chapitre.ressourceId}: manque ${niveau}`);
    }
    for (const exercice of chapitre.exercices) {
      assert.equal(exercicesGlobaux.has(exercice.id), false, `exercice dupliqué : ${exercice.id}`);
      exercicesGlobaux.add(exercice.id);
      assert.ok(parties.has(exercice.partieId), `${chapitre.ressourceId}: exercice non lié à une leçon`);
      assert.ok(exercice.enonce.length >= 25, exercice.id);
      assert.ok(exercice.indice.length >= 20, exercice.id);
      assert.ok(exercice.correction.length >= 45, exercice.id);
      if (exercice.type === "qcm") {
        assert.ok(exercice.choix && exercice.choix.length >= 3, exercice.id);
        assert.ok(exercice.bonneReponse !== undefined && exercice.choix[exercice.bonneReponse], exercice.id);
        assert.equal(new Set(exercice.choix).size, exercice.choix.length, exercice.id);
      }
      total++;
    }
  }
  assert.ok(total >= 225, `seulement ${total} exercices`);
});

test("chaque fiche est accessible dans son enseignement, sans ressources d'une autre discipline", () => {
  for (const fiche of RESSOURCES_BANQUE) {
    const classe = classeCorrespondante(fiche);
    const affectations = affectationsDeLaBanque([fiche.matiere], [
      { id: `cours-${fiche.id}`, matiere: fiche.matiere, classe, enseigne: true },
    ], []);
    assert.ok(affectations[0], fiche.id);
    const ressources = ressourcesPour(affectations[0]);
    assert.ok(ressources.some((ressource) => ressource.id === fiche.id), `${fiche.id} non visible en ${classe}`);
    assert.ok(ressources.every((ressource) => cleMatiereBanque(ressource.matiere) === cleMatiereBanque(fiche.matiere)), fiche.id);

    const autre = fiche.matiere === "Français" ? "Mathématiques" : "Français";
    const [classeAutre] = affectationsDeLaBanque([autre], [{ id: `autre-${fiche.id}`, matiere: autre, classe, enseigne: true }], []);
    assert.ok(classeAutre && !ressourcesPour(classeAutre).some((ressource) => ressource.id === fiche.id), fiche.id);
  }
});

test("les sources sont identifiées sans faire passer les contenus éditoriaux pour des extraits officiels", () => {
  for (const fiche of RESSOURCES_BANQUE) {
    assert.equal(new URL(fiche.source).hostname, "eduscol.education.gouv.fr", fiche.id);
    assert.ok(fiche.sourceTitre.startsWith("Éduscol"), fiche.id);
    assert.ok(fiche.resume.length >= 55 && fiche.points.length >= 3, fiche.id);
    assert.ok(fiche.question.trim() && fiche.reponse.trim(), fiche.id);
  }
});
