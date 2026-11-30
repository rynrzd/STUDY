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
]);

function motsNormalises(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/gu, " ").trim().replace(/\s+/gu, " ");
}

function mentionneUnReperePrecis(id: string, saisie: { titre: string; consigne: string; chapitre: string }): boolean {
  const parcours = parcoursPourRessource(id);
  if (!parcours) return false;
  const phrase = ` ${motsNormalises([saisie.chapitre, saisie.titre, saisie.consigne].join(" "))} `;
  return parcours.motsCles.some((motCle) => {
    const cle = motsNormalises(motCle);
    if (!cle || MOTS_CLES_TROP_LARGES.has(cle)) return false;
    // Les sigles et années sont précis ; les autres clés doivent contenir une
    // notion assez longue pour éviter les rapprochements opportunistes.
    const sigle = /^(?:pwm|mli|zip|1848|1905|1914|1918|1939|1945)$/u.test(cle);
    return (sigle || cle.length >= 7) && phrase.includes(` ${cle} `);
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

