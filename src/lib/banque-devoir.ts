import { affectationsDeLaBanque, ressourcesPour, type RessourceInformation, type NiveauBanque } from "./banque-informations.ts";
import { parcoursPourRessource } from "./banque-parcours.ts";
import { idParcoursAssocie } from "./banque-parcours.ts";
import { contientRepereBanque, formeComparableBanque, motsRechercheBanque, SIGLES_PEDAGOGIQUES } from "./banque-recherche.ts";

export interface CoursDeBanque {
  readonly id: string;
  readonly matiere: string;
  readonly classe: string | null;
  /** Niveau commun lu côté serveur, prioritaire sur le nom historique. */
  readonly niveau?: NiveauBanque;
}

/** Chaque proposition provient d'un cours réellement attribué, jamais d'un paramètre URL. */
export function chapitresDuCoursPourDevoir(cours: CoursDeBanque): RessourceInformation[] {
  const [affectation] = affectationsDeLaBanque([], [{ ...cours, enseigne: true }], []);
  if (!affectation) return [];
  const contexte = cours.niveau && cours.niveau !== "inconnu" ? { ...affectation, niveau: cours.niveau } : affectation;
  return ressourcesPour(contexte).filter((ressource) => parcoursPourRessource(ressource.id) !== null);
}

export function chapitreValidePourDevoir(cours: CoursDeBanque, chapitreId: string | null): boolean {
  return chapitreId === null || chapitresDuCoursPourDevoir(cours).some((r) => r.id === chapitreId);
}

/**
 * Un mot très général ne suffit pas pour lier automatiquement un devoir à
 * une étude de cas éditoriale : « mondialisation » n'est pas nécessairement
 * « Rotterdam », et « colonisation » n'est pas toute la IIIe République.
 */
const MOTS_CLES_TROP_LARGES = new Set([
  "mondialisation", "industrialisation", "colonisation", "port", "flux", "moteur", "signal",
  "energie", "puissance", "pertes", "efficacite", "calcul", "statistiques", "front",
  "guerre", "droits", "republique", "empires", "territoires", "commerce", "offre",
  "demande", "concurrence", "variables", "variable", "programme", "condition", "boucle",
  "pour", "avec", "dans", "sans", "entre", "etude", "exercice", "cours", "lecon", "devoir",
  "premiere", "terminale", "seconde", "generale", "technologique", "matiere", "chapitre",
]);

function mentionneUnReperePrecis(id: string, saisie: { titre: string; consigne: string; chapitre: string }): boolean {
  const parcours = parcoursPourRessource(id);
  if (!parcours) return false;
  // Ne pas latiniser la saisie : les devoirs de chinois et de grec ancien
  // utilisent leurs propres caractères, parfois sans espaces en chinois.
  const texte = motsRechercheBanque([saisie.chapitre, saisie.titre, saisie.consigne].join(" "));
  const saisis = new Set(formeComparableBanque(texte).split(/\s+/u));
  const courts = new Set<string>();
  for (const motCle of parcours.motsCles) {
    const cle = motsRechercheBanque(motCle);
    if (!cle || MOTS_CLES_TROP_LARGES.has(cle)) continue;
    const chinois = [...cle].filter((c) => /\p{Script=Han}/u.test(c)).length >= 2;
    const grec = /\p{Script=Greek}/u.test(cle) && cle.length >= 4;
    if (contientRepereBanque(texte, cle)) {
      if (SIGLES_PEDAGOGIQUES.has(cle) || chinois || grec || cle.length >= 7) return true;
      if (cle.length >= 4 && !cle.includes(" ")) courts.add(formeComparableBanque(cle));
    }
    // Reformulations : au moins deux termes réellement distinctifs.
    const significatifs = [...new Set(formeComparableBanque(cle).split(/\s+/u))]
      .filter((mot) => mot.length >= 5 && !MOTS_CLES_TROP_LARGES.has(mot));
    if (significatifs.length >= 2 && significatifs.filter((mot) => saisis.has(mot)).length >= 2) return true;
  }
  return courts.size >= 2;
}

/** Un titre et une consigne libres restent la vérité ; la banque n'est qu'un complément. */
export function trouverChapitreDeBanque(
  cours: CoursDeBanque,
  saisie: { titre: string; consigne: string; chapitre: string },
): string | null {
  return trouverChapitreParmi(chapitresDuCoursPourDevoir(cours).map((r) => r.id), saisie);
}

/** Même seuil de précision pour les leçons et les devoirs. */
export function trouverChapitreParmi(
  autorisees: readonly string[],
  saisie: { titre: string; consigne: string; chapitre: string },
): string | null {
  const id = idParcoursAssocie(autorisees, saisie.titre, saisie.chapitre, [saisie.consigne]);
  return id && mentionneUnReperePrecis(id, saisie) ? id : null;
}

/** Un ancien choix peut devenir invalide après la correction du niveau de classe. */
export function chapitreDuDevoirActualise(
  cours: CoursDeBanque,
  chapitreEnregistre: string | null,
  saisie: { titre: string; consigne: string; chapitre: string },
): string | null {
  return chapitreEnregistre && chapitreValidePourDevoir(cours, chapitreEnregistre)
    ? chapitreEnregistre : trouverChapitreDeBanque(cours, saisie);
}

