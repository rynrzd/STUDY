import type { ExerciceBanque, ParcoursBanque, PartieLecon } from "./banque-parcours.ts";
import type { RessourceInformation } from "./banque-informations.ts";

/**
 * Saisie éditoriale : chaque paragraphe et chaque correction est écrit pour la
 * notion concernée. Seules les métadonnées répétées (aperçu, objectifs, ID)
 * sont dérivées pour empêcher un décalage entre la fiche et le vrai chapitre.
 * Aucune génération artificielle de questions ou de nombres d'exercices.
 */
export interface NouveauChapitre {
  readonly fiche: Omit<RessourceInformation, "points" | "question" | "reponse">;
  readonly motsCles: readonly string[];
  readonly objectifs: readonly [string, string, string, ...string[]];
  readonly parties: readonly [PartieLecon, PartieLecon, ...PartieLecon[]];
  readonly vocabulaire: ParcoursBanque["vocabulaire"];
  readonly exercices: readonly [ExerciceBanque, ExerciceBanque, ExerciceBanque, ...ExerciceBanque[]];
  readonly precisionSource: string;
}

export function chapitresEditoriaux(entrees: readonly NouveauChapitre[]): readonly {
  fiche: RessourceInformation;
  parcours: ParcoursBanque;
}[] {
  return entrees.map((entree) => ({
    fiche: {
      ...entree.fiche,
      points: entree.objectifs,
      question: entree.exercices[0].enonce,
      reponse: entree.exercices[0].correction,
    },
    parcours: {
      ressourceId: entree.fiche.id,
      motsCles: entree.motsCles,
      objectifs: entree.objectifs,
      parties: entree.parties,
      vocabulaire: entree.vocabulaire,
      exercices: entree.exercices,
      precisionSource: entree.precisionSource,
    },
  }));
}
