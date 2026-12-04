import test from "node:test";
import assert from "node:assert/strict";
import { MATIERES_PROFESSEUR } from "../../src/lib/matieres-professeur.ts";
import { RESSOURCES_BANQUE, cleMatiereBanque } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { chapitresDuCoursPourDevoir, chapitreValidePourDevoir } from "../../src/lib/banque-devoir.ts";
import { ENRICHISSEMENT_NIVEAUX } from "../../src/lib/banque-enrichissement-niveaux.ts";

test("aucune des 32 matières ne possède moins de cinq chapitres", () => {
  assert.ok(RESSOURCES_BANQUE.length >= 183);
  assert.ok(PARCOURS_BANQUE.flatMap((p) => p.exercices).length >= 596);
  assert.equal(ENRICHISSEMENT_NIVEAUX.length, 18);
  assert.equal(ENRICHISSEMENT_NIVEAUX.flatMap((x)=>x.parcours.exercices).length,54);
  for (const matiere of MATIERES_PROFESSEUR) {
    assert.ok(RESSOURCES_BANQUE.filter((f) => cleMatiereBanque(f.matiere) === cleMatiereBanque(matiere)).length >= 5, matiere);
  }
  for(const {fiche,parcours} of ENRICHISSEMENT_NIVEAUX){
    const classe=(fiche.niveau==="terminale"?"Terminale":"Première")+" "+(fiche.serie??"générale");
    const cours={id:fiche.id,matiere:fiche.matiere,classe};
    assert.ok(chapitresDuCoursPourDevoir(cours).some(f=>f.id===fiche.id),fiche.id);
    const disponible=parcoursPourRessource(fiche.id);
    assert.ok(disponible,fiche.id);
    // Le socle éditorial reste identique ; la banque lui ajoute ses activités #105.
    assert.deepEqual({...disponible,exercices:parcours.exercices},parcours,fiche.id);
    assert.deepEqual(disponible.exercices.slice(0,parcours.exercices.length),parcours.exercices,fiche.id);
    assert.equal(disponible.exercices.length,10,fiche.id);
    assert.deepEqual(parcours.exercices.map(e=>e.niveau),["Découvrir","Appliquer","Approfondir"],fiche.id);
    assert.equal(chapitreValidePourDevoir({...cours,matiere:"Mathématiques"},fiche.id),false);
  }
});
