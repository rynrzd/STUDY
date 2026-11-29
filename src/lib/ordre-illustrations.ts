import type { BlocCours } from "./document-cours.ts";

/**
 * Replace les figures près de leur position de lecture sur la page d'origine.
 * Le PDF peut avoir deux colonnes ou un ordre de peinture différent de celui
 * du texte : ce repérage reste approximatif et l'éditeur permet de le corriger.
 */
export function repartirIllustrations(
  blocs: readonly BlocCours[],
  figures: readonly BlocCours[],
  positionsFigures: readonly number[],
  positionsTexte: readonly number[],
): BlocCours[] {
  if (!blocs.length || !positionsTexte.length || positionsFigures.length !== figures.length) {
    return [...blocs, ...figures];
  }
  const textes = [...positionsTexte].filter(Number.isFinite).sort((a, b) => a - b);
  if (!textes.length) return [...blocs, ...figures];

  const ajouts = new Map<number, { bloc: BlocCours; position: number; index: number }[]>();
  figures.forEach((bloc, index) => {
    const position = positionsFigures[index]!;
    if (!Number.isFinite(position)) return;
    const avant = textes.filter((y) => y < position).length;
    const insertion = Math.min(blocs.length, Math.round(avant / textes.length * blocs.length));
    const groupe = ajouts.get(insertion) ?? [];
    groupe.push({ bloc, position, index });
    ajouts.set(insertion, groupe);
  });

  const resultat: BlocCours[] = [];
  for (let index = 0; index <= blocs.length; index++) {
    for (const figure of (ajouts.get(index) ?? []).sort((a, b) => a.position - b.position || a.index - b.index)) {
      resultat.push(figure.bloc);
    }
    if (index < blocs.length) resultat.push(blocs[index]!);
  }
  // Un PDF inhabituel peut ne pas fournir de coordonnées exploitables.
  figures.forEach((figure, index) => {
    if (!Number.isFinite(positionsFigures[index]!)) resultat.push(figure);
  });
  return resultat;
}
