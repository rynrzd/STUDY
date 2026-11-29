/**
 * Retour lisible même lorsqu'une page est ouverte directement (sans historique
 * navigateur). Il pointe toujours vers un véritable écran parent d'AvecStudy.
 */
export interface DestinationRetour {
  readonly href: string;
  readonly libelle: string;
}

export function destinationRetour(chemin: string): DestinationRetour | null {
  const p = chemin.split("/").filter(Boolean);
  const retour = (href: string, libelle: string) => ({ href, libelle });

  // Studio : revenir à la séance, puis à la bibliothèque de cours.
  if (p[0] === "studio" && p[1] && p[1] !== "exercices") {
    return p.length >= 3
      ? retour(`/studio/${p[1]}`, "la séance")
      : retour("/studio", "mes cours");
  }

  if (p[0] === "professeur") {
    if (p[1] === "studio" && p[2]) {
      return p.length >= 4
        ? retour(`/professeur/studio/${p[2]}`, "le document")
        : retour("/professeur/studio", "mes documents");
    }
    if (p[1] === "devoirs" && p[2]) return retour("/professeur/devoirs", "mes devoirs");
    if (p[1] === "evaluations" && p[2]) return p[3]
      ? retour(`/professeur/evaluations/${p[2]}`, "l'évaluation")
      : retour("/professeur/evaluations", "mes évaluations");
    if (p[1] === "archives" && p[2]) return p[3]
      ? retour(`/professeur/archives/${p[2]}`, "le cours archivé")
      : retour("/professeur/archives", "mes archives");
    if (p[1] === "classes" && p[2] === "importer") return retour("/professeur/classes", "mes classes");
    if (p[1] === "demarrage") return retour("/professeur", "mon accueil");
  }

  if (p[0] === "app") {
    if (p[1] === "seances" && p[2]) return retour("/app/cours", "mes cours");
    if (p[1] === "cours" && p[2]) return retour("/app/cours", "mes cours");
    if (p[1] === "devoirs" && p[2]) return p[3]
      ? retour(`/app/devoirs/${p[2]}`, "le devoir")
      : retour("/app/devoirs", "mes devoirs");
    if (p[1] === "evaluations" && p[2]) return retour("/app/evaluations", "mes évaluations");
    if (p[1] === "ateliers" && p[2]) return retour("/app/ateliers", "mes ateliers");
    if (p[1] === "classes" && p[2]) return p[3]
      ? retour(`/app/classes/${p[2]}`, "la classe")
      : retour("/app/classe", "ma classe");
    if (p[1] === "classe" && p[2]) return retour("/app/classe", "ma classe");
    if (["fiches", "cartes", "entrainements"].includes(p[1] ?? "") && p[2]) {
      return retour("/app/reviser", "mes révisions");
    }
    if (p[1] === "projets" && p[2]) return retour("/app/projets", "mes projets");
    if (p[1] === "messagerie" && p[2]) return retour("/app/messagerie", "la messagerie");
    if (p[1] === "demandes" && p[2]) return retour("/app/demandes", "les demandes");
    if (p[1] === "entraide" && p[2]) return retour("/app/entraide", "l'entraide");
    if (p[1] === "prof" && p[2] === "ateliers" && p[3]) return retour("/app/prof/ateliers", "mes ateliers");
  }

  if (p[0] === "admin") {
    if (p[1] === "import" && p[2] === "profs" && p[3]) return p[4]
      ? retour(`/admin/import/profs/${p[3]}`, "l'import")
      : retour("/admin/import", "les imports");
    if (p[1] === "import" && p[2]) return p[3]
      ? retour(`/admin/import/${p[2]}`, "l'import")
      : retour("/admin/import", "les imports");
    const parents: Record<string, DestinationRetour> = {
      classes: retour("/admin/classes", "les classes"),
      eleves: retour("/admin/utilisateurs", "les élèves"),
      professeurs: retour("/admin/professeurs", "les professeurs"),
      groupes: retour("/admin/groupes", "les groupes"),
      annees: retour("/admin/annees", "les années scolaires"),
    };
    const parent = p[1] ? parents[p[1]] : undefined;
    if (p[2] && parent) return parent;
  }

  return null;
}
