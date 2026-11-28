/** Repérage prudent des notions explicitement mentionnées dans un devoir. */

export interface NotionCible {
  readonly id: string;
  readonly label: string;
}

function mots(texte: string): string[] {
  return (texte.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLocaleLowerCase("fr").match(/[a-z0-9]+/gu) ?? [])
    .filter((m) => m.length >= 3 && !["des", "les", "une", "pour", "avec", "dans", "sur", "aux", "par", "que", "qui", "the", "and", "cours", "devoir"].includes(m))
    .map((m) => m.length > 4 && m.endsWith("s") ? m.slice(0, -1) : m);
}

export function notionsMentionneesDansDevoir(
  titre: string,
  consigne: string,
  notions: readonly NotionCible[],
): string[] {
  const texte = new Set(mots(`${titre} ${consigne}`.slice(0, 7000)));
  const candidates = notions.map((notion) => {
    const tokens = [...new Set(mots(notion.label))];
    // Une notion d'un seul mot très court est ambiguë. « Loi d'Ohm » reste
    // en revanche repérable si les deux mots apparaissent dans la consigne.
    if (tokens.length === 0 || (tokens.length === 1 && tokens[0]!.length < 4)) return null;
    const trouves = tokens.filter((t) => texte.has(t)).length;
    if (trouves !== tokens.length) return null;
    return { id: notion.id, longueur: tokens.length };
  }).filter((n): n is { id: string; longueur: number } => n !== null);
  return candidates.sort((a, b) => b.longueur - a.longueur).slice(0, 8).map((n) => n.id);
}
