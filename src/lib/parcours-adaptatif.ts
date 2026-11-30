/**
 * Rapproche un devoir libre et les séances PUBLIÉES de son cours.
 * Les appels à la base et la vérification d'appartenance au cours sont faits
 * par la page serveur : aucune recherche transversale entre les classes.
 */
export interface RepereDevoir {
  readonly cours?: string | null;
  readonly seance?: string | null;
  readonly chapitreId?: string | null;
  readonly chapitreNom?: string | null;
  readonly titre: string;
  readonly consigne: string;
}

export interface SeanceCandidate {
  readonly id: string;
  readonly teaching_space_id?: string | null;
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
  "evaluation", "controle", "interrogation", "reviser", "revision", "corrige", "fiche", "fiches",
  "calcul", "calculer", "application", "applications", "pratique", "methodes", "methode",
  "eleve", "eleves", "classe", "classes", "matiere", "matieres", "document", "documents",
  // Une discipline seule n'identifie aucun chapitre : « devoir d'histoire »
  // ne doit pas ouvrir une leçon historique choisie au hasard.
  "histoire", "geographie", "mathematique", "mathematiques", "maths", "francais",
  "anglais", "physique", "chimie", "science", "sciences", "technologie", "svt", "sti2d",
  "informatique", "philosophie", "espagnol", "allemand", "latin", "economie", "droit",
  "copie", "copies", "choix", "date", "dates", "pages", "manuel", "livre", "texte", "textes",
]);

function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase().replace(/[^a-z0-9]+/gu, " ")
    .replace(/\bmodulation\s+de\s+largeur\s+d\s+impulsion\b/gu, "modulationlargeurimpulsion")
    .replace(/\btrigo\b/gu, "trigonometrie")
    .replace(/\b(?:pwm|mli)\b/gu, "modulationlargeurimpulsion")
    .replace(/\bohm\b/gu, "loidohm").trim();
}

function mots(texte: string): Set<string> {
  return new Set(normaliser(texte).split(/\s+/gu).map((mot) => {
    // Variations très simples, sans radicalisation agressive qui confondrait
    // « sinus » et « sinusoïde » ou des noms de lieux.
    return mot.length >= 7 && mot.endsWith("s") && !/(?:us|is|ss|as)$/u.test(mot)
      ? mot.slice(0, -1) : mot;
  }).filter((mot) => mot.length >= 4 && !MOTS_IGNORES.has(mot)));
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
  return recouvrement >= 2 && recouvrement / attendus.size >= 0.4 ? 30 + recouvrement * 5 : 0;
}

/**
 * Une consigne longue peut tout de même annoncer un sujet précis :
 * « Rédige un paragraphe sur Rotterdam puis justifie ta réponse ».
 * On rapproche uniquement ce fragment introduit explicitement par le prof,
 * jamais un mot isolé quelconque de toute une consigne.
 */
function sujetsAnnoncesDansLaConsigne(consigne: string): string[] {
  const sujets: string[] = [];
  const sansAccents = consigne.normalize("NFD").replace(/[\u0300-\u036f]/gu, "");
  const annonce = /\b(?:portant\s+sur|concernant|traitant\s+de|au\s+sujet\s+de|a\s+propos\s+de|notion\s+de|sur)\s+([^.;!?\n]{3,140})/giu;
  for (const [, suite] of sansAccents.matchAll(annonce)) {
    const extrait = suite!.split(/\b(?:puis|ensuite|afin\s+de|en\s+utilisant|et\s+(?:explique|calcule|redige|montre|justifie|compare))\b/iu)[0] ?? "";
    const tokens = [...mots(extrait)].slice(0, 4);
    if (tokens.length > 0) sujets.push(tokens.join(" "));
    if (sujets.length === 4) break;
  }
  return sujets;
}

/** « Première » et « Seconde » ne deviennent pas la même guerre parce que
 *  deux mots génériques (« guerre mondiale ») correspondent. */
function qualifierOrdinal(texte: string): string | null {
  const motsTexte = new Set(normaliser(texte).split(/\s+/gu));
  const groupes = [
    ["premier", "premiere", "1er", "1ere", "1re"],
    ["second", "seconde", "deuxieme", "2e", "2eme", "2nde"],
    ["troisieme", "3e", "3eme", "iiie"],
    ["quatrieme", "4e", "4eme", "ive"],
  ];
  const numeros = groupes.flatMap((variantes, index) => variantes.some((m) => motsTexte.has(m)) ? [String(index)] : []);
  return numeros.length === 1 ? numeros[0]! : null;
}

/** Maximum trois séances, toujours issues de la liste déjà filtrée par cours et par publication. */
export function choisirSeancesPourDevoir(
  devoir: RepereDevoir,
  candidates: readonly SeanceCandidate[],
  limite = 3,
): SeanceCandidate[] {
  const cible = devoir.chapitreNom?.trim() ?? "";
  const sujetsAnnonces = sujetsAnnoncesDansLaConsigne(devoir.consigne);
  const qualificateur = qualifierOrdinal(cible || devoir.titre) ?? qualifierOrdinal(sujetsAnnonces[0] ?? "");
  return candidates.filter((seance) => !devoir.cours || !seance.teaching_space_id || seance.teaching_space_id === devoir.cours)
    .map((seance, ordre) => {
      let score = 0;
      const ordinalSeance = qualifierOrdinal(seance.title);
      if (devoir.seance && seance.id === devoir.seance) score = 200;
      else if (devoir.chapitreId && seance.chapter_id === devoir.chapitreId) score = 150;
      else if (qualificateur && ordinalSeance && ordinalSeance !== qualificateur) score = 0;
      else {
        const description = [seance.title, seance.objective ?? ""].join(" ");
        // Une longue consigne contient beaucoup de verbes et de détails qui
        // diluent le titre précis « Trigonométrie » ou « Rotterdam » si l'on
        // compare tout d'un seul bloc. Chaque indice est rapproché séparément.
        score = Math.max(
          pertinence(cible, description) + (cible ? 25 : 0),
          pertinence(devoir.titre, description),
          pertinence(devoir.consigne, description),
          ...sujetsAnnonces.map((sujet) => pertinence(sujet, description) + 10),
        );
      }
      return { seance, score, ordre };
    }).filter(({ score }) => score >= 40)
    .sort((a, b) => b.score - a.score || a.ordre - b.ordre)
    .slice(0, Math.max(0, limite))
    .map(({ seance }) => seance);
}
