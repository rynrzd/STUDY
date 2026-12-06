import test from "node:test";
import assert from "node:assert/strict";
import { ENRICHISSEMENT_PROGRAMMES } from "../../src/lib/banque-enrichissement-programmes.ts";
import { ENRICHISSEMENT_DISCIPLINES } from "../../src/lib/banque-enrichissement-disciplines.ts";
import { RESSOURCES_BANQUE, cleMatiereBanque } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { chapitreValidePourDevoir, chapitresDuCoursPourDevoir, trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";

test("32 chapitres et 128 activités supplémentaires, disponibles dans leur vraie matière", () => {
  const ajouts = [...ENRICHISSEMENT_DISCIPLINES, ...ENRICHISSEMENT_PROGRAMMES];
  assert.equal(ajouts.length, 32);
  assert.equal(new Set(ajouts.map(({fiche}) => cleMatiereBanque(fiche.matiere))).size, 32);
  assert.equal(ajouts.flatMap(({parcours}) => parcours.exercices).length, 128);
  assert.equal(new Set(ajouts.flatMap(({parcours}) => parcours.exercices.map(e => e.id))).size, 128);
  assert.equal(new Set(ajouts.flatMap(({parcours}) => parcours.exercices.map(e => e.enonce))).size, 128);
  assert.ok(RESSOURCES_BANQUE.length >= 165);
  assert.ok(PARCOURS_BANQUE.flatMap((p) => p.exercices).length >= 542);
  for (const {fiche, parcours} of ajouts) {
    const classe = (fiche.niveau === "terminale" ? "Terminale" : fiche.niveau === "seconde" ? "Seconde" : "Première") + " " + (fiche.serie ?? (fiche.voie === "technologique" ? "STI2D" : "générale"));
    const cours = {id: fiche.id, matiere: fiche.matiere, classe};
    assert.ok(chapitresDuCoursPourDevoir(cours).some(f => f.id === fiche.id), fiche.id);
    assert.ok(chapitreValidePourDevoir(cours, fiche.id), fiche.id);
    const disponible = parcoursPourRessource(fiche.id);
    assert.ok(disponible, fiche.id);
    // Le catalogue peut ajouter des activités au lot historique sans changer
    // sa leçon ni aucune de ses activités. Une identité d'objet empêcherait
    // cet enrichissement ; on vérifie les contenus réellement disponibles.
    assert.deepEqual({ ...disponible, exercices: parcours.exercices }, parcours, fiche.id);
    assert.deepEqual(disponible.exercices.slice(0, parcours.exercices.length), parcours.exercices, fiche.id);
    assert.equal(trouverChapitreDeBanque(cours,{titre:parcours.motsCles[0]!, chapitre:"", consigne:""}), fiche.id, fiche.id);
    const autreMatiere = fiche.matiere === "Mathématiques" ? "Histoire-géographie" : "Mathématiques";
    assert.equal(chapitreValidePourDevoir({...cours,matiere:autreMatiere},fiche.id),false);
  }
});
