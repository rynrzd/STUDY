/**
 * Accents typographiques simples autorisés dans les blocs de cours.
 * Le contenu reste du texte : aucune balise HTML saisie par l'utilisateur
 * n'est interprétée ou injectée dans la page.
 */
export type FragmentInline = {
  readonly type: "texte" | "gras" | "italique";
  readonly valeur: string;
};

export function decouperAccentuation(texte: string): FragmentInline[] {
  const fragments: FragmentInline[] = [];
  const motifs = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*/g;
  let position = 0;

  for (const correspondance of texte.matchAll(motifs)) {
    const debut = correspondance.index;
    if (debut > position) {
      fragments.push({ type: "texte", valeur: texte.slice(position, debut) });
    }
    fragments.push({
      type: correspondance[1] === undefined ? "italique" : "gras",
      valeur: correspondance[1] ?? correspondance[2]!,
    });
    position = debut + correspondance[0].length;
  }

  if (position < texte.length) fragments.push({ type: "texte", valeur: texte.slice(position) });
  return fragments;
}
