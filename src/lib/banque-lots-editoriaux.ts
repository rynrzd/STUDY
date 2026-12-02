import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";
import type { RessourceInformation } from "./banque-informations.ts";
import type { ExerciceBanque } from "./banque-parcours.ts";

type Discipline = Pick<RessourceInformation, "matiere" | "voie" | "serie" | "type" | "source" | "sourceTitre">;
type Partie = readonly [titre: string, explication: string, exemple: string];
type Activite = readonly [enonce: string, indice: string, correction: string, type?: ExerciceBanque["type"]];
export type ChapitreRedige = readonly [
  id: string, niveau: "seconde" | "premiere" | "terminale" | "tous", titre: string,
  motsCles: readonly [string, ...string[]],
  objectifs: readonly [string, string, string],
  parties: readonly [Partie, Partie, ...Partie[]],
  vocabulaire: readonly [readonly [string,string], readonly [string,string], readonly [string,string]],
  exercices: readonly [Activite, Activite, Activite]
];

/** Les seules valeurs dérivées sont les métadonnées et les liens stables.
 * Le cours, les exemples, les indices et les corrigés sont rédigés séparément. */
export function lotEditorial(discipline: Discipline, textes: readonly ChapitreRedige[]) {
  const niveaux = ["Découvrir", "Appliquer", "Approfondir"] as const;
  const entrees: NouveauChapitre[] = textes.map(([id,niveau,titre,motsCles,objectifs,parties,vocabulaire,exercices]) => {
    const partie = ([titre,explication,exemple]: Partie, index: number) => ({
      id: "partie-" + (index + 1), titre, paragraphes: [explication, exemple],
    });
    const exercice = ([enonce,indice,correction,type = "redaction"]: Activite, index: 0|1|2): ExerciceBanque => ({
      id: id + "-" + (index + 1), partieId: "partie-" + Math.min(index + 1, parties.length), rubrique: niveaux[index],
      niveau: niveaux[index], type, enonce, indice, correction,
    });
    return {
      fiche: { ...discipline, id, niveau, titre, resume: parties[0][1] },
      motsCles, objectifs,
      parties: [partie(parties[0],0),partie(parties[1],1),...parties.slice(2).map((p,i)=>partie(p,i+2))],
      vocabulaire: vocabulaire.map(([terme,definition])=>({terme,definition})),
      exercices: [exercice(exercices[0],0),exercice(exercices[1],1),exercice(exercices[2],2)],
      precisionSource: "Cours et activités originaux AvecStudy. La référence institutionnelle indique le domaine du programme, sans validation officielle des corrigés.",
    };
  });
  return chapitresEditoriaux(entrees);
}
