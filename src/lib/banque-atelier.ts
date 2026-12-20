import type { RessourceInformation } from "./banque-informations.ts";
import type { ExerciceBanque, ParcoursBanque } from "./banque-parcours.ts";

type Situation = readonly [notion: string, definition: string, probleme: string, indice: string, solution: string, format?: "calcul" | "redaction"];
type FicheAtelier = Omit<RessourceInformation, "points" | "question" | "reponse">;

/** Chaque notion associe un exercice de reconnaissance à un cas d'application rédigé. */
export function atelier(fiche: FicheAtelier, situations: readonly [Situation, Situation, Situation, Situation, Situation]) {
  const vocabulaire = situations.map(([terme, definition]) => ({ terme, definition }));
  const notions = vocabulaire.map(entree => entree.terme);
  const parties = [
    { id: "reperes", titre: "Distinguer les notions", paragraphes: [
      fiche.resume, ...[situations.slice(0, 2), situations.slice(2)].map(groupe =>
        groupe.map(([notion, definition]) => `${notion} — ${definition}`).join(" ")),
    ] },
    { id: "applications", titre: "Résoudre les situations", paragraphes: situations.map(
      ([, , probleme, , solution]) => `${probleme} ${solution}`),
    },
  ];
  const exercices = situations.flatMap(([notion, definition, probleme, indice, solution, format = "redaction"], i): ExerciceBanque[] => {
    const choix = [notion, notions[(i + 1) % notions.length]!, notions[(i + 3) % notions.length]!];
    const position = (i + 1) % choix.length;
    [choix[0], choix[position]] = [choix[position]!, choix[0]!];
    return [
      { id: `${fiche.id}-repere-${i + 1}`, partieId: "reperes", rubrique: "Vocabulaire", niveau: "Découvrir", type: "qcm",
        enonce: `Quelle notion correspond à cette définition ? « ${definition} »`, choix, bonneReponse: position,
        indice, correction: `${notion} — ${definition}` },
      { id: `${fiche.id}-cas-${i + 1}`, partieId: "applications", rubrique: "Étude de cas", niveau: i < 3 ? "Appliquer" : "Approfondir",
        type: format, enonce: probleme, indice, correction: solution },
    ];
  });
  const points = situations.slice(0, 3).map(([notion, definition]) => `${notion} — ${definition}`);
  const parcours: ParcoursBanque = {
    ressourceId: fiche.id, objectifs: points, parties, vocabulaire, exercices,
    motsCles: [fiche.titre, ...notions],
    precisionSource: "Situations et corrections originales AvecStudy. La référence Éduscol situe le domaine pédagogique de cet atelier.",
  };
  return { fiche: { ...fiche, points, question: situations[0][2], reponse: situations[0][4] }, parcours };
}
