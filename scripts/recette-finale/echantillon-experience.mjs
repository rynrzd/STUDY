import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { MATIERES_PROFESSEUR, matiereDeclaree } from "../../src/lib/matieres-professeur.ts";

const groupes = new Map();
for (const ressource of RESSOURCES_BANQUE) {
  const parcours = PARCOURS_BANQUE.find((p) => p.ressourceId === ressource.id);
  if (!parcours) continue;
  if (!groupes.has(ressource.matiere)) groupes.set(ressource.matiere, []);
  groupes.get(ressource.matiere).push({ ressource, parcours });
}
const echecs = [];
const matieres = [...groupes].map(([matiere, chapitres]) => ({
  matiere,
  echantillon: ["Découvrir", "Appliquer", "Approfondir"].map((difficulte, i) => {
    const { ressource, parcours } = chapitres[i % chapitres.length];
    const exercice = parcours.exercices.find((e) => e.niveau === difficulte);
    assert.ok(exercice, `${matiere} : ${difficulte}`);
    const passage = parcours.parties.find((p) => p.id === exercice.partieId);
    if (!passage || !exercice.indice || !exercice.correction || (exercice.type === "qcm" &&
      (!exercice.choix || exercice.bonneReponse < 0 || exercice.bonneReponse >= exercice.choix.length))) echecs.push(exercice.id);
    return { ressourceId: ressource.id, titre: ressource.titre, niveauScolaire: ressource.niveau,
      voie: ressource.voie, passage: passage?.titre ?? null, ...exercice };
  }),
}));
assert.equal(MATIERES_PROFESSEUR.length, 32);
assert.ok(MATIERES_PROFESSEUR.every((m) => matieres.some((e) => matiereDeclaree(e.matiere, [m]))));
assert.deepEqual(echecs, []);
await writeFile("docs/recette-finale/preuves/final-experience/echantillon-33-libelles.json", JSON.stringify({
  methode: "Premier exercice de chaque difficulté dans les trois premiers chapitres par libellé, ordre du catalogue ; Arts et Arts plastiques sont un seul enseignement déclaré.",
  limite: "Relecture des énoncés et corrections, contrôle structurel des passages ; ne certifie pas tous les liens, programmes ou contenus.",
  erreursStructurelles: echecs, matieres,
}, null, 2) + "\n");
console.log(`${MATIERES_PROFESSEUR.length} matières déclarables, ${matieres.length} libellés, ${matieres.length * 3} activités ; aucune erreur structurelle.`);
