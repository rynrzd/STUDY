import { affectationsDeLaBanque, ressourcesPour, type RessourceInformation } from "./banque-informations.ts";
import { parcoursPourRessource } from "./banque-parcours.ts";
import { idParcoursAssocie } from "./banque-parcours.ts";

export interface CoursDeBanque {
  readonly id: string;
  readonly matiere: string;
  readonly classe: string | null;
}

/** Chaque proposition provient d'un cours réellement attribué, jamais d'un paramètre URL. */
export function chapitresDuCoursPourDevoir(cours: CoursDeBanque): RessourceInformation[] {
  const [affectation] = affectationsDeLaBanque([], [{ ...cours, enseigne: true }], []);
  if (!affectation) return [];
  return ressourcesPour(affectation).filter((ressource) => parcoursPourRessource(ressource.id) !== null);
}

export function chapitreValidePourDevoir(cours: CoursDeBanque, chapitreId: string | null): boolean {
  return chapitreId === null || chapitresDuCoursPourDevoir(cours).some((r) => r.id === chapitreId);
}

/** Un titre et une consigne libres restent la vérité ; la banque n'est qu'un complément. */
export function trouverChapitreDeBanque(
  cours: CoursDeBanque,
  saisie: { titre: string; consigne: string; chapitre: string },
): string | null {
  const autorisees = chapitresDuCoursPourDevoir(cours).map((r) => r.id);
  return idParcoursAssocie(autorisees, saisie.titre, saisie.chapitre, [saisie.consigne]);
}

/** Un devoir d'entraînement relié à un chapitre, modifiable avant publication. */
export function propositionDevoirBanque(ressource: RessourceInformation): { titre: string; consigne: string } {
  const parcours = parcoursPourRessource(ressource.id);
  if (!parcours) throw new Error("Chapitre non développé");
  const total = parcours.exercices.length;
  return {
    titre: `${ressource.titre} — entraînement`,
    consigne: `Lis la leçon « ${ressource.titre} » dans la banque d'informations de ta matière. Ensuite, réalise les ${total} exercices associés, en commençant par ceux de découverte. Utilise les indices si nécessaire, puis lis les corrections pour comprendre tes erreurs. Reviens à la partie de leçon indiquée si une notion reste difficile.`,
  };
}
