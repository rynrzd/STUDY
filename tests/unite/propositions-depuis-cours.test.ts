import assert from "node:assert/strict";
import test from "node:test";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";
import { lireExercice } from "../../src/lib/revision/validation-exercice.ts";

test("ne propose aucune question sans passage lisible", () => {
  assert.deepEqual(proposerExercicesDepuisCours([{ titre: "PDF", texte: "" }]).propositions, []);
});

test("la loi d'Ohm donne des calculs corrects, variés et sourcés", () => {
  const source = [{ titre: "Électricité", origine: "page 3", texte: "Loi d’Ohm : la tension U = R × I aux bornes d'une résistance électrique." }];
  const premier = proposerExercicesDepuisCours(source, { limite: 7, lot: 0 });
  const deuxieme = proposerExercicesDepuisCours(source, { limite: 7, lot: 1 });
  assert.equal(premier.relationsReconnues, 1);
  assert.ok(premier.capacite >= 5_000);
  assert.equal(premier.propositions.length, 7);
  assert.equal(new Set(premier.propositions.map((p) => p.enonce)).size, 7);
  assert.notEqual(premier.propositions[0]!.enonce, deuxieme.propositions[0]!.enonce);
  for (const proposition of premier.propositions.filter((p) => p.kind === "numerique")) {
    assert.equal(proposition.kind, "numerique");
    assert.match(proposition.source, /page 3/u);
    const nombres = /résistance de (\d+) Ω.*courant de (\d+(?:,\d+)?) A/u.exec(proposition.enonce)!;
    assert.ok(Math.abs(Number(proposition.bonne.replace(",", ".")) - Number(nombres[1]) * Number(nombres[2]!.replace(",", "."))) < 1e-9);
  }
  assert.deepEqual(proposerExercicesDepuisCours(source, { limite: 7, lot: 0 }), premier);
});

test("reconnaît plusieurs notions des matières scientifiques", () => {
  const sources = [
    { titre: "STI2D", texte: "Rendement énergétique = énergie utile ÷ énergie reçue. Le rendement compare ce qui sort et ce qui entre." },
    { titre: "Physique", texte: "La période et fréquence sont liées par T = 1 / f. Le signal varie au cours du temps." },
    { titre: "Maths", texte: "Le théorème de Pythagore s'utilise dans un triangle rectangle." },
  ];
  const resultat = proposerExercicesDepuisCours(sources, { limite: 12, lot: 3 });
  assert.equal(resultat.relationsReconnues, 3);
  assert.ok(resultat.propositions.some((p) => /rendement/u.test(p.enonce)));
  assert.ok(resultat.propositions.some((p) => /période/u.test(p.enonce)));
  assert.ok(resultat.propositions.some((p) => /hypoténuse/u.test(p.enonce)));
  assert.equal(resultat.propositions.length, 12);
});

test("une leçon de trigonométrie crée des exercices de sinus, cosinus et tangente vérifiables", () => {
  const source = [{ titre: "Trigonométrie", texte: "Dans un triangle rectangle, le sinus, le cosinus et la tangente lient les angles et les longueurs." }];
  const lot = proposerExercicesDepuisCours(source, { matiere: "Mathématiques", limite: 9 });
  assert.equal(lot.relationsReconnues, 1);
  assert.ok(lot.capacite >= 5_000);
  const fonctions = [Math.sin, Math.cos, Math.tan];
  for (const [i, exercice] of lot.propositions.filter((p) => p.kind === "numerique").slice(0, 3).entries()) {
    assert.equal(exercice.kind, "numerique");
    const valeurs = /mesure (\d+)°.*mesure (\d+) cm/u.exec(exercice.enonce)!;
    const angle = Number(valeurs[1]);
    const cote = Number(valeurs[2]);
    const attendu = Number((cote * fonctions[i]!(angle * Math.PI / 180)).toFixed(2));
    assert.equal(Number(exercice.bonne.replace(",", ".")), attendu);
    assert.match(exercice.indice, /1\. Repère.*2\. Utilise.*3\. Isole/u);
    const formulaire = new FormData();
    formulaire.set("kind", exercice.kind);
    formulaire.set("enonce", exercice.enonce);
    formulaire.set("bonne", exercice.bonne);
    formulaire.set("tolerance", exercice.tolerance);
    formulaire.set("explication", exercice.explication);
    formulaire.set("indice", exercice.indice);
    assert.equal(lireExercice(formulaire).valide, true);
  }
  assert.ok(lot.propositions.some((e) => /tangente/u.test(e.indice)));
});

test("un cours sans trigonométrie ne déclenche pas d'exercices trigonométriques", () => {
  const exercices = proposerExercicesDepuisCours([{
    titre: "Moyen Âge", texte: "Les transformations politiques de l'Europe médiévale sont à situer selon les territoires et les époques.",
  }], { matiere: "Histoire" });
  assert.equal(exercices.relationsReconnues, 0);
  assert.ok(exercices.propositions.every((p) => p.kind === "texte" || (p.kind === "qcm" && p.explication.includes("Les transformations politiques"))));
});

test("les définitions fournies par le professeur permettent des QCM sans réponses inventées", () => {
  const texte = "Métaphore : rapprochement de deux images sans outil de comparaison.\nPersonnification : attribution de qualités humaines à un objet ou une idée.\nHyperbole : exagération volontaire pour produire un effet fort.";
  const resultat = proposerExercicesDepuisCours([{ titre: "Figures de style", texte }], { limite: 5 });
  const qcm = resultat.propositions.filter((p) => p.kind === "qcm" && p.enonce.includes("Quelle définition"));
  assert.equal(qcm.length, 3);
  for (const proposition of qcm) {
    assert.equal(proposition.choix.length, 3);
    assert.match(proposition.explication, /Figures de style/u);
    assert.ok(proposition.choix[Number(proposition.bonne) - 1]);
  }
});

test("les sujets non scientifiques ont des questions rédigées et des rappels du texte source", () => {
  const resultat = proposerExercicesDepuisCours([{
    titre: "Histoire", origine: "page 6",
    texte: "Les acteurs de la révolution industrielle ont profondément transformé les paysages et les activités économiques.",
  }]);
  assert.equal(resultat.relationsReconnues, 0);
  assert.ok(resultat.capacite >= 24);
  assert.equal(resultat.propositions.length, 12);
  assert.ok(resultat.propositions.some((p) => p.kind === "texte"));
  assert.ok(resultat.propositions.some((p) => p.kind === "qcm"));
  assert.ok(resultat.propositions.every((p) => p.explication.includes("révolution industrielle") || p.explication.includes("Passage de référence")));
});

test("les 24 consignes d'une leçon restent toujours définies et la première reprend la notion attestée", () => {
  const passage = [{ titre: "Rotterdam et les échanges", texte: "Le port de Rotterdam relie des terminaux industriels aux réseaux ferroviaires européens et aux grandes routes maritimes. Les marchandises circulent vers l'arrière-pays grâce aux infrastructures logistiques." }];
  const redactions = [0, 1].flatMap((lot) => proposerExercicesDepuisCours(passage,
    { matiere: "Histoire-géographie", limite: 24, lot }).propositions).filter((p) => p.kind === "texte");
  assert.equal(redactions.length, 24);
  assert.match(redactions[0]!.enonce, /sur « Rotterdam/u);
  for (const exercice of redactions) {
    assert.ok(!exercice.enonce.includes("undefined"), exercice.enonce);
    assert.ok(!exercice.enonce.includes("null"), exercice.enonce);
    assert.equal(exercice.bonne, "", "Pas d'autocorrection inventée pour une rédaction");
  }
});

test("les premières rédactions couvrent plusieurs passages au lieu de rester bloquées sur le premier", () => {
  const sources = [
    { titre: "Ports", origine: "paragraphe A", texte: "Rotterdam dispose de terminaux logistiques et de connexions fluviales utiles aux transports internationaux et à l'industrie." },
    { titre: "Ports", origine: "paragraphe B", texte: "Hambourg est un port important qui organise des échanges de marchandises avec plusieurs espaces productifs européens." },
    { titre: "Ports", origine: "paragraphe C", texte: "Anvers bénéficie d'un réseau de canaux et de voies ferroviaires reliant les quartiers portuaires aux territoires intérieurs." },
  ];
  const questions = proposerExercicesDepuisCours(sources, { matiere: "Géographie", limite: 12 }).propositions;
  const redactions = questions.filter((p) => p.kind === "texte");
  assert.ok(redactions.length >= 3);
  assert.equal(new Set(redactions.slice(0, 3).map((p) => p.source)).size, 3);
  assert.ok(redactions.some((p) => p.enonce.includes("Hambourg")));
  assert.ok(redactions.some((p) => p.enonce.includes("Anvers")));
});

test("une leçon courte exploitable donne des questions sans inventer de correction", () => {
  const sources = [{ titre: "SVT · Mitose", texte: "La mitose divise une cellule en deux cellules." }];
  const resultat = proposerExercicesDepuisCours(sources, { matiere: "SVT", limite: 10 });
  assert.equal(resultat.capacite, 2);
  assert.equal(resultat.propositions.length, 2);
  assert.ok(resultat.propositions.every((p) => p.kind === "texte" && p.bonne === ""));
  assert.ok(resultat.propositions.some((p) => p.enonce.includes("mitose")));
});

test("deux blocs d'une même séance ont des rappels distincts et vérifiables", () => {
  const sources = [
    { titre: "Les ports européens", origine: "Séance publiée", texte: "Le port de Rotterdam concentre des terminaux spécialisés et des connexions ferroviaires vers plusieurs régions du continent européen." },
    { titre: "Les ports européens", origine: "Séance publiée", texte: "Le port de Hambourg organise des échanges internationaux grâce aux infrastructures logistiques reliées aux espaces industriels européens." },
  ];
  const rappels = proposerExercicesDepuisCours(sources, { limite: 24 }).propositions.filter((p) => p.kind === "qcm" && p.id.startsWith("lacune"));
  assert.equal(rappels.length, 2);
  assert.equal(new Set(rappels.map((p) => p.id)).size, 2);
  assert.ok(rappels.every((p) => p.choix[Number(p.bonne) - 1] && p.explication.includes("La phrase publiée est")));
});

test("borne les lots, les passages et le nombre de propositions", () => {
  const sources = Array.from({ length: 300 }, () => ({ titre: "Maths", texte: "Théorème de Pythagore : dans un triangle rectangle, le carré de l'hypoténuse est la somme des deux carrés." }));
  const resultat = proposerExercicesDepuisCours(sources, { limite: 500, lot: 0 });
  assert.equal(resultat.passagesLus, 1); // mêmes passages dédupliqués
  assert.equal(resultat.propositions.length, 24);
  assert.deepEqual(proposerExercicesDepuisCours(sources, { limite: 24, lot: 99_999 }).propositions, []);
});

test("5 000 variantes numériques indexées sans dupliquer les énoncés", () => {
  const source = [{ titre: "Physique", texte: "La loi d’Ohm indique U = R × I pour une résistance." }];
  const capacite = proposerExercicesDepuisCours(source, { limite: 24 }).capacite;
  assert.equal(capacite, 5_024);
  const identifiants = new Set<string>();
  const enonces = new Set<string>();
  let numeriques = 0;
  for (let lot = 0; lot < Math.ceil(capacite / 24); lot++) {
    for (const p of proposerExercicesDepuisCours(source, { lot, limite: 24 }).propositions) {
      identifiants.add(p.id);
      enonces.add(p.enonce);
      if (p.kind === "numerique") numeriques++;
    }
  }
  assert.equal(numeriques, 5_000);
  assert.equal(identifiants.size, capacite);
  assert.equal(enonces.size, capacite);
});

test("les onze familles de calcul produisent chacune 5 000 exercices différents", () => {
  const familles = [
    "Loi d'Ohm : U = R × I.",
    "La puissance électrique suit P = U × I.",
    "Le rendement énergétique compare l'énergie utile et reçue.",
    "La période et fréquence sont reliées par T = 1 / f.",
    "La vitesse moyenne est v = d / t.",
    "Le théorème de Pythagore s'applique aux triangles rectangles.",
    "La trigonométrie repose sur le sinus, le cosinus et la tangente dans le triangle rectangle.",
    "Une fonction affine est une fonction de la forme ax+b.",
    "Le pourcentage mesure une proportion de l'ensemble.",
    "L'énergie électrique est E = P × t.",
    "La masse volumique vaut ρ = m / v.",
  ];
  for (const [index, texte] of familles.entries()) {
    const sources = [{ titre: `Formule ${index}`, texte: `${texte} Appliquer la relation à une situation donnée.` }];
    const catalogue = proposerExercicesDepuisCours(sources);
    assert.equal(catalogue.relationsReconnues, 1, texte);
    assert.ok(catalogue.capacite >= 5_000, texte);
    const enonces = new Set<string>();
    for (let lot = 0; lot < Math.ceil(catalogue.capacite / 24); lot++) {
      for (const proposition of proposerExercicesDepuisCours(sources, { lot, limite: 24 }).propositions) {
        if (proposition.kind === "numerique") {
          assert.ok(!enonces.has(proposition.enonce), `Question répétée : ${texte}`);
          enonces.add(proposition.enonce);
        }
      }
    }
    assert.equal(enonces.size, 5_000, texte);
  }
});

test("une matière rédactionnelle peut fournir 5 000 tâches distinctes avec assez de sources", () => {
  const passages = Array.from({ length: 250 }, (_, i) => ({
    titre: `Chapitre ${i + 1}`,
    texte: `Ce passage ${i + 1} décrit l'évolution des pratiques, les débats et les conséquences observées dans un contexte historique documenté.`,
  }));
  const exemple = proposerExercicesDepuisCours(passages, { matiere: "HGGSP" });
  assert.equal(exemple.relationsReconnues, 0);
  assert.ok(exemple.capacite >= 6_000);
  const noms = new Set<string>();
  for (let lot = 0; lot < 209; lot++) {
    for (const p of proposerExercicesDepuisCours(passages, { lot, limite: 24, matiere: "HGGSP" }).propositions) noms.add(p.enonce);
  }
  assert.equal(noms.size, 5_016);
  for (const matiere of ["Histoire", "Philosophie", "Anglais", "SES", "NSI", "STMG", "STL", "STI2D", "ST2S", "STD2A", "STHR", "S2TMD", "STAV", "Latin", "Atelier professionnel spécifique"]) {
    assert.equal(proposerExercicesDepuisCours(passages, { matiere }).capacite, exemple.capacite, matiere);
  }
});

test("toutes les propositions peuvent être enregistrées par le formulaire existant", () => {
  const source = [{
    titre: "Cours mixte",
    texte: "La loi d’Ohm donne U = R × I.\nAxe : grandeur représentée par un repère gradué sur un graphique.\nFonction : relation entre une variable et une valeur correspondante.\nOrdonnée : coordonnée verticale d'un point dans un repère cartésien.",
  }];
  for (const p of proposerExercicesDepuisCours(source, { limite: 12 }).propositions) {
    const formulaire = new FormData();
    formulaire.set("kind", p.kind);
    formulaire.set("enonce", p.enonce);
    formulaire.set("bonne", p.bonne);
    formulaire.set("tolerance", p.tolerance);
    formulaire.set("explication", p.explication);
    formulaire.set("indice", p.indice);
    for (const choix of p.choix) formulaire.append("choix", choix);
    const resultat = lireExercice(formulaire);
    assert.equal(resultat.valide, true, `${p.kind}: ${JSON.stringify(resultat.champs)}`);
  }
});

test("un titre coupé au milieu d'un mot ou commençant par une mesure ne devient pas une notion",()=>{
 const lot=proposerExercicesDepuisCours([{titre:"PAGE_001 — Température : 12,5 °C ; énergie : 2,4 kWh. L'indi",texte:"PAGE_006 — Température : 12,5 °C ; énergie : 2,4 kWh. L'indice et l'unité doivent rester fidèles.",origine:"page 6"}],{limite:6});
 const redactions=lot.propositions.filter(p=>p.kind==="texte");
 assert.ok(redactions.length>0);
 assert.ok(redactions.some(p=>p.enonce.includes("sur « Température »")));
 assert.ok(redactions.every(p=>!p.enonce.includes("sur « 2,4 kWh. L'indi »")));
});
