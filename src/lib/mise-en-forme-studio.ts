export type CommandeFormatage = "titre" | "gras" | "italique" | "liste" | "etapes" | "citation" | "formule";

export interface TexteFormate {
  texte: string;
  selectionDebut: number;
  selectionFin: number;
}

/** Transforme la sélection sans toucher au texte situé en dehors des lignes ciblées. */
export function mettreEnForme(texte: string, debut: number, fin: number, commande: CommandeFormatage, limite = 5000): TexteFormate | null {
  const a = Math.max(0, Math.min(debut, texte.length));
  const b = Math.max(a, Math.min(fin, texte.length));

  if (commande === "gras" || commande === "italique" || commande === "formule") {
    const marque = commande === "gras" ? "**" : commande === "italique" ? "*" : "$";
    const contenu = texte.slice(a, b) || (commande === "formule" ? "x^2" : "texte");
    const insertion = `${marque}${contenu}${marque}`;
    const resultat = `${texte.slice(0, a)}${insertion}${texte.slice(b)}`;
    if (resultat.length > limite) return null;
    return { texte: resultat, selectionDebut: a + marque.length, selectionFin: a + marque.length + contenu.length };
  }

  const debutLigne = texte.slice(0, a).lastIndexOf("\n") + 1;
  const finProchaineLigne = texte.indexOf("\n", b);
  const finLigne = finProchaineLigne === -1 ? texte.length : finProchaineLigne;
  const lignes = texte.slice(debutLigne, finLigne).split("\n");
  const insertion = lignes.map((ligne, index) => {
    const prefixe = commande === "titre" ? "# "
      : commande === "liste" ? "- "
        : commande === "etapes" ? `${index + 1}. ` : "> ";
    return `${prefixe}${ligne}`;
  }).join("\n");
  const resultat = `${texte.slice(0, debutLigne)}${insertion}${texte.slice(finLigne)}`;
  if (resultat.length > limite) return null;
  const selectionDebut = debutLigne + (commande === "etapes" ? 3 : 2);
  return { texte: resultat, selectionDebut, selectionFin: a === b ? selectionDebut : debutLigne + insertion.length };
}
