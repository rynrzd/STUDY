import { affectationsDeLaBanque, ressourcesPour, type RessourceInformation } from "./banque-informations.ts";
import { parcoursPourRessource } from "./banque-parcours.ts";
import { idParcoursAssocie } from "./banque-parcours.ts";
import { motsRechercheBanque } from "./banque-recherche.ts";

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
  const phrase = ` ${texte} `;
  return parcours.motsCles.some((motCle) => {
    const cle = motsRechercheBanque(motCle);
    if (!cle || MOTS_CLES_TROP_LARGES.has(cle)) return false;
    // Les sigles et années sont précis ; les autres clés doivent contenir une
    // notion assez longue pour éviter les rapprochements opportunistes.
    const sigle = /^(?:pwm|mli|zip|1848|1905|1914|1918|1939|1945)$/u.test(cle);
    const chinois = /\p{Script=Han}/u.test(cle) && [...cle].filter((c) => /\p{Script=Han}/u.test(c)).length >= 2;
    const grec = /\p{Script=Greek}/u.test(cle) && cle.length >= 4;
    if ((sigle || chinois || grec || cle.length >= 7)
      && (phrase.includes(` ${cle} `) || (chinois && texte.includes(cle)))) return true;
    // « les contrastes et les couleurs » doit retrouver « contraste couleur » :
    // autoriser deux repères précis d'une même expression, même dans un ordre
    // différent, mais jamais un seul mot banal pris au hasard.
    const singulierPrudent = (mot: string) => mot.length > 4 && mot.endsWith("s") && !mot.endsWith("ss") ? mot.slice(0, -1) : mot;
    const significatifs = cle.split(/\s+/u).map(singulierPrudent)
      .filter((mot) => mot.length >= 5 && !MOTS_CLES_TROP_LARGES.has(mot));
    const saisis = new Set(texte.split(/\s+/u).map(singulierPrudent));
    return significatifs.length >= 2 && significatifs.filter((mot) => saisis.has(mot)).length >= 2;
  });
}

/** Un titre et une consigne libres restent la vérité ; la banque n'est qu'un complément. */
export function trouverChapitreDeBanque(
  cours: CoursDeBanque,
  saisie: { titre: string; consigne: string; chapitre: string },
): string | null {
  const autorisees = chapitresDuCoursPourDevoir(cours).map((r) => r.id);
  const id = idParcoursAssocie(autorisees, saisie.titre, saisie.chapitre, [saisie.consigne]);
  return id && mentionneUnReperePrecis(id, saisie) ? id : null;
}

