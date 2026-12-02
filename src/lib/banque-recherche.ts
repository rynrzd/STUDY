/** Les caractères non latins font partie du contenu, même si les identifiants de matières sont latinisés. */
export function motsRechercheBanque(texte: string): string {
  return texte.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("fr")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function termeRechercheBanque(texte: string): string {
  return motsRechercheBanque(texte).replace(/\s/gu, "");
}

/** Même rapprochement lexical pour la recherche et les devoirs, sans effacer les alphabets non latins. */
export function singulierPrudentBanque(mot: string): string {
  if (SIGLES_PEDAGOGIQUES.has(mot) || !/^[a-z]+$/u.test(mot)) return mot;
  return mot.length > 5 && mot.endsWith("eaux") ? mot.slice(0, -1)
    : mot.length > 4 && mot.endsWith("s") && !mot.endsWith("ss") ? mot.slice(0, -1) : mot;
}

export function formeComparableBanque(texte: string): string {
  return motsRechercheBanque(texte).split(/\s+/u).map(singulierPrudentBanque).join(" ");
}

export function contientRepereBanque(texte: string, repere: string): boolean {
  const a = formeComparableBanque(texte);
  const b = formeComparableBanque(repere);
  return Boolean(b && (` ${a} `.includes(` ${b} `) ||
    (/\p{Script=Han}/u.test(b) && a.includes(b))));
}

/** Sigles disciplinaires précis, jamais des fragments de mots. */
export const SIGLES_PEDAGOGIQUES = new Set(["pwm", "mli", "zip", "sql", "bfs", "dfs", "json", "https", "http", "tls", "swot", "acv", "adn", "arn", "1848", "1905", "1914", "1918", "1939", "1945"]);

const MOTS_DE_LIAISON = new Set([
  "le", "la", "les", "l", "un", "une", "des", "du", "de", "d", "au", "aux",
  "en", "et", "ou", "pour", "sur", "dans", "avec", "sans", "quel", "quelle",
  "quels", "quelles", "comment", "pourquoi", "est", "sont", "fonctionne",
]);

export function termesRechercheBanque(requete: string): string[] {
  return [...new Set(motsRechercheBanque(requete).split(/\s+/u)
    .filter((mot) => mot && !MOTS_DE_LIAISON.has(mot)).map(singulierPrudentBanque))];
}

interface ChampRecherche {
  readonly texte: string;
  readonly mots: ReadonlySet<string>;
}

export interface IndexRechercheBanque {
  readonly titre: ChampRecherche;
  readonly resume: ChampRecherche;
  readonly notions: ChampRecherche;
  readonly details: ChampRecherche;
  readonly ancre: string;
}

export function indexerRechercheBanque(titre: string, resume: string, notions: readonly string[], details: string): IndexRechercheBanque {
  const champ = (texte: string): ChampRecherche => ({
    texte: formeComparableBanque(texte), mots: new Set(termesRechercheBanque(texte)),
  });
  return { titre: champ(titre), resume: champ(resume), notions: champ(notions.join(" ")),
    details: champ(details), ancre: formeComparableBanque(notions[0] ?? "") };
}

/** Une seule insertion, suppression, substitution ou inversion, sans rapprocher les sigles. */
function uneFaute(a: string, b: string): boolean {
  if (a.length < 6 || b.length < 6 || Math.abs(a.length - b.length) > 1 ||
    !/^[a-z]+$/u.test(a) || !/^[a-z]+$/u.test(b) || SIGLES_PEDAGOGIQUES.has(a) || SIGLES_PEDAGOGIQUES.has(b)) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

function correspondance(champ: ChampRecherche, mot: string): number {
  if (champ.mots.has(mot)) return 1;
  if (/\p{Script=Han}/u.test(mot)) return champ.texte.includes(mot) ? 1 : 0;
  if (SIGLES_PEDAGOGIQUES.has(mot) || !/^[a-z]+$/u.test(mot)) return 0;
  // La saisie partielle commence au début d'un mot ; HTTP ne devient jamais HTTPS.
  for (const candidat of champ.mots) {
    if (!SIGLES_PEDAGOGIQUES.has(candidat) && mot.length >= 4 && candidat.startsWith(mot)) return 0.75;
    if (uneFaute(mot, candidat)) return 0.5;
  }
  return 0;
}

/** Tous les termes utiles doivent correspondre. Les notions et le titre priment sur les exemples. */
export function scoreRechercheBanque(index: IndexRechercheBanque, mots: readonly string[]): number | null {
  if (mots.length === 0 || mots.length > 32) return null;
  let score = 0;
  for (const mot of mots) {
    const titre = correspondance(index.titre, mot);
    const notion = correspondance(index.notions, mot);
    const resume = correspondance(index.resume, mot);
    const detail = correspondance(index.details, mot);
    if (!titre && !notion && !resume && !detail) return null;
    score += 10 * titre + 7 * notion + 3 * resume + detail;
  }
  const phrase = mots.join(" ");
  return score + (phrase === index.ancre ? 20 : 0) + (phrase === index.titre.texte ? 20 : 0);
}
