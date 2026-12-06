import { writeFile } from "node:fs/promises";
import * as actuel from "../../src/lib/banque-informations.ts";

const scenarios = [
  ["Mathématiques", "Première générale", "tangente"], ["Histoire-géographie", "Première STI2D", "Rotterdam"],
  ["Espagnol", "Terminale générale", "subjonctif"], ["STI2D", "Première STI2D", "PWM"],
  ["NSI", "Terminale générale", "SQL"], ["Chinois", "Première générale", "日期"],
  ["Grec ancien", "Première générale", "nominatif"], ["SNT", "Seconde générale", "cookie"],
  ["Arts", "Première générale", "perspective"], ["SES", "Première générale", "marché"],
];
function mesurer(module) {
  const contextes = scenarios.map(([matiere, classe, recherche]) => ({
    banque: module.affectationsDeLaBanque([matiere], [], [{ matiere, classe }])[0], recherche,
  }));
  for (const { banque, recherche } of contextes) module.ressourcesPour(banque, recherche);
  const durees = [];
  for (let repetition = 0; repetition < 20; repetition++) {
    for (const { banque, recherche } of contextes) {
      const debut = performance.now();
      module.ressourcesPour(banque, recherche);
      durees.push(performance.now() - debut);
    }
  }
  durees.sort((a, b) => a - b);
  return { requetes: durees.length, medianeMs: durees[Math.floor(durees.length * 0.5)], p95Ms: durees[Math.floor(durees.length * 0.95)], maximumMs: durees.at(-1) };
}
const avant = await import("../../tests/.tmp/banque-avant/src/lib/banque-informations.ts");
const rapport = { date: new Date().toISOString(), node: process.version,
  protocole: "200 appels, dix contextes, un préchauffage par contexte. Import des modules exclu. Mesure CPU locale de recherche uniquement, sans réseau ni navigateur ; pas un score Lighthouse.",
  referenceAvant: "d82de2b4abcfa153f8bcc3fe8256791a10ed1ffe", avant: mesurer(avant), apres: mesurer(actuel) };
await writeFile(new URL("../../docs/recette-finale/preuves/performance-recherche.json", import.meta.url), JSON.stringify(rapport, null, 2));
console.log(JSON.stringify(rapport));
