import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const exercices = PARCOURS_BANQUE.flatMap(p => p.exercices);
const resultats = [];
function controle(id, donnees, calcul, attendu, motifCorrection) {
  const exercice = exercices.find(e => e.id === id);
  assert.ok(exercice, id);
  for (const donnee of donnees) assert.ok(exercice.enonce.includes(donnee), id + " : donnée absente " + donnee);
  const resultat = calcul();
  assert.deepEqual(resultat, attendu, id);
  assert.match(exercice.correction, motifCorrection, id + " : correction différente du recalcul");
  resultats.push({ id, donnees, resultat, attendu, reussi: true });
}
controle("svt-cellules-revision-svt-echelles", ["20 µm", "8 mm", "12 mm"], () => 20 * 12 / 8, 30, /30 µm/u);
controle("svt-cellules-revision-svt-surface", ["1 et 2 unités"], () => [1, 2].map(a => 6 * a ** 2 / a ** 3), [6, 3], /S\/V = 6[\s\S]*S\/V = 3/u);
controle("svt-biodiversite-revision-svt-capture", ["40 individus", "50 individus", "10 marqués"], () => 40 * 50 / 10, 200, /200 individus/u);
controle("svt-gen-1-adn-revision-svt-complement", ["5′-ATGC-3′"], () => {
  const complement = { A: "T", T: "A", G: "C", C: "G" };
  const aligne = [..."ATGC"].map(base => complement[base]).join("");
  return [aligne, [...aligne].reverse().join("")];
}, ["TACG", "GCAT"], /3′-TACG-5′[\s\S]*5′-GCAT-3′/u);
controle("svt-gen-t-climat-revision-svt-calibration", ["T = 2I + 5", "I = 3"], () => 2 * 3 + 5, 11, /11 °C/u);
controle("svt-gen-t-climat-revision-svt-datations", ["1 000 ± 80", "1 050 ± 60"], () => [[1000 - 80, 1000 + 80], [1050 - 60, 1050 + 60]], [[920, 1080], [990, 1110]], /920 ; 1 080[\s\S]*990 ; 1 110/u);
controle("svt-1-enzymes-revision-svt-vitesse", ["18 µmol", "3 minutes"], () => 18 / 3, 6, /6 µmol\/min/u);
controle("svt-2-photosynthese-revision-svt-bilan", ["8 unités", "consomme 3"], () => [8 - 3, 0 - 3], [5, -3], /5 unités\/min[\s\S]*−3/u);
controle("svt-t-meiose-revision-svt-fecondation", ["Aa × Aa"], () => {
  const comptes = { AA: 0, Aa: 0, aa: 0 };
  for (const pere of ["A", "a"]) for (const mere of ["A", "a"]) comptes[[pere, mere].sort().join("")] += 0.25;
  return comptes;
}, { AA: 0.25, Aa: 0.5, aa: 0.25 }, /AA : 1\/4, Aa : 1\/2, aa : 1\/4/u);
controle("svt-t-selection-revision-svt-frequence", ["6 AA", "4 Aa", "10 aa"], () => [(2 * 6 + 4) / (2 * (6 + 4 + 10)), (6 + 4) / (6 + 4 + 10)], [0.4, 0.5], /0,40[\s\S]*0,50/u);
controle("svt-t-selection-revision-svt-modele", ["p(A) = 0,7", "q(a) = 0,3"], () => [0.7 ** 2, 2 * 0.7 * 0.3, 0.3 ** 2].map(x => Number(x.toFixed(2))), [0.49, 0.42, 0.09], /0,49[\s\S]*0,42[\s\S]*0,09/u);
await writeFile(new URL("../../docs/recette-finale/preuves/calculs-svt.json", import.meta.url), JSON.stringify({
  date: new Date().toISOString(),
  portee: "11 recalculs sur les données du corpus ; ce contrôle n'est pas une validation disciplinaire de tous les raisonnements.",
  resultats,
}, null, 2) + "\n");
console.log(`${resultats.length} recalculs SVT réussis.`);
