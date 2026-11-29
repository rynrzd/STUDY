import { nomNormalise } from "./projet-professeur.ts";

/** Catalogue fermé pour déclarer ses disciplines, indépendamment des classes. */
export const MATIERES_PROFESSEUR = [
  "Mathématiques", "Français", "Anglais", "Physique-chimie", "SVT",
  "Histoire-géographie", "Espagnol", "Allemand", "Philosophie", "SES",
  "NSI", "Sciences de l'ingénieur", "STI2D", "ETLV", "EPS",
  "Enseignement scientifique", "SNT", "HGGSP", "HLP", "LLCER",
  "Italien", "Chinois", "Latin", "Grec ancien", "Arts",
  "Technologie", "Économie-gestion", "Management",
  "Architecture et construction", "Énergies et environnement",
  "Innovation technologique et éco-conception", "Systèmes d'information et numérique",
] as const;

export const MAX_MATIERES_PROFESSEUR = 12;
const matieresParCle = new Map(MATIERES_PROFESSEUR.map((label) => [nomNormalise(label), label]));

/** Correspond aux alias historiques reconnus par study.cle_matiere en base. */
function cleMatiere(libelle: string): string {
  const cle = nomNormalise(libelle);
  if (["maths", "mathematique", "mathematiques"].includes(cle)) return "mathematiques";
  if (["si", "sciencesingenieur", "sciencesdelingenieur"].includes(cle)) return "sciencesdelingenieur";
  if (["artsplastiques", "arts"].includes(cle)) return "arts";
  return cle;
}

/** Validation serveur : aucune matière libre ne peut être ajoutée après l'inscription. */
export function validerMatieresProfesseur(saisie: readonly unknown[]): string[] | null {
  if (saisie.length < 1 || saisie.length > MAX_MATIERES_PROFESSEUR) return null;
  const valeurs: string[] = [];
  const vues = new Set<string>();
  for (const item of saisie) {
    if (typeof item !== "string") return null;
    const cle = nomNormalise(item.trim());
    const label = matieresParCle.get(cle);
    if (!label || vues.has(cle)) return null;
    vues.add(cle);
    valeurs.push(label);
  }
  return valeurs;
}

export function matiereDeclaree(matiere: string, declarations: readonly string[]): boolean {
  const cle = cleMatiere(matiere);
  return declarations.some((libelle) => cleMatiere(libelle) === cle);
}
