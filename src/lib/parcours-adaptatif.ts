/**
 * Rapproche un devoir libre et les séances PUBLIÉES de son cours.
 * Les appels à la base et la vérification d'appartenance au cours sont faits
 * par la page serveur : aucune recherche transversale entre les classes.
 */
export interface RepereDevoir {
  readonly seance?: string | null;
  readonly chapitreId?: string | null;
  readonly chapitreNom?: string | null;
  readonly titre: string;
  readonly consigne: string;
}

export interface SeanceCandidate {
  readonly id: string;
  readonly title: string;
  readonly objective: string | null;
  readonly chapter_id: string | null;
}

const MOTS_IGNORES = new Set([
  "avec", "dans", "pour", "comme", "cette", "ceux", "celles", "devoir", "travail", "faire", "cours",
  "chapitre", "seance", "lecon", "exercice", "exercices", "question", "questions", "sujet", "partie",
  "votre", "notre", "leur", "leurs", "vous", "nous", "elles", "ainsi", "apres", "avant", "tout",
  "toute", "tous", "plus", "moins", "entre", "sans", "chez", "quel", "quelle", "quels", "quelles",
  "explique", "expliquer", "complete", "completer", "repondre", "reponds", "etude", "etudier",
]);

function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase().replace(/[^a-z0-9]+/gu, " ")
    .replace(/\btrigo\b/gu, "trigonometrie").trim();
}

function mots(texte: string): Set<string> {
  return new Set(normaliser(texte).split(/\s+/gu).filter((m) => m.length >= 4 && !MOTS_IGNORES.has(m)));
}

/** Pas de rapprochement à partir de « chapitre 2 » seul, sans notion. */
function pertinence(texte: string, candidat: string): number {
  const attendus = mots(texte);
  if (attendus.size === 0) return 0;
  const presents = mots(candidat);
  const recouvrement = [...attendus].filter((mot) => presents.has(mot)).length;
  if (recouvrement === 0) return 0;
  // Un nom propre seul (Rotterdam, Pythagore…) est suffisamment discriminant.
  if (attendus.size === 1) return recouvrement === 1 ? 45 : 0;
  return recouvrement >= 2 && recouvrement / attendus.size >= 0.4 ? 25 + recouvrement * 5 : 0;
}

/** Maximum trois séances, toujours issues de la liste déjà filtrée par cours et par publication. */
export function choisirSeancesPourDevoir(
  devoir: RepereDevoir,
  candidates: readonly SeanceCandidate[],
  limite = 3,
): SeanceCandidate[] {
  const cible = devoir.chapitreNom?.trim() ?? "";
  return candidates.map((seance, ordre) => {
    let score = 0;
    if (devoir.seance && seance.id === devoir.seance) score = 200;
    else if (devoir.chapitreId && seance.chapter_id === devoir.chapitreId) score = 150;
    else {
      const description = [seance.title, seance.objective ?? ""].join(" ");
      // Une longue consigne contient beaucoup de verbes et de détails qui
      // diluent le titre précis « Trigonométrie » ou « Rotterdam » si l'on
      // compare tout d'un seul bloc. Chaque indice est rapproché séparément.
      score = Math.max(
        pertinence(cible, description) + (cible ? 25 : 0),
        pertinence(devoir.titre, description),
        pertinence(devoir.consigne, description),
      );
    }
    return { seance, score, ordre };
  }).filter(({ score }) => score >= 40)
    .sort((a, b) => b.score - a.score || a.ordre - b.ordre)
    .slice(0, Math.max(0, limite))
    .map(({ seance }) => seance);
}
