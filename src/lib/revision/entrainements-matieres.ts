import type { RevisionDevoir } from "./devoirs";
import type { Suggestion } from "../v6/revision";

/** Une sélection limitée par matière, depuis des exercices réellement publiés. */
const LIMITE_QUESTIONS = 12;

function melangerParTour(listes: readonly (readonly string[])[]): string[] {
  const melange: string[] = [];
  const longueur = Math.max(0, ...listes.map((l) => l.length));
  for (let tour = 0; tour < longueur; tour++) {
    for (const liste of listes) if (liste[tour]) melange.push(liste[tour]!);
  }
  return melange;
}

export function entrainementsParMatiere(
  matieres: readonly { id: string; libelle: string }[],
  suggestions: readonly Suggestion[],
  devoirs: readonly RevisionDevoir[],
) {
  return matieres.map((matiere) => {
    const liesAuxDevoirs = devoirs.filter((d) => d.espace_id === matiere.id && d.versions.length);
    const notions = suggestions.filter((s) => s.espaceId === matiere.id && s.versions.length);
    // Tour par tour entre les devoirs, puis les notions. Une matière ayant
    // beaucoup d'exercices sur une seule notion ne masque plus les autres.
    const priorites = melangerParTour(liesAuxDevoirs.map((d) => d.versions.slice(0, 2)));
    const premierTour = melangerParTour(notions.map((s) => s.versions.slice(0, 1)));
    const autres = melangerParTour([
      ...liesAuxDevoirs.map((d) => d.versions.slice(2)),
      ...notions.map((s) => s.versions.slice(1)),
    ]);
    const versions = [...new Set([...priorites, ...premierTour, ...autres])].slice(0, LIMITE_QUESTIONS);
    const aTravailler = [...new Set([
      ...liesAuxDevoirs.map((d) => d.notion),
      ...notions.map((s) => s.notion),
    ])].filter(Boolean).slice(0, 3);
    return {
      ...matiere,
      versions,
      notions: aTravailler,
      devoirs: liesAuxDevoirs.length,
    };
  });
}
