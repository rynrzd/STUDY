export { ordonnerExercices, rechercherChapitres } from './recherche.generated.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
export const lireBanque=()=> {
  if(process.env.AVECSTUDY_DEMO==='1') return [];
  const d=JSON.parse(readFileSync(new URL('./banque.generated.json',import.meta.url),'utf8'));
  if(d.version!==1||!Array.isArray(d.chapitres)||!d.chapitres.length)throw Error('Banque éditoriale manquante ou invalide');
  return d.chapitres;
};
export const idExercice=(c,e)=>'banque:'+c.id+':'+e.id;
export const empreinteBanque=chapitres=>createHash('sha256').update(JSON.stringify(chapitres)).digest('hex');
export const fiche=c=>({id:c.id,titre:c.titre,matiere:c.matiere,niveau:c.niveau,voie:c.voie,serie:c.serie,resume:c.resume,source:c.source,sourceTitre:c.sourceTitre,provenance:'editorial_avecstudy'});
export const enonce=(c,e)=>({matiere:c.matiere,niveau:c.niveau,voie:c.voie,serie:c.serie,source:c.source,provenance:'editorial_avecstudy',id:idExercice(c,e),chapitre_id:c.id,exercice_id_site:e.id,titre:c.titre,question:e.enonce,format:e.type==='qcm'?'choix':e.type==='calcul'?'calcul':'redaction',choix:e.choix,difficulte:e.niveau});
export const cours=c=>({...fiche(c),points:c.points,objectifs:c.objectifs,parties:c.parties,vocabulaire:c.vocabulaire,precisionSource:c.precisionSource});
