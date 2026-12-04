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
controle("ses-marche-revision-ses-equations", ["100 − 2P", "20 + 2P"], () => {
  const prix = (100 - 20) / (2 + 2);
  return [prix, 100 - 2 * prix, 20 + 2 * prix];
}, [20, 60, 60], /P = 20[\s\S]*60/u);
controle("ses-marche-revision-ses-rationnement", ["prix maximal de 15"], () => [100 - 2 * 15, 20 + 2 * 15, (100 - 2 * 15) - (20 + 2 * 15)], [70, 50, 20], /Qd = 70[\s\S]*Qs = 50[\s\S]*20 unités/u);
controle("ses-financement-revision-ses-budget", ["24 000", "9 000"], () => 24000 - 9000, 15000, /15 000 €/u);
controle("ses-financement-revision-ses-cout", ["10 000", "4 %"], () => [10000 * 0.04, 10000 * 1.04], [400, 10400], /400 €[\s\S]*10 400 €/u);
controle("ses-financement-revision-ses-dilution", ["100 actions", "60", "50 actions"], () => 60 / (100 + 50), 0.4, /40 %/u);
controle("ses-1-elasticite-prix-revision-ses-calculbase", ["20 à 22", "200 à 180"], () => [(22 - 20) / 20, (180 - 200) / 200, ((180 - 200) / 200) / ((22 - 20) / 20)], [0.1, -0.1, -1], /−10 %[\s\S]*−1/u);
controle("ses-1-elasticite-prix-revision-ses-recette", ["10 à 11", "100 à 95"], () => [10 * 100, 11 * 95, (11 * 95 - 10 * 100) / (10 * 100)], [1000, 1045, 0.045], /1 000[\s\S]*1 045[\s\S]*4,5 %/u);
controle("ses-t-chomage-indicateurs-revision-ses-denominateur", ["50 chômeurs", "500 actifs", "1 000"], () => [50 / 500, 50 / 1000], [0.1, 0.05], /10 %[\s\S]*5 %/u);
controle("ses-t-croissance-productivite-revision-ses-valeurajoutee", ["bois 40", "meuble 100"], () => [40, 100 - 40, 40 + (100 - 40)], [40, 60, 100], /ajoute 40[\s\S]*60[\s\S]*100/u);
controle("ses-t-croissance-productivite-revision-ses-cumul", ["100", "10 %"], () => Number((100 * 1.1 * 0.9).toFixed(8)), 99, /= 99/u);
controle("ses-t-croissance-productivite-revision-ses-parhabitant", ["100 à 110", "50 à 55"], () => [100 / 50, 110 / 55], [2, 2], /100\/50 = 2[\s\S]*110\/55 = 2/u);
controle("ses-1-defaillances-revision-ses-coutsocial", ["coûte 8", "évalué à 3"], () => 8 + 3, 11, /8 \+ 3 = 11/u);
controle("ses-1-monnaie-revision-ses-prix", ["100 à 125", "reste à 100"], () => 100 / 125, 0.8, /0,8 panier/u);
controle("ses-t-commerce-international-revision-ses-frontiere", ["4 outils", "2 paniers", "24 outils et 8 paniers"], () => 24 / 4 + 8 / 2, 10, /6 heures[\s\S]*4 heures[\s\S]*10 heures/u);
controle("ses-t-commerce-international-revision-ses-transport", ["0,75 panier", "0,4 panier"], () => 0.75 + 0.4, 1.15, /1,15 panier/u);
controle("ses-t-mobilite-sociale-revision-ses-axes", ["12 individus", "40 individus", "60"], () => [12 / 40, 12 / 60], [0.3, 0.2], /30 %[\s\S]*20 %/u);
controle("ses-t-mobilite-sociale-revision-ses-chances", ["30 accès à X et 10 à Y", "20 accès à X et 40 à Y"], () => (30 / 10) / (20 / 40), 6, /= 6/u);
await writeFile(new URL("../../docs/recette-finale/preuves/calculs-ses.json", import.meta.url), JSON.stringify({
  date: new Date().toISOString(),
  portee: "17 recalculs sur les données du corpus ; ce contrôle ne certifie pas tous les raisonnements économiques et sociologiques.",
  resultats,
}, null, 2) + "\n");
console.log(`${resultats.length} recalculs SES réussis.`);
