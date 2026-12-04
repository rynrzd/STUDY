import { mkdir, writeFile } from "node:fs/promises";
import { RESSOURCES_BANQUE, cleMatiereBanque, affectationsDeLaBanque, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { MATIERES_PROFESSEUR } from "../../src/lib/matieres-professeur.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const dossier = new URL("../../docs/recette-finale/", import.meta.url);
await mkdir(new URL("preuves/", dossier), { recursive: true });
const lignes = MATIERES_PROFESSEUR.map((matiere) => {
  const fiches = RESSOURCES_BANQUE.filter((f) => cleMatiereBanque(f.matiere) === cleMatiereBanque(matiere));
  const compte = (niveau) => fiches.filter((f) => f.niveau === niveau).length;
  return { matiere, chapitres: fiches.length, seconde: compte("seconde"), premiere: compte("premiere"), terminale: compte("terminale"), transversaux: compte("tous"), voies: [...new Set(fiches.map((f) => f.serie ?? f.voie))], sources: [...new Set(fiches.map((f) => f.source))] };
});

// Jeu d'évaluation séparé des quatre régressions de développement. Aucun ajout
// de mots-clés dans le catalogue n'est réalisé à partir de ces questions.
const cas = [
  ["Mathématiques", "Première STI2D", "pente de la tangente", ["maths-tech-1-derivation-taux"]],
  ["Mathématiques", "Première générale", "arbre pondéré", ["maths-1-probas-conditionnelles"]],
  ["Mathématiques", "Terminale générale", "exp(x)", ["maths-t-exponentielle"]],
  ["Mathématiques", "Seconde générale", "lire une fonction affine", ["maths-fonctions-affines"]],
  ["Mathématiques", "Terminale générale", "suite géométrique", ["maths-suites"]],
  ["Physique-chimie", "Première STI2D", "résistance intensité tension", ["pc-ohm"]],
  ["SVT", "Seconde générale", "unité du vivant", ["svt-cellules"]],
  ["NSI", "Terminale générale", "requête relationnelle", ["nsi-t-sql-relations"]],
  ["NSI", "Terminale générale", "parcours en largeur", ["nsi-t-graphes-parcours"]],
  ["NSI", "Terminale générale", "appel récursif", ["nsi-t-recursivite"]],
  ["Espagnol", "Terminale générale", "exprimer un souhait", ["espagnol-t-subjonctif-souhait"]],
  ["Espagnol", "Première générale", "hablaré", ["es-1-futuro-simple"]],
  ["Allemand", "Première générale", "weil dass", ["allemand-1-weil-dass", "allemand-argumenter"]],
  ["Latin", "Première générale", "complément ablatif", ["latin-1-ablatif"]],
  ["Grec ancien", "Première générale", "ὁ φίλος γράφει", ["grec-ancien-cas"]],
  ["Chinois", "Première générale", "三月五日", ["chinois-nombres-dates"]],
  ["HGGSP", "Première générale", "fiabilité des sources", ["hggsp-information"]],
  ["Philosophie", "Terminale générale", "choix contrainte responsabilité", ["philo-liberte"]],
  ["EPS", "Seconde générale", "échauffement récupération", ["eps-effort"]],
  ["SNT", "Seconde générale", "cookie de connexion", ["snt-2-cookies-sessions"]],
  ["Mathématiques", "Première STI2D", "subjonctif", []],
  ["Espagnol", "Terminale générale", "requête SQL", []],
  ["Philosophie", "Seconde générale", "liberté", []],
  ["HGGSP", "Première STI2D", "géopolitique", []],
  ["NSI", "Seconde générale", "SQL", []],
  ["STI2D", "Première générale", "rapport cyclique", []],
  ["Histoire-géographie", "Terminale STI2D", "Rotterdam", []],
  ["Mathématiques", "Première générale", "dragon intergalactique", []],
  ["Latin", "Première générale", "平方根", []],
  ["SNT", "Seconde générale", "SQM", []],
];
const idsExistants = new Set(RESSOURCES_BANQUE.map((r) => r.id));
for (const [, , requete, attendus] of cas) {
  for (const id of attendus) if (!idsExistants.has(id)) throw new Error(`Annotation inconnue pour ${requete} : ${id}`);
}
const resultats = cas.map(([matiere, classe, requete, attendus]) => {
  const [banque] = affectationsDeLaBanque([matiere], [], [{ matiere, classe }]);
  const debut = performance.now();
  const trouves = ressourcesPour(banque, requete).map((r) => r.id);
  return { matiere, classe, requete, attendus, trouves, ms: performance.now() - debut,
    top1: attendus.length ? attendus.includes(trouves[0]) : trouves.length === 0,
    top3: attendus.length ? trouves.slice(0, 3).some((id) => attendus.includes(id)) : trouves.length === 0 };
});
const positifs = resultats.filter((r) => r.attendus.length);
const negatifs = resultats.filter((r) => !r.attendus.length);
const rapport = { date: new Date().toISOString(), chapitres: RESSOURCES_BANQUE.length,
  exercices: PARCOURS_BANQUE.flatMap((p) => p.exercices).length,
  idsChapitresUniques: new Set(RESSOURCES_BANQUE.map((r) => r.id)).size,
  idsExercicesUniques: new Set(PARCOURS_BANQUE.flatMap((p) => p.exercices.map((e) => e.id))).size,
  objectifsCourts: RESSOURCES_BANQUE.flatMap((f) => f.points.filter((p) => p.length < 20).map((p) => ({ id: f.id, texte: p }))),
  matrice: lignes, recherche: { positifs: positifs.length, top1: positifs.filter((r) => r.top1).length,
    top3: positifs.filter((r) => r.top3).length, negatifs: negatifs.length, refusCorrects: negatifs.filter((r) => r.top1).length, resultats } };
await writeFile(new URL("preuves/banque.json", dossier), JSON.stringify(rapport, null, 2));
const tableau = ["| Matière | Total | S | P | T | Transversal | Voies/séries déclarées |", "|---|---:|---:|---:|---:|---:|---|",
  ...lignes.map((l) => `| ${l.matiere} | ${l.chapitres} | ${l.seconde} | ${l.premiere} | ${l.terminale} | ${l.transversaux} | ${l.voies.join(", ")} |`)];
await writeFile(new URL("preuves/matrice-catalogue.md", dossier), "# Inventaire exécuté du catalogue\n\n" + tableau.join("\n") + "\n\nS/P/T sont les étiquettes des fiches, pas une certification de conformité ou d’exhaustivité des programmes. Les fiches transversales ne remplacent pas une couverture dédiée par niveau.\n");
console.log(JSON.stringify({ chapitres: rapport.chapitres, exercices: rapport.exercices, objectifsCourts: rapport.objectifsCourts.length,
  top1: `${rapport.recherche.top1}/${positifs.length}`, top3: `${rapport.recherche.top3}/${positifs.length}`, refus: `${rapport.recherche.refusCorrects}/${negatifs.length}` }));
