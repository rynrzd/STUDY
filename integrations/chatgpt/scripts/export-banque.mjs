// Build-time only: imports editorial content, never a database or user session.
import { writeFileSync } from 'node:fs';
import { RESSOURCES_BANQUE, cleMatiereBanque } from '../../../src/lib/banque-informations.ts';
import { PARCOURS_BANQUE } from '../../../src/lib/banque-parcours.ts';
const parcours = new Map(PARCOURS_BANQUE.map(p=>[p.ressourceId,p]));
if (parcours.size!==PARCOURS_BANQUE.length) throw Error('Parcours dupliqués');
const chapitres = RESSOURCES_BANQUE.filter(r=>parcours.has(r.id)).map(r=>{
  const p=parcours.get(r.id);
  return {id:r.id,matiere:r.matiere,cleMatiere:cleMatiereBanque(r.matiere),niveau:r.niveau,voie:r.voie,serie:r.serie??null,titre:r.titre,resume:r.resume,points:r.points,source:r.source,sourceTitre:r.sourceTitre,motsCles:p.motsCles,objectifs:p.objectifs,parties:p.parties,vocabulaire:p.vocabulaire,precisionSource:p.precisionSource,exercices:p.exercices.map(e=>({id:e.id,partieId:e.partieId,rubrique:e.rubrique,niveau:e.niveau,type:e.type,enonce:e.enonce,choix:e.choix,bonneReponse:e.bonneReponse,indice:e.indice,correction:e.correction}))};
});
if(!chapitres.length || new Set(chapitres.map(c=>c.id)).size!==chapitres.length) throw Error('Catalogue vide ou chapitres dupliqués');
for(const c of chapitres){
  if(!c.exercices.length || new Set(c.exercices.map(e=>e.id)).size!==c.exercices.length) throw Error('Exercices invalides: '+c.id);
  for(const e of c.exercices){
    if(!e.enonce || !e.indice || !e.correction) throw Error('Exercice incomplet: '+e.id);
    if(e.type==='qcm' && (!Number.isInteger(e.bonneReponse)||!e.choix?.[e.bonneReponse])) throw Error('QCM invalide: '+e.id);
  }
}
writeFileSync(new URL('../banque.generated.json',import.meta.url),JSON.stringify({version:1,chapitres}));
process.stdout.write(JSON.stringify({chapitres:chapitres.length,exercices:chapitres.reduce((n,c)=>n+c.exercices.length,0),matieres:new Set(chapitres.map(c=>c.cleMatiere)).size})+'\n');
