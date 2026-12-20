import assert from "node:assert/strict";
import test from "node:test";
import { RESSOURCES_BANQUE, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";
import { contexteDeClasse } from "../../src/lib/contexte-classe.ts";

test("les onze chapitres de français proposent dix activités distinctes, liées au cours", () => {
  const fiches = RESSOURCES_BANQUE.filter(f => !f.id.startsWith("atelier-") && f.matiere === "Français");
  assert.equal(fiches.length,11);
  for(const fiche of fiches){
    const p=PARCOURS_BANQUE.find(c=>c.ressourceId===fiche.id);
    assert.ok(p,fiche.id);
    assert.ok(p.exercices.length>=10,fiche.id+" : "+p.exercices.length+"/10");
    assert.deepEqual(new Set(p.exercices.map(e=>e.niveau)),new Set(["Découvrir","Appliquer","Approfondir"]));
    assert.equal(new Set(p.exercices.map(e=>e.id)).size,p.exercices.length);
    assert.equal(new Set(p.exercices.map(e=>e.enonce.normalize("NFC").toLowerCase().trim())).size,p.exercices.length);
    const nouvelles=p.exercices.filter(e=>e.id.includes("-revision-fr-"));
    assert.ok(new Set(nouvelles.map(e=>e.rubrique)).size>=4,fiche.id);
    for(const e of nouvelles){
      assert.ok(p.parties.some(s=>s.id===e.partieId),e.id);
      assert.ok(e.indice.length>=20&&e.correction.length>=100,e.id);
      if(e.type==="qcm"){assert.ok(e.choix&&e.choix.length>=3);assert.ok(Number.isInteger(e.bonneReponse));assert.ok(e.bonneReponse!==undefined&&e.bonneReponse>=0&&e.bonneReponse<e.choix.length);}
    }
  }
});

test("la préparation spécifique de dissertation n'est pas attribuée à l'épreuve technologique",()=>{
  const fiche=RESSOURCES_BANQUE.find(f=>f.id==="fr-1-dissertation");
  assert.equal(fiche?.voie,"generale");
  const techno=ressourcesPour({cle:"recette-fr",matiere:"Français",classe:"Première STMG",coursId:null,origine:"declaration",...contexteDeClasse("Première STMG")});
  assert.ok(!techno.some(f=>f.id==="fr-1-dissertation"));
});
