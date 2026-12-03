import test from "node:test";
import assert from "node:assert/strict";
import { DIX_STI2D } from "../../src/lib/banque-dix-sti2d.ts";
import { DIX_SI } from "../../src/lib/banque-dix-si.ts";
import { DIX_SNT } from "../../src/lib/banque-dix-snt.ts";
import { DIX_EN } from "../../src/lib/banque-dix-en.ts";
import { DIX_ES } from "../../src/lib/banque-dix-es.ts";
import { DIX_DE } from "../../src/lib/banque-dix-de.ts";
import { DIX_IT } from "../../src/lib/banque-dix-it.ts";
import { DIX_ZH } from "../../src/lib/banque-dix-zh.ts";
import { DIX_LA } from "../../src/lib/banque-dix-la.ts";
import { DIX_GR } from "../../src/lib/banque-dix-gr.ts";
import { DIX_AC } from "../../src/lib/banque-dix-ac.ts";
import { DIX_EE } from "../../src/lib/banque-dix-ee.ts";
import { DIX_ITEC } from "../../src/lib/banque-dix-itec.ts";
import { DIX_SIN } from "../../src/lib/banque-dix-sin.ts";
import { DIX_PC } from "../../src/lib/banque-dix-pc.ts";
import { DIX_SVT } from "../../src/lib/banque-dix-svt.ts";
import { DIX_NSI } from "../../src/lib/banque-dix-nsi.ts";
import { DIX_SES } from "../../src/lib/banque-dix-ses.ts";
import { DIX_SC } from "../../src/lib/banque-dix-sc.ts";
import { DIX_FR } from "../../src/lib/banque-dix-fr.ts";
import { DIX_PH } from "../../src/lib/banque-dix-ph.ts";
import { DIX_HLP } from "../../src/lib/banque-dix-hlp.ts";
import { DIX_LL } from "../../src/lib/banque-dix-ll.ts";
import { DIX_AR } from "../../src/lib/banque-dix-ar.ts";
import { DIX_HGGSP } from "../../src/lib/banque-dix-hggsp.ts";
import { DIX_ETLV } from "../../src/lib/banque-dix-etlv.ts";
import { DIX_EPS } from "../../src/lib/banque-dix-eps.ts";
import { DIX_TECH } from "../../src/lib/banque-dix-tech.ts";
import { DIX_MANAGEMENT } from "../../src/lib/banque-dix-management.ts";
import { DIX_ECO } from "../../src/lib/banque-dix-eco.ts";
import { RESSOURCES_BANQUE, cleMatiereBanque } from "../../src/lib/banque-informations.ts";
import { MATIERES_PROFESSEUR } from "../../src/lib/matieres-professeur.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { chapitreValidePourDevoir, chapitresDuCoursPourDevoir } from "../../src/lib/banque-devoir.ts";

const nouveaux = [...DIX_STI2D,...DIX_SI,...DIX_SNT,...DIX_EN,...DIX_ES,...DIX_DE,...DIX_IT,...DIX_ZH,...DIX_LA,...DIX_GR,...DIX_AC,...DIX_EE,...DIX_ITEC,...DIX_SIN,...DIX_PC,...DIX_SVT,...DIX_NSI,...DIX_SES,...DIX_SC,...DIX_FR,...DIX_PH,...DIX_HLP,...DIX_LL,...DIX_AR,...DIX_HGGSP,...DIX_ETLV,...DIX_EPS,...DIX_TECH,...DIX_MANAGEMENT,...DIX_ECO];
test("10 chapitres dans chacune des 32 matières, sans perte de l'existant", () => {
  assert.equal(MATIERES_PROFESSEUR.length,32);
  for (const matiere of MATIERES_PROFESSEUR) {
    const fiches=RESSOURCES_BANQUE.filter(f=>cleMatiereBanque(f.matiere)===cleMatiereBanque(matiere));
    assert.ok(fiches.length>=10,matiere);
  }
  assert.ok(RESSOURCES_BANQUE.length>=327);
  assert.ok(PARCOURS_BANQUE.flatMap(p=>p.exercices).length>=1028);
});
test("144 nouveaux cours et 432 activités distinctes, intégrés à la bonne discipline", () => {
  assert.equal(nouveaux.length,144);
  assert.equal(new Set(nouveaux.map(c=>c.fiche.id)).size,144);
  const exercices=nouveaux.flatMap(c=>c.parcours.exercices);
  assert.equal(exercices.length,432);
  assert.equal(new Set(exercices.map(e=>e.id)).size,432);
  assert.equal(new Set(exercices.map(e=>e.enonce)).size,432);
  for(const {fiche,parcours} of nouveaux){
    const classe=(fiche.niveau==="terminale"?"Terminale":fiche.niveau==="seconde"?"Seconde":"Première")+" "+(fiche.serie??(fiche.voie==="technologique"?"STI2D":"générale"));
    const cours={id:fiche.id,matiere:fiche.matiere,classe};
    assert.ok(chapitresDuCoursPourDevoir(cours).some(f=>f.id===fiche.id),fiche.id);
    const disponible = parcoursPourRessource(fiche.id);
    assert.ok(disponible, fiche.id);
    assert.deepEqual({ ...disponible, exercices: parcours.exercices }, parcours, fiche.id);
    assert.deepEqual(disponible.exercices.slice(0, parcours.exercices.length), parcours.exercices, fiche.id);
    assert.equal(chapitreValidePourDevoir({...cours,matiere:fiche.matiere==="Mathématiques"?"Français":"Mathématiques"},fiche.id),false);
    assert.ok(parcours.parties.length>=2,fiche.id);
    assert.deepEqual(parcours.exercices.map(e=>e.niveau),["Découvrir","Appliquer","Approfondir"],fiche.id);
  }
});
