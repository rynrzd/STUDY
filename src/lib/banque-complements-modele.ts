import type {ExerciceBanque,ParcoursBanque} from "./banque-parcours.ts";
/** Saisie éditoriale uniquement : pas de création de questions à partir de mots-clés.
 * Chaque entrée contient ses sept consignes et corrigés propres. Les rubriques
 * servent aussi d'indice de méthode, sans divulguer la réponse particulière. */
export type QuestionComplement = readonly [question:string,correction:string,indice:string,type?:ExerciceBanque["type"],partie?:number];
export type ComplementChapitre = readonly [id:string,questions:readonly [QuestionComplement,QuestionComplement,QuestionComplement,QuestionComplement,QuestionComplement,QuestionComplement,QuestionComplement]];
export function completerChapitres(parcours:readonly ParcoursBanque[],lots:readonly ComplementChapitre[]):readonly ParcoursBanque[]{
  const parId=new Map(lots);
  if(parId.size!==lots.length)throw Error("Complément de chapitre en double");
  for(const [id]of lots)if(!parcours.some(p=>p.ressourceId===id))throw Error(`Chapitre absent : ${id}`);
  return parcours.map(p=>{
    const ajout=parId.get(p.ressourceId);if(!ajout)return p;
    // Le socle #102 a continué à être enrichi après le départ de #105.
    // Ses activités complètes restent prioritaires et inchangées.
    if(p.exercices.length>=10)return p;
    // Les quatre premières activités couvrent les bases et l'application ; les
    // dernières introduisent justification et limites, même s'il ne manque que cinq.
    const manque=10-p.exercices.length;
    const indices=manque===7?[0,1,2,3,4,5,6]:manque===6?[0,1,2,4,5,6]:manque===5?[0,2,4,5,6]:manque===4?[0,2,4,6]:[];
    if(!indices.length)throw Error(`Lacune inattendue : ${p.ressourceId}`);
    const exercices:ExerciceBanque[]=indices.map(i=>{
      const question=ajout[i];
      if(!question)throw Error(`Activité absente : ${p.ressourceId}`);
      const [enonce,correction,indice,type="redaction",partie=0]=question;
      if(!p.parties[partie])throw Error(`Partie absente : ${p.ressourceId}`);
      return {id:`${p.ressourceId}-revision-105-${i+1}`,partieId:p.parties[partie].id,rubrique:i<2?"Repères":i<4?"Mise en pratique":"Analyse et transfert",niveau:i<2?"Découvrir":i<4?"Appliquer":"Approfondir",type,enonce,indice,correction};
    });
    return {...p,exercices:[...p.exercices,...exercices]};
  });
}
