import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {RESSOURCES_BANQUE} from "../../src/lib/banque-informations.ts";
import {PARCOURS_BANQUE} from "../../src/lib/banque-parcours.ts";
const h=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
test("#105 conserve intégralement les 327 fiches, leçons et 1347 exercices de la tête #102",()=>{
 const socle=JSON.parse(readFileSync(new URL("../fixtures/pedagogie-adaptative/socle-1d950ec.json",import.meta.url),"utf8"));
 assert.equal(Object.keys(socle.exercices).length,1347);
 for(const r of RESSOURCES_BANQUE)assert.equal(h(r),socle.fiches[r.id],r.id);
 for(const {exercices,...p} of PARCOURS_BANQUE){
  assert.equal(h(p),socle.lecons[p.ressourceId],p.ressourceId);
  for(const e of exercices)if(socle.exercices[e.id])assert.equal(h(e),socle.exercices[e.id],e.id);
 }
 const actuels=new Map(PARCOURS_BANQUE.flatMap(p=>p.exercices.map(e=>[e.id,e])));
 for(const id of Object.keys(socle.exercices))assert.ok(actuels.has(id),id);
});
test("dix chapitres SVT complets : trois difficultés, consignes distinctes, références de parties intactes",()=>{
 const ids=new Set(RESSOURCES_BANQUE.filter(r=>r.matiere==="SVT").map(r=>r.id));
 const chapitres=PARCOURS_BANQUE.filter(p=>ids.has(p.ressourceId));assert.equal(chapitres.length,10);
 const nouvelles=chapitres.flatMap(p=>p.exercices.filter(e=>e.id.includes("revision-svt")));assert.equal(nouvelles.length,69);
 for(const p of chapitres){
  assert.equal(p.exercices.length,10,p.ressourceId);
  assert.equal(new Set(p.exercices.map(e=>e.enonce)).size,10);
  assert.deepEqual(new Set(p.exercices.map(e=>e.niveau)),new Set(["Découvrir","Appliquer","Approfondir"]));
  for(const e of p.exercices.filter(e=>e.id.includes("revision-svt"))){
   assert.ok(p.parties.some(partie=>partie.id===e.partieId),e.id);
   assert.ok(e.correction.length>=100&&e.indice.length>=20,e.id);
  }
 }
});
test("recalculs indépendants des activités quantitatives SVT",()=>{
 const toutes=PARCOURS_BANQUE.flatMap(p=>p.exercices);
 const verifier=(id:string,valeur:string)=>assert.ok(toutes.find(e=>e.id===id)?.correction.includes(valeur),id);
 verifier("svt-cellules-revision-svt-echelle",`${5/2*20} µm`);
 verifier("svt-gen-1-adn-revision-svt-frequence",`${2/1000*100}`.replace(".",",")+" %");
 verifier("svt-1-enzymes-revision-svt-vitesse",`${12/3} µmol`);
 verifier("svt-2-photosynthese-revision-svt-net-brut",`${8-3} unités`);
 verifier("svt-t-meiose-revision-svt-assortiment",`${2**3} combinaisons`);
 verifier("svt-t-selection-revision-svt-frequence",`${(2*10+20)/(2*40)}`.replace(".",","));
});
