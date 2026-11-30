import { motsRechercheBanque } from "./banque-recherche.ts";

/** Proposer un chapitre EXISTANT sans modifier le choix du professeur. */
export function proposerChapitreExistant<T extends { id: string; label: string }>(
  titreLecon: string,
  chapitres: readonly T[],
): T | null {
  const titre = ` ${motsRechercheBanque(titreLecon)} `;
  if (titre.trim().length < 8) return null;
  return chapitres.filter((chapitre) => {
    const nom = motsRechercheBanque(chapitre.label);
    if (!nom || nom.length < 8) return false;
    // Un seul mot court (« moteur », « cours ») produit trop de faux liens.
    if (!nom.includes(" ") && nom.length < 9) return false;
    return titre.includes(` ${nom} `);
  }).sort((a, b) => b.label.length - a.label.length)[0] ?? null;
}
