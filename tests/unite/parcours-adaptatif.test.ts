import assert from "node:assert/strict";
import test from "node:test";
import { choisirSeancesPourDevoir } from "../../src/lib/parcours-adaptatif.ts";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";

const seances = [
  { id: "histoire-1", title: "Le port de Rotterdam et ses flux", objective: "Comprendre le port", chapter_id: "chapitre-a" },
  { id: "histoire-2", title: "Révolution française", objective: "Les changements en 1789", chapter_id: "chapitre-b" },
  { id: "histoire-3", title: "Hinterland de Rotterdam", objective: null, chapter_id: "chapitre-a" },
];

test("retrouve un chapitre libre même si le professeur a choisi un titre de devoir inédit", () => {
  const trouvees = choisirSeancesPourDevoir({ titre: "Questions du vendredi", consigne: "Décris les échanges.", chapitreNom: "Rotterdam" }, seances);
  assert.deepEqual(trouvees.map((s) => s.id), ["histoire-1", "histoire-3"]);
});

test("priorité à la séance explicitement associée, puis au chapitre exact", () => {
  const trouvees = choisirSeancesPourDevoir({ titre: "Évaluation", consigne: "", chapitreId: "chapitre-a", seance: "histoire-2" }, seances);
  assert.deepEqual(trouvees.map((s) => s.id), ["histoire-2", "histoire-1", "histoire-3"]);
});

test("refuse les faux rapprochements et les chapitres génériques", () => {
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Devoir", consigne: "", chapitreNom: "Chapitre 2" }, seances), []);
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Mathématiques", consigne: "", chapitreNom: "Pythagore" }, seances), []);
});

test("un devoir de trigo retrouve sa leçon même avec une consigne très longue", () => {
  const cours = [
    { id: "sinus", title: "Trigonométrie et sinus", objective: "Calculer un côté dans un triangle rectangle", chapter_id: "maths" },
    { id: "fonction", title: "Fonctions affines", objective: "Calculer des images", chapter_id: "autre" },
  ];
  const consigne = "Dans ta copie, tu dois expliquer toutes les étapes de ton raisonnement, justifier soigneusement chaque réponse, rédiger des phrases complètes, dessiner une figure, préciser les unités et relire ton travail avant de déposer le fichier.";
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Exercices de trigo", consigne }, cours).map((s) => s.id), ["sinus"]);
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Travail à rendre", consigne, chapitreNom: "Trigonométrie" }, cours).map((s) => s.id), ["sinus"]);
});

test("un devoir libre et sans sujet reconnaissable n'emprunte pas une leçon au hasard", () => {
  const cours = [{ id: "sinus", title: "Trigonométrie et sinus", objective: null, chapter_id: "maths" }];
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Travail du lundi", consigne: "Faire les questions et rendre la feuille." }, cours), []);
});

test("produit une question d'après un cours réellement publié, pas une leçon inventée", () => {
  const sources = [{ titre: "Le port de Rotterdam", origine: "Séance du professeur", texte: "Le port de Rotterdam se situe aux Pays-Bas, à proximité de la mer du Nord. Il relie l'hinterland européen aux échanges mondiaux par le rail, la route et les canaux." }];
  const resultats = proposerExercicesDepuisCours(sources, { limite: 6, matiere: "Histoire-géographie" });
  assert.ok(resultats.propositions.length > 0);
  assert.ok(resultats.propositions.every((p) => p.source.includes("Le port de Rotterdam")));
  assert.ok(resultats.propositions.every((p) => p.extrait.length > 0));
});
