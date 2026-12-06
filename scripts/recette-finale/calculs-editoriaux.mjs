import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const exercices = new Map(PARCOURS_BANQUE.flatMap((p) => p.exercices.map((e) => [e.id, e])));
const fr = (valeur, decimales = 0) => valeur.toFixed(decimales).replace(".", ",");
// Calculs indépendants du texte des corrections. Les données d'entrée sont
// aussi contrôlées dans l'énoncé : changer le problème invalide cette preuve.
// Ce petit échantillon ne certifie pas tous les corrigés du catalogue.
const cas = [
  ["maths-proportion-revision-retrouver-total", ["42", "35 %"], 42 / 0.35, 0, "réponses"],
  ["maths-trigonometrie-revision-angle-inverse", ["3 cm", "5 cm"], Math.asin(3 / 5) * 180 / Math.PI, 1, "°"],
  ["maths-trigonometrie-revision-pente-route", ["12 m", "100 m"], Math.atan(12 / 100) * 180 / Math.PI, 1, "°"],
  ["maths-trigonometrie-revision-echelle-modele", ["5 m", "3 m"], Math.acos(3 / 5) * 180 / Math.PI, 1, "°"],
  ["maths-statistiques-revision-moyenne-effectifs", ["8", "2 élèves", "12", "3 élèves", "16", "5 élèves"], (8 * 2 + 12 * 3 + 16 * 5) / 10, 1, ""],
  ["maths-tech-1-suites-arithmetiques-revision-sommer-versements", ["10 minutes", "2 minutes", "sept jours"], Array.from({ length: 7 }, (_, i) => 10 + 2 * i).reduce((a, b) => a + b), 0, "minutes"],
  ["maths-1-probas-conditionnelles-revision-tri-defauts", ["80 %", "20 %", "1 %", "5 %"], (0.2 * 0.05) / (0.8 * 0.01 + 0.2 * 0.05) * 100, 1, "%"],
  ["maths-t-exponentielle-revision-seuil-logarithme", ["80exp(0,2t)", "160"], Math.log(160 / 80) / 0.2, 3, "h"],
  ["maths-t-exponentielle-revision-modele-decay", ["120exp(−0,3t)"], Math.exp(-0.3), 4, ""],
  ["maths-t-exponentielle-revision-modele-decay", ["120exp(−0,3t)"], (1 - Math.exp(-0.3)) * 100, 2, "%"],
  ["pc-ohm-revision-courant-inconnu", ["470 Ω", "12,0 V"], 12 / 470 * 1000, 1, "mA"],
  ["pc-puissance-revision-regimes-successifs", ["1 000 W", "15 minutes", "200 W", "45 minutes"], (1000 * 15 + 200 * 45) / 60, 0, "W"],
  ["pc-periode-frequence-revision-periode-oscillogramme", ["4 divisions", "0,5 ms"], 1 / (4 * 0.5 / 1000), 0, "Hz"],
  ["pc-chimie-quantite-revision-melange-concentrations", ["100 mL", "0,20 mol/L", "300 mL", "0,10 mol/L"], (0.100 * 0.20 + 0.300 * 0.10) / 0.400, 3, "mol/L"],
  ["pc-tech-1-tension-sinusoidale-revision-offset-continu", ["3 + 4 sin"], Math.sqrt(3 ** 2 + 4 ** 2 / 2), 2, "V"],
  ["pc-t-dosage-titrage-revision-coefficient-stoechiometrique", ["2A + 3B", "0,0060 mol", "25,0 mL"], (2 / 3 * 0.006) / 0.025, 3, "mol/L"],
  ["pc-1-ondes-revision-echo-aller-retour", ["0,60 s", "340 m/s"], 340 * 0.60 / 2, 0, "m"],
  ["pc-1-optique-revision-conjugaison-trente", ["+10 cm", "−30 cm"], 1 / (1 / 10 + 1 / -30), 0, "cm"],
  ["pc-t-acide-base-revision-melange-ph", ["pH 2 et 4", "volumes égaux"], -Math.log10((10 ** -2 + 10 ** -4) / 2), 2, ""],
];
const resultats = cas.map(([id, donnees, valeur, decimales, unite]) => {
  const exercice = exercices.get(id);
  assert.ok(exercice, id);
  for (const donnee of donnees) assert.ok(exercice.enonce.includes(donnee), `${id} : donnée modifiée ${donnee}`);
  const resultat = fr(valeur, decimales);
  const fragment = resultat + (unite === "°" ? unite : unite ? " " + unite : "");
  assert.ok(exercice.correction.includes(fragment), `${id} : résultat attendu ${fragment}`);
  return { id, donneesVerifiees: donnees, valeurCalculee: valeur, resultatAttendu: fragment, presentDansCorrection: true };
});
const rapport = { date: new Date().toISOString(), controles: resultats.length, methode: "Recalcul indépendant d'un échantillon, avec vérification des données de l'énoncé et de la valeur arrondie dans le corrigé. Ne valide pas l'intégralité des raisonnements ou du catalogue.", resultats };
await writeFile(new URL("../../docs/recette-finale/preuves/calculs-editoriaux.json", import.meta.url), JSON.stringify(rapport, null, 2) + "\n");
console.log(`${resultats.length} recalculs éditoriaux vérifiés.`);
