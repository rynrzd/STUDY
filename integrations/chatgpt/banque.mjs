import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const normaliser=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('fr').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const compact=s=>normaliser(s).replaceAll(' ','');
const mots=s=>normaliser(s).split(' ').filter(Boolean);
const stop=new Set('je tu me moi un une des du de d le la les l en sur pour avec et ou au aux a exercice exercices exo exos faire fais donne veux revise reviser revision niveau classe seconde premiere terminale lycee facile difficile moyen cours lecon chapitre chapitres'.split(' '));
const alias={math:'mathematiques',maths:'mathematiques',mathematique:'mathematiques',physique:'physiquechimie',chimie:'physiquechimie',pc:'physiquechimie',histoire:'histoiregeographie',geo:'histoiregeographie',geographie:'histoiregeographie',hg:'histoiregeographie',philo:'philosophie',info:'nsi'};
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
export function rechercherChapitres(chapitres,{requete='',matiere,niveau,voie,serie,limite=5,curseur=0}={}){
  const q=normaliser(requete), termes=mots(q);
  const cM=matiere?(chapitres.find(c=>compact(c.matiere)===compact(matiere))?.cleMatiere??alias[compact(matiere)]??compact(matiere)):null;
  const n=niveau?normaliser(niveau):termes.find(t=>['seconde','premiere','terminale'].includes(t))??null;
  const s=serie?compact(serie):termes.find(t=>['sti2d','stmg','stl','st2s','std2a','sthr','s2tmd','stav'].includes(t))??null;
  const v=voie?normaliser(voie):s?'technologique':termes.find(t=>['generale','technologique','professionnelle'].includes(t))??null;
  if(v==='professionnelle')return {resultats:[],total:0,prochain_curseur:null}; // The current editorial catalogue covers general and technological tracks only.
  const candidats=chapitres.filter(c=>(!cM||c.cleMatiere===cM)&&(!n||c.niveau===n||c.niveau==='tous')&&(!v||c.voie===v||c.voie==='toutes')&&(!s||!c.serie||compact(c.serie)===s));
  // Detect explicitly named disciplines in natural language, but do not infer permissions.
  const noms=new Set(chapitres.map(c=>c.cleMatiere));
  const implicites=new Set(termes.map(t=>alias[t]??t).filter(t=>noms.has(t)&&(!s||t!==s)));
  for(const c of chapitres) if(compact(c.matiere)!==s&&(' '+q+' ').includes(' '+normaliser(c.matiere)+' '))implicites.add(c.cleMatiere);
  const motDiscipline=new Set(chapitres.filter(c=>implicites.has(c.cleMatiere)).flatMap(c=>mots(c.matiere)));
  const sujets=termes.filter(t=>!stop.has(t)&&!implicites.has(alias[t]??t)&&!motDiscipline.has(t)&&!['sti2d','stmg','stl','st2s','std2a','sthr','s2tmd','stav','generale','technologique','professionnelle'].includes(t));
  const scores=candidats.filter(c=>cM||!implicites.size||implicites.has(c.cleMatiere)).map(c=>{
    const titre=normaliser(c.titre),cles=c.motsCles.map(normaliser),index=new Set(mots([titre,...cles].join(' ')));
    const score=sujets.reduce((a,t)=>a+(index.has(t)?(mots(titre).includes(t)?5:3):0),0);
    const exact=cles.reduce((a,k)=>a+(k.length>=3&&(' '+q+' ').includes(' '+k+' ')?8:0),0);
    return {c,score:score+exact};
  }).filter(x=>sujets.length?x.score>0:(cM||implicites.size||n||v||s)?true:!q).sort((a,b)=>b.score-a.score||a.c.id.localeCompare(b.c.id,'fr'));
  return {resultats:scores.slice(curseur,curseur+limite).map(x=>x.c),total:scores.length,prochain_curseur:curseur+limite<scores.length?curseur+limite:null};
}
