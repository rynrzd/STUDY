import {test} from "node:test";
import assert from "node:assert/strict";
import{readFileSync}from"node:fs";
import{createHash}from"node:crypto";
import{RESSOURCES_BANQUE,affectationsDeLaBanque,ressourcesPour,cleMatiereBanque}from"../../src/lib/banque-informations.ts";

test("corpus figé de 200 requêtes : pertinence, refus et cloisonnement",()=>{
 const dossier=new URL("../fixtures/pedagogie-adaptative/",import.meta.url);
 const bruts=["recherche","refus"].map(n=>readFileSync(new URL(`${n}.tsv`,dossier),"utf8"));
 assert.equal(createHash("sha256").update(bruts[0]!).digest("hex"),"312066963a072c1c458cf15e32559973b17bb63cd2b6e2e8c72a02c5de7c189b");
 const positifs=bruts[0]!.trim().split("\n").flatMap(l=>{const[id,classe,...queries]=l.split("|");const f=RESSOURCES_BANQUE.find(r=>r.id===id);assert.ok(f,id);return queries.map(q=>({matiere:f.matiere,classe:classe!,q,id}))});
 const negatifs=bruts[1]!.trim().split("\n").map(l=>{const[matiere,classe,q]=l.split("|");return{matiere:matiere!,classe:classe!,q:q!,id:null}});
 assert.equal(positifs.length,160);assert.equal(negatifs.length,40);
 let top1=0,top3=0;
 for(const c of [...positifs,...negatifs]) {
  const [banque]=affectationsDeLaBanque([c.matiere],[],[{matiere:c.matiere,classe:c.classe}]);assert.ok(banque);
  const trouves=ressourcesPour(banque,c.q);
  assert.ok(trouves.every(r=>cleMatiereBanque(r.matiere)===cleMatiereBanque(c.matiere)),c.q);
  if(c.id===null)assert.equal(trouves.length,0,c.q);
  else{if(trouves[0]?.id===c.id)top1++;if(trouves.slice(0,3).some(r=>r.id===c.id))top3++;}
 }
 assert.ok(top1/160>=.9,`top1 ${top1}/160`);assert.ok(top3/160>=.95,`top3 ${top3}/160`);
});
