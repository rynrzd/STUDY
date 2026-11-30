import assert from "node:assert/strict";
import test from "node:test";
import { choisirSeancesPourDevoir, type RepereDevoir } from "../../src/lib/parcours-adaptatif.ts";

/**
 * Matrice de robustesse pour les chapitres libres : mots de disciplines très
 * diverses, accents, titre court, chapitre déclaré, consigne longue et sujet
 * annoncé au milieu d'une phrase. On ajoute à chaque cas un faux chapitre
 * plausible mais sans correspondance et vérifie aussi l'abstention.
 */
const SUJETS: readonly (readonly [string, string])[] = [
  ["Mathématiques", "trigonométrie"], ["Mathématiques", "Pythagore"],
  ["Mathématiques", "logarithmes"], ["Mathématiques", "probabilités"],
  ["Mathématiques", "dérivées"], ["Mathématiques", "intégrales"],
  ["Mathématiques", "matrices"], ["Mathématiques", "vecteurs"],
  ["Mathématiques", "statistiques"], ["Mathématiques", "polynômes"],
  ["Physique-chimie", "électrostatique"], ["Physique-chimie", "cinématique"],
  ["Physique-chimie", "thermodynamique"], ["Physique-chimie", "optique"],
  ["Physique-chimie", "induction"], ["Physique-chimie", "oscillations"],
  ["STI2D", "robotique"], ["STI2D", "pneumatique"],
  ["STI2D", "hydraulique"], ["STI2D", "automatisme"],
  ["STI2D", "photovoltaïque"], ["STI2D", "domotique"],
  ["STI2D", "cybersécurité"], ["STI2D", "rendement"],
  ["Histoire-géographie", "Rotterdam"], ["Histoire-géographie", "Renaissance"],
  ["Histoire-géographie", "industrialisation"], ["Histoire-géographie", "colonisation"],
  ["Histoire-géographie", "décolonisation"], ["Histoire-géographie", "impérialisme"],
  ["Histoire-géographie", "métropolisation"], ["Histoire-géographie", "littoralisation"],
  ["Histoire-géographie", "urbanisation"], ["Histoire-géographie", "migrations"],
  ["Histoire-géographie", "mondialisation"], ["Histoire-géographie", "nationalisme"],
  ["SVT", "photosynthèse"], ["SVT", "mitose"],
  ["SVT", "méiose"], ["SVT", "génétique"],
  ["SVT", "biodiversité"], ["SVT", "écosystème"],
  ["SVT", "fermentation"], ["SVT", "respiration"],
  ["Français", "métaphore"], ["Français", "hyperbole"],
  ["Français", "allitération"], ["Français", "alexandrin"],
  ["Français", "dramaturgie"], ["Français", "argumentation"],
  ["Anglais", "prétérit"], ["Anglais", "phonétique"],
  ["Anglais", "prononciation"], ["SES", "inflation"],
  ["SES", "redistribution"], ["SES", "oligopole"],
  ["SES", "monopole"], ["SES", "externalités"],
  ["Arts", "perspective"], ["Arts", "impressionnisme"],
  ["EPS", "endurance"], ["EPS", "motricité"],
];

const CONSIGNE = "Pour ton travail, explique toutes les étapes de ton raisonnement, justifie les exemples, réponds avec des phrases et relis soigneusement ta copie avant de la rendre.";
const sansAccents = (texte: string) => texte.normalize("NFD").replace(/[\u0300-\u036f]/gu, "");

const FORMES: readonly { nom: string; creer: (sujet: string) => RepereDevoir }[] = [
  { nom: "chapitre saisi", creer: (sujet) => ({ titre: "Évaluation", chapitreNom: sujet, consigne: CONSIGNE }) },
  { nom: "titre court", creer: (sujet) => ({ titre: `Exercices de ${sujet}`, consigne: CONSIGNE }) },
  { nom: "chapitre en majuscules", creer: (sujet) => ({ titre: "Devoir", chapitreNom: sujet.toLocaleUpperCase("fr"), consigne: CONSIGNE }) },
  { nom: "titre sans accents", creer: (sujet) => ({ titre: `Révision ${sansAccents(sujet)}`, consigne: CONSIGNE }) },
  { nom: "consigne introduite par sur", creer: (sujet) => ({ titre: "Questions du vendredi", consigne: `Rédige un paragraphe sur ${sujet} puis justifie chaque réponse. ${CONSIGNE}` }) },
  { nom: "consigne introduite par concernant", creer: (sujet) => ({ titre: "Travail personnel", consigne: `Prépare une explication concernant ${sujet} ensuite présente tes arguments. ${CONSIGNE}` }) },
  { nom: "consigne introduite par à propos", creer: (sujet) => ({ titre: "Devoir autonome", consigne: `Écris trois questions à propos de ${sujet} puis réponds-y. ${CONSIGNE}` }) },
  { nom: "consigne introduite par portant sur", creer: (sujet) => ({ titre: "Étude libre", consigne: `Réalise une synthèse portant sur ${sujet} et explique les points difficiles. ${CONSIGNE}` }) },
];

for (const [sujetIndex, [matiere, sujet]] of SUJETS.entries()) {
  for (const forme of FORMES) {
    for (let decalage = 1; decalage <= 4; decalage++) {
      const autre = SUJETS[(sujetIndex + decalage) % SUJETS.length]![1];
      test(`${matiere} · ${sujet} · ${forme.nom} · distracteur ${decalage}`, () => {
        const demande = forme.creer(sujet);
        const cible = { id: "cible", title: `Séance sur ${sujet}`, objective: null, chapter_id: "chapitre-cible" };
        const intrus = { id: "intrus", title: `Séance sur ${autre}`, objective: null, chapter_id: "chapitre-intrus" };
        const generique = { id: "generique", title: "Préparation générale du trimestre", objective: null, chapter_id: "chapitre-generique" };
        const trouvees = choisirSeancesPourDevoir(demande, [intrus, generique, cible]);
        assert.deepEqual(trouvees.map((s) => s.id), ["cible"], "L'ordre des séances ne doit pas primer sur le sujet annoncé");
        assert.deepEqual(choisirSeancesPourDevoir(demande, [intrus, generique]), [], "Sans source adaptée, le parcours doit s'abstenir");
      });
    }
  }
}

test("les noms généraux de disciplines ne déclenchent pas une leçon quelconque", () => {
  const cours = [
    { id: "histoire", title: "Histoire : Révolution industrielle", objective: null, chapter_id: "a" },
    { id: "maths", title: "Mathématiques : dérivées", objective: null, chapter_id: "b" },
    { id: "francais", title: "Français : hyperbole", objective: null, chapter_id: "c" },
  ];
  for (const matiere of ["Histoire", "Mathématiques", "Français", "Sciences", "Technologie", "SVT", "STI2D"]) {
    assert.deepEqual(choisirSeancesPourDevoir({ titre: `Devoir de ${matiere}`, consigne: "Faire les questions et rendre la feuille." }, cours), [], matiere);
  }
});

test("les abréviations précises PWM, MLI et loi d'Ohm sont rapprochées", () => {
  const cours = [
    { id: "pwm", title: "Modulation de largeur d'impulsion", objective: "Commande d'un moteur", chapter_id: "a" },
    { id: "ohm", title: "Loi d'Ohm", objective: "Résistance électrique", chapter_id: "b" },
  ];
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Contrôle PWM", consigne: "" }, cours).map((s) => s.id), ["pwm"]);
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Contrôle MLI", consigne: "" }, cours).map((s) => s.id), ["pwm"]);
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Calcul Ohm", consigne: "" }, cours).map((s) => s.id), ["ohm"]);
});

test("les pluriels de notions trouvent les leçons au singulier sans confondre sinus et cosinus", () => {
  const cours = [
    { id: "fonctions", title: "Fonction affine", objective: null, chapter_id: "a" },
    { id: "cosinus", title: "Cosinus dans un triangle rectangle", objective: null, chapter_id: "b" },
  ];
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Fonctions affines", consigne: "" }, cours).map((s) => s.id), ["fonctions"]);
  assert.deepEqual(choisirSeancesPourDevoir({ titre: "Sinus", consigne: "" }, cours), []);
});
