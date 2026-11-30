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

test("produit une question d'après un cours réellement publié, pas une leçon inventée", () => {
  const sources = [{ titre: "Le port de Rotterdam", origine: "Séance du professeur", texte: "Le port de Rotterdam se situe aux Pays-Bas, à proximité de la mer du Nord. Il relie l'hinterland européen aux échanges mondiaux par le rail, la route et les canaux." }];
  const resultats = proposerExercicesDepuisCours(sources, { limite: 6, matiere: "Histoire-géographie" });
  assert.ok(resultats.propositions.length > 0);
  assert.ok(resultats.propositions.every((p) => p.source.includes("Le port de Rotterdam")));
  assert.ok(resultats.propositions.every((p) => p.extrait.length > 0));
});
