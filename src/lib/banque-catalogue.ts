import { indexerRechercheBanque, scoreRechercheBanque, termesRechercheBanque, motsRechercheBanque as normaliser } from "./banque-recherche.ts";
import type { ParcoursBanque, ExerciceBanque } from "./banque-parcours.ts";

type Chapitre = Pick<ParcoursBanque, "motsCles" | "objectifs" | "parties" | "vocabulaire" | "exercices"> & {
  id: string; matiere: string; cleMatiere: string; titre: string; resume: string;
  niveau: string; voie: string; serie?: string | null;
};
type Filtres = { requete?: string; matiere?: string; niveau?: string; voie?: string; serie?: string; limite?: number; curseur?: number };

const compact=(s:string)=>normaliser(s).replaceAll(' ','');
const mots=(s:string)=>normaliser(s).split(' ').filter(Boolean);
const stop=new Set('qcm qcms questionnaire je tu me moi un une des du de d le la les l en sur pour avec et ou au aux a exercice exercices exo exos faire fais donne veux revise reviser revision niveau classe seconde premiere terminale lycee facile difficile moyen cours lecon chapitre chapitres'.split(' '));
const alias: Readonly<Record<string,string>>={math:'mathematiques',maths:'mathematiques',mathematique:'mathematiques',physique:'physiquechimie',chimie:'physiquechimie',pc:'physiquechimie',histoire:'histoiregeographie',geo:'histoiregeographie',geographie:'histoiregeographie',hg:'histoiregeographie',philo:'philosophie',info:'nsi',i2d:'sti2d',it:'sti2d','2i2d':'sti2d',svt:'svt',techno:'technologie',ee:'energiesetenvironnement',sin:'systemesdinformationetnumerique',itec:'innovationtechnologiqueetecoconception',ac:'architectureetconstruction',artsplastiques:'arts',ecogestion:'economiegestion',sciencesdelavieetdelaterre:'svt',numeriqueetsciencesinformatiques:'nsi',scienceseconomiquesetsociales:'ses'};
const indexChapitres = new WeakMap<Chapitre, ReturnType<typeof indexerRechercheBanque>>();
const indexQuestions = new WeakMap<ExerciceBanque, Set<string>>();
function indexChapitre(c: Chapitre) {
  if (!indexChapitres.has(c)) {
    const details = [...c.objectifs, ...c.vocabulaire.map(v => v.terme), ...c.exercices.map(e => e.enonce),
      ...c.parties.flatMap(p => [p.titre, ...p.paragraphes])];
    indexChapitres.set(c, indexerRechercheBanque(c.titre, c.resume, c.motsCles, details.join(' ')));
  }
  return indexChapitres.get(c)!;
}
export function ordonnerExercices(exercices: readonly ExerciceBanque[], requete: string, chapitre: Chapitre) {
  if (/\bqcms?\b/iu.test(requete)) exercices = exercices.filter(e => e.type === "qcm");
  // A chapter-wide request starts with its introductory exercise.
  const titre = indexChapitre(chapitre).titre.mots;
  const mots = termesRechercheBanque(requete).filter(mot => !titre.has(mot));
  if (!mots.length) return exercices;
  const pertinence = (e: ExerciceBanque) => {
    if (!indexQuestions.has(e)) indexQuestions.set(e, new Set(termesRechercheBanque(e.enonce)));
    return mots.filter(mot => indexQuestions.get(e)!.has(mot)).length;
  };
  return exercices.map(e => ({e, score: pertinence(e)})).sort((a,b) => b.score - a.score).map(x => x.e);
}
export function rechercherChapitres<T extends Chapitre>(chapitres: readonly T[],{requete='',matiere,niveau,voie,serie,limite=5,curseur=0}: Filtres={}){
  const q=normaliser(requete).replace(/\b(?:1ere|1re|1er)\b/g,'premiere').replace(/\b(?:2nde|2de)\b/g,'seconde').replace(/\btle\b/g,'terminale'), termes=mots(q);
  const cM=matiere?(chapitres.find(c=>compact(c.matiere)===compact(matiere))?.cleMatiere??(Object.hasOwn(alias,compact(matiere)) ? alias[compact(matiere)] : undefined)??compact(matiere)):null;
  const n=niveau?normaliser(niveau):termes.find(t=>['seconde','premiere','terminale'].includes(t))??null;
  const s=serie?compact(serie):termes.find(t=>['sti2d','stmg','stl','st2s','std2a','sthr','s2tmd','stav'].includes(t))??null;
  const v=voie?normaliser(voie):s?'technologique':termes.find(t=>['generale','technologique','professionnelle'].includes(t))??null;
  if(v==='professionnelle')return {resultats:[],total:0,prochain_curseur:null}; // The current editorial catalogue covers general and technological tracks only.
  const candidats=chapitres.filter(c=>(!cM||c.cleMatiere===cM)&&(!n||c.niveau===n||c.niveau==='tous')&&(!v||c.voie===v||c.voie==='toutes')&&(!s||!c.serie||compact(c.serie)===s));
  // Detect explicitly named disciplines in natural language, but do not infer permissions.
  const noms=new Set(chapitres.map(c=>c.cleMatiere));
  const implicites=new Set(termes.map(t=>alias[t]??t).filter(t=>noms.has(t)&&(!s||t!==s)));
  for(const c of chapitres) if(compact(c.matiere)!==s&&(' '+q+' ').includes(' '+normaliser(c.matiere)+' '))implicites.add(c.cleMatiere);
  if (s === 'sti2d' && implicites.has('technologie')) implicites.add('sti2d');
  if (q === 'sti2d') implicites.add('sti2d');
  const motDiscipline=new Set(chapitres.filter(c=>implicites.has(c.cleMatiere)).flatMap(c=>mots(c.matiere)));
  const sujets=termes.filter(t=>!stop.has(t)&&!implicites.has(alias[t]??t)&&!motDiscipline.has(t)&&!['sti2d','stmg','stl','st2s','std2a','sthr','s2tmd','stav','generale','technologique','professionnelle'].includes(t));
  const notions = termesRechercheBanque(sujets.join(' '));
  const scores = candidats.filter(c => !/\bqcms?\b/u.test(q) || c.exercices.some(e => e.type === "qcm")).filter(c => cM || !implicites.size || implicites.has(c.cleMatiere))
    .map(c => ({ c, score: notions.length ? scoreRechercheBanque(indexChapitre(c), notions)
      : cM || implicites.size || n || v || s || !q ? 0 : null }))
    .filter((x): x is {c: T; score: number} => x.score !== null)
    .sort((a,b) => b.score - a.score || a.c.id.localeCompare(b.c.id,'fr'));
  return {resultats:scores.slice(curseur,curseur+limite).map(x=>x.c),total:scores.length,prochain_curseur:curseur+limite<scores.length?curseur+limite:null};
}
