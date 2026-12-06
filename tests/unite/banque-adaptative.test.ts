import { test } from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {RESSOURCES_BANQUE} from "../../src/lib/banque-informations.ts";
import {PARCOURS_BANQUE, type ExerciceBanque} from "../../src/lib/banque-parcours.ts";
const h=(x:unknown)=>createHash("sha256").update(JSON.stringify(x)).digest("hex");

function empreinteHistorique(exercice: ExerciceBanque): string {
  if (exercice.id === "maths-t-exponentielle-revision-signe-derivee-composee") {
    assert.equal(exercice.partieId, "partie-1");
    return h({ ...exercice, partieId: "partie-2" });
  }
  if (exercice.id === "svt-t-selection-revision-svt-replicats") {
    const nouveau = "la fréquence d'un allèle augmente dans certains petits lots témoins et diminue dans d'autres. Dans des lots soumis au même milieu contraignant, elle augmente régulièrement.";
    const ancien = "un allèle augmente dans des directions variables parmi plusieurs petits lots, mais augmente régulièrement sous un même milieu contraignant.";
    assert.ok(exercice.enonce.includes(nouveau));
    return h({ ...exercice, enonce: exercice.enonce.replace(nouveau, ancien) });
  }
  return h(exercice);
}

test("#105 conserve intégralement les 327 fiches, leçons et 1347 exercices de la tête #102",()=>{
 const socle=JSON.parse(readFileSync(new URL("../fixtures/pedagogie-adaptative/socle-1d950ec.json",import.meta.url),"utf8"));
 assert.equal(Object.keys(socle.exercices).length,1347);
 for(const id of Object.keys(socle.fiches)){
  const r=RESSOURCES_BANQUE.find(f=>f.id===id);assert.ok(r,id);
  // Erratum déjà livré par #102 : la dissertation est propre à la voie générale.
  if(r.id==="fr-1-dissertation"){assert.equal(r.voie,"generale");assert.equal(h({...r,voie:"toutes"}),socle.fiches[r.id],r.id);}
  else assert.equal(h(r),socle.fiches[r.id],r.id);
 }
 for(const id of Object.keys(socle.lecons)){
  const actuel=PARCOURS_BANQUE.find(p=>p.ressourceId===id);assert.ok(actuel,id);
  const {exercices,...p}=actuel;
  assert.equal(h(p),socle.lecons[p.ressourceId],p.ressourceId);
  for(const e of exercices)if(socle.exercices[e.id])assert.equal(empreinteHistorique(e),socle.exercices[e.id],e.id);
 }
 const actuels=new Map(PARCOURS_BANQUE.flatMap(p=>p.exercices.map(e=>[e.id,e])));
 for(const id of Object.keys(socle.exercices))assert.ok(actuels.has(id),id);
});
test("dix chapitres SVT complets : trois difficultés, consignes distinctes, références de parties intactes",()=>{
 const ids=new Set(RESSOURCES_BANQUE.filter(r=>r.matiere==="SVT").map(r=>r.id));
 const chapitres=PARCOURS_BANQUE.filter(p=>ids.has(p.ressourceId));assert.equal(chapitres.length,11);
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
 verifier("svt-cellules-revision-svt-echelles",`${12/8*20} µm`);
 verifier("svt-biodiversite-revision-svt-capture",`${40*50/10} individus`);
 verifier("svt-1-enzymes-revision-svt-vitesse",`${18/3} µmol`);
 verifier("svt-2-photosynthese-revision-svt-bilan",`${8-3} unités`);
 verifier("svt-t-meiose-revision-svt-fecondation",`AA : 1/${1/(0.5*0.5)}`);
 verifier("svt-t-selection-revision-svt-frequence",`${(2*6+4)/(2*(6+4+10))}`.replace(".",","));
});

test("#105 : les 327 chapitres atteignent dix activités propres, trois niveaux et aucun doublon ajouté",()=>{
 const socle=JSON.parse(readFileSync(new URL("../fixtures/pedagogie-adaptative/socle-1d950ec.json",import.meta.url),"utf8"));
 const signatures=new Map<string,string[]>();let ajouts=0;
 assert.equal(PARCOURS_BANQUE.length,359);
 for(const p of PARCOURS_BANQUE){
  assert.equal(p.exercices.length,10,p.ressourceId);
  assert.equal(new Set(p.exercices.map(e=>e.enonce)).size,10,p.ressourceId);
  assert.deepEqual(new Set(p.exercices.map(e=>e.niveau)),new Set(["Découvrir","Appliquer","Approfondir"]));
  for(const e of p.exercices){
   signatures.set(e.enonce,[...(signatures.get(e.enonce)??[]),e.id]);
   if(!socle.exercices[e.id])ajouts++;
   if(e.id.includes("-revision-105-")){
    assert.ok(e.enonce.length>=25&&e.indice.length>=20&&e.correction.length>=45,e.id);
    assert.ok(p.parties.some(s=>s.id===e.partieId),e.id);
    assert.equal(/^(Dans ce texte|Même modèle|Même réduction|Dans ce bilan|Calcule le rendement du système précédent)/u.test(e.enonce),false,e.id);
   }
  }
 }
 assert.equal(ajouts,1923 + 320);
 for(const [enonce,ids] of signatures)if(ids.some(id=>id.includes("-revision-105-")))assert.equal(ids.length,1,`${ids.join(", ")} : ${enonce}`);
});
test("recalculs indépendants : énergie, électronique, mécanique, statistiques et économie",()=>{
 const e=new Map(PARCOURS_BANQUE.flatMap(p=>p.exercices.map(e=>[e.id,e])));
 const cas:[string,number,string][]=[
  ["sti2d-pwm-revision-105-1",5/20*100," %"],
  ["sti2d-pwm-revision-105-2",1/0.002," Hz"],
  ["sti2d-rendement-revision-105-3",.8*.9*100," %"],
  ["sti2d-1-transmission-mecanique-revision-105-3",4*2," N·m"],
  ["sti2d-1-capteur-calibration-revision-105-3",(2.2-1)/.02," °C"],
  ["si-t-cinematique-rotation-revision-105-3",.1*20," m/s"],
  ["si-t-dynamique-newton-revision-105-3",(100-40)/20," m/s²"],
  ["ac-sti2d-t-isolation-revision-105-1",.12/.04," m²·K/W"],
  ["ac-sti2d-t-plan-echelle-revision-105-3",4*3," m²"],
  ["ac-t-eaux-pluviales-revision-105-2",.010*100*.8*1000," litres"],
  ["ee-sti2d-stockage-revision-105-3",120*.8/30," h"],
  ["ee-t-pac-revision-105-3",20/2.5," kWh"],
  ["ee-t-transport-revision-105-2",2*5**2," W"],
  ["sin-t-binaire-revision-105-7",10*16+5,""],
  ["sin-t-uart-revision-105-3",9600/10," octets/s"],
  ["sc-1-radioactivite-revision-105-2",100/2**3," %"],
  ["sc-t-evolution-populations-revision-105-2",2*.7*.3,""],
  ["eco-gestion-1-marge-revision-105-2",(60-40)/40*100," %"],
  ["eco-t-seuil-rentabilite-revision-105-3",(20-12)*120-800," €"],
  ["eps-badminton-placement-revision-105-4",9/12*100," %"],
 ];
 for(const[id,valeur,unite]of cas){
  const attendu=Number(valeur.toPrecision(10)).toString().replace(".",",")+unite;
  assert.ok(e.get(id)?.correction.replace(/(\d)[,.]0+(?=\s)/gu,"$1").includes(attendu),`${id} : ${attendu}`);
 }
});

test("l’intégration conserve les 327 fiches, leçons et 1689 activités de la tête finale #100",()=>{
 const socle=JSON.parse(readFileSync(new URL("../fixtures/pedagogie-adaptative/socle-c0147b6.json",import.meta.url),"utf8"));
 assert.equal(Object.keys(socle.exercices).length,1689);
 for(const [id,hash] of Object.entries(socle.fiches)) {const r=RESSOURCES_BANQUE.find(f=>f.id===id);assert.ok(r,id);assert.equal(h(r),hash,id);}
 const actuels=new Map(PARCOURS_BANQUE.flatMap(p=>p.exercices.map(e=>[e.id,e])));
 for(const [id,hash] of Object.entries(socle.lecons)){const parcours=PARCOURS_BANQUE.find(p=>p.ressourceId===id);assert.ok(parcours,id);const {exercices: _exercices,...p}=parcours;assert.equal(h(p),hash,id);}
 for(const [id,empreinte] of Object.entries(socle.exercices)){const exercice=actuels.get(id);assert.ok(exercice,id);assert.equal(empreinteHistorique(exercice),empreinte,id);}
});

test("les activités corrigées renvoient à la partie qui traite la notion demandée", () => {
  const passages = {
    "es-t-conectores-argumentacion-revision-105-4": "partie-3",
    "de-t-relative-saetze-revision-105-7": "partie-2",
    "si-t-asservissement-erreur-revision-105-2": "partie-2",
    "sti2d-t-reseau-fonctionnel-revision-105-4": "partie-3",
    "sc-1-age-terre-revision-105-4": "partie-2",
    "snt-2-droit-image-traces-revision-105-7": "partie-2",
    "hlp-t-limites-humain-revision-105-4": "partie-2",
    "ll-t-postcolonial-reading-revision-105-7": "partie-2",
    "la-t-participe-present-revision-105-7": "partie-2",
    "tech-maintenance-diagnostic-revision-105-7": "partie-2",
    "management-t-changement-revision-105-4": "partie-2",
    "itec-t-ergonomie-revision-105-4": "partie-2",
  };
  const exercices = new Map(PARCOURS_BANQUE.flatMap((p) => p.exercices.map((e) => [e.id, e])));
  for (const [id, partie] of Object.entries(passages)) {
    assert.equal(exercices.get(id)?.partieId, partie, id);
  }
});
