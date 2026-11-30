import { nomNormalise } from "./projet-professeur.ts";
import type { ChapitreAvecSeances, SeanceListe } from "./v6/cours.ts";

export interface RubriqueProfesseur {
  readonly id: string;
  readonly titre: string;
  readonly lecons: readonly SeanceListe[];
}

/**
 * Les chapitres sont ceux du cours de la classe, déjà filtrés par les droits
 * de lecture serveur. Une ancienne leçon sans chapitre reste trouvable sous
 * son propre titre et ne se mélange pas aux autres thèmes.
 */
export function rubriquesProfesseur(
  chapitres: readonly ChapitreAvecSeances[],
  recherche = "",
): RubriqueProfesseur[] {
  const mots = recherche.trim().split(/\s+/u).map(nomNormalise).filter(Boolean);
  return chapitres.flatMap((chapitre) => {
    const rubriques = chapitre.id === null
      ? chapitre.seances.map((lecon) => ({ id: lecon.id, titre: lecon.titre, lecons: [lecon] }))
      : [{ id: chapitre.id, titre: chapitre.libelle, lecons: chapitre.seances }];
    return rubriques.filter((rubrique) => {
      const texte = nomNormalise([rubrique.titre, ...rubrique.lecons.flatMap((l) => [l.titre, l.objectif ?? ""])].join(" "));
      return mots.every((mot) => texte.includes(mot));
    });
  });
}
