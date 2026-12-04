import test from "node:test";
import assert from "node:assert/strict";
import { MATIERES_PROFESSEUR } from "../../src/lib/matieres-professeur.ts";
import { RESSOURCES_BANQUE, cleMatiereBanque, affectationsDeLaBanque, banquesDesCoursSuivis, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { chapitreValidePourDevoir } from "../../src/lib/banque-devoir.ts";
import { ENRICHISSEMENT_DISCIPLINES } from "../../src/lib/banque-enrichissement-disciplines.ts";

test("la banque dépasse trois chapitres dans chacune des 32 matières", () => {
  assert.ok(RESSOURCES_BANQUE.length >= 151);
  assert.ok(PARCOURS_BANQUE.flatMap((p) => p.exercices).length >= 486);
  assert.equal(ENRICHISSEMENT_DISCIPLINES.length, 18);
  assert.equal(new Set(ENRICHISSEMENT_DISCIPLINES.map(({fiche}) => cleMatiereBanque(fiche.matiere))).size, 18);
  for (const matiere of MATIERES_PROFESSEUR) {
    assert.ok(RESSOURCES_BANQUE.filter((f) => cleMatiereBanque(f.matiere) === cleMatiereBanque(matiere)).length >= 4, matiere);
  }
});

test("les nouvelles leçons sont utilisables par les professeurs et leurs élèves", () => {
  const signatures = new Set<string>();
  for (const {fiche, parcours} of ENRICHISSEMENT_DISCIPLINES) {
    const niveau = fiche.niveau === "terminale" ? "Terminale" : fiche.niveau === "seconde" ? "Seconde" : "Première";
    const classe = niveau + " " + (fiche.serie ?? (fiche.voie === "technologique" ? "STI2D" : "générale"));
    const cours = {id: fiche.id, matiere: fiche.matiere, classe};
    const [prof] = affectationsDeLaBanque([fiche.matiere], [{...cours, enseigne:true}], []);
    const [eleve] = banquesDesCoursSuivis([{...cours, enseigne:false}]);
    assert.ok(prof && eleve);
    assert.ok(ressourcesPour(prof).some((f) => f.id === fiche.id), fiche.id);
    assert.ok(ressourcesPour(eleve).some((f) => f.id === fiche.id), fiche.id);
    assert.ok(chapitreValidePourDevoir(cours, fiche.id), fiche.id);
    assert.equal(chapitreValidePourDevoir({...cours, matiere:"Mathématiques"}, fiche.id), false);
    const disponible=parcoursPourRessource(fiche.id);
    assert.ok(disponible,fiche.id);
    // Le socle éditorial reste identique ; la banque lui ajoute ses activités #105.
    assert.deepEqual({...disponible,exercices:parcours.exercices},parcours,fiche.id);
    assert.deepEqual(disponible.exercices.slice(0,parcours.exercices.length),parcours.exercices,fiche.id);
    assert.equal(disponible.exercices.length,10,fiche.id);
    assert.equal(parcours.exercices.length, 4);
    assert.equal(parcours.parties.length, 2);
    for (const exercice of parcours.exercices) {
      assert.ok(parcours.parties.some((p) => p.id === exercice.partieId), exercice.id);
      assert.ok(!signatures.has(exercice.enonce), exercice.id);
      signatures.add(exercice.enonce);
    }
    assert.equal(new Set(parcours.exercices.map((e) => e.niveau)).size, 3);
  }
  assert.equal(signatures.size, 72);
});
