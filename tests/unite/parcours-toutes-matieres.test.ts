import assert from "node:assert/strict";
import test from "node:test";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";
import { lireExercice } from "../../src/lib/revision/validation-exercice.ts";

/**
 * Matrice de non-régression : les droits par matière sont vérifiés en SQL,
 * mais l'entraînement ne doit pas non plus disposer d'une liste blanche de
 * disciplines. Chaque cas est une saisie possible du professeur.
 */
const MATIERES = [
  "Mathématiques", "Français", "Anglais", "Histoire-géographie", "Physique-chimie", "SVT",
  "STI2D", "Innovation technologique", "Ingénierie et développement durable", "ETLV",
  "NSI", "SES", "Philosophie", "Espagnol", "Allemand", "EPS", "Arts plastiques",
  "Éducation musicale", "Droit et économie", "Enseignement scientifique",
] as const;

const CAS = [
  { nom: "cours narratif", texte: "Le port de Rotterdam rassemble plusieurs terminaux spécialisés reliés à de grandes voies maritimes et à un réseau ferroviaire européen.", attendu: "questions" },
  { nom: "définitions", texte: "Mondialisation : multiplication des échanges de marchandises entre des espaces éloignés.\nLittoralisation : concentration des activités humaines près des côtes et des ports.\nMétropolisation : concentration des fonctions de commandement dans les grandes villes.", attendu: "qcm" },
  { nom: "méthode", texte: "Pour analyser un document historique, il faut identifier sa nature, son auteur et sa date. On confronte ensuite les informations de la source au contexte étudié dans le cours.", attendu: "questions" },
  { nom: "texte court non exploitable", texte: "Voir les pages du manuel.", attendu: "vide" },
  { nom: "document vide", texte: "", attendu: "vide" },
  { nom: "calcul de Pythagore", texte: "Dans un triangle rectangle, le théorème de Pythagore permet de calculer la longueur du côté manquant grâce aux carrés des longueurs connues.", attendu: "numerique" },
  { nom: "noms propres", texte: "À Bordeaux, les échanges commerciaux et les activités de transport transforment progressivement les quartiers portuaires et les itinéraires de circulation.", attendu: "questions" },
  { nom: "accents et ponctuation", texte: "L'électricité fournie par les panneaux solaires dépend de l'ensoleillement et des caractéristiques de l'installation. L'énergie produite varie pendant l'année.", attendu: "questions" },
  { nom: "code affiché dans le cours", texte: "Le document contient la balise <script> et une explication textuelle sur les caractères de contrôle dans les documents numériques. Le professeur présente les exemples sans les exécuter.", attendu: "questions" },
] as const;

for (const matiere of MATIERES) {
  for (const cas of CAS) {
    test(`${matiere} — ${cas.nom} : propositions sourcées et réponses vérifiables`, () => {
      const source = [{ titre: `${matiere} · support de classe`, origine: "Leçon publiée", texte: cas.texte }];
      const premier = proposerExercicesDepuisCours(source, { matiere, limite: 24 });
      const second = proposerExercicesDepuisCours(source, { matiere, limite: 24 });
      assert.deepEqual(premier, second, "Deux affichages du même cours doivent produire les mêmes questions");
      assert.ok(premier.propositions.length <= 24);

      if (cas.attendu === "vide") {
        assert.equal(premier.capacite, 0);
        assert.deepEqual(premier.propositions, []);
        return;
      }

      assert.ok(premier.capacite > 0);
      if (cas.attendu === "qcm") assert.ok(premier.propositions.some((p) => p.kind === "qcm"));
      if (cas.attendu === "numerique") assert.ok(premier.propositions.some((p) => p.kind === "numerique"));
      if (cas.attendu === "questions") assert.ok(premier.propositions.some((p) => p.kind === "texte"));

      for (const exercice of premier.propositions) {
        assert.ok(exercice.source.includes(matiere));
        assert.ok(exercice.extrait.length > 0);
        if (exercice.kind === "qcm") {
          const index = Number(exercice.bonne) - 1;
          assert.ok(index >= 0 && index < exercice.choix.length);
          assert.ok(exercice.explication.includes(exercice.choix[index]!) || exercice.explication.includes("définition"));
        }
        if (exercice.kind === "texte") assert.equal(exercice.bonne, "", "Une rédaction ne doit pas être notée automatiquement");
        const formulaire = new FormData();
        formulaire.set("kind", exercice.kind);
        formulaire.set("enonce", exercice.enonce);
        formulaire.set("bonne", exercice.bonne);
        formulaire.set("tolerance", exercice.tolerance);
        formulaire.set("explication", exercice.explication);
        formulaire.set("indice", exercice.indice);
        for (const choix of exercice.choix) formulaire.append("choix", choix);
        assert.equal(lireExercice(formulaire).valide, true, `Exercice invalide : ${exercice.enonce}`);
      }
    });
  }
}
