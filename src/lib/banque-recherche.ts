/** Les caractères non latins font partie du contenu, même si les identifiants de matières sont latinisés. */
export function motsRechercheBanque(texte: string): string {
  return texte.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("fr")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

export function termeRechercheBanque(texte: string): string {
  return motsRechercheBanque(texte).replace(/\s/gu, "");
}
