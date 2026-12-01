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
