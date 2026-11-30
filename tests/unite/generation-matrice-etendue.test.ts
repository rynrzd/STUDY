import assert from "node:assert/strict";
import test from "node:test";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";
import { lireExercice } from "../../src/lib/revision/validation-exercice.ts";

/**
 * 25 disciplines × 10 contenus très différents × 4 formats = 1 000 cas.
 * Le moteur s'appuie sur le contenu effectivement publié ; le nom de la
 * matière ne doit ni fabriquer une leçon ni empêcher un sujet transversal.
 */
const MATIERES = [
  "Mathématiques", "Français", "Histoire-géographie", "Anglais", "Allemand", "Espagnol", "Italien",
  "Physique-chimie", "SVT", "STI2D", "Innovation technologique", "Ingénierie et développement durable",
  "ETLV", "NSI", "SES", "HGGSP", "Philosophie", "EPS", "Arts plastiques", "Éducation musicale",
  "Droit et économie", "Management", "STMG", "SNT", "Enseignement scientifique",
] as const;

const SUJETS = [
  { titre: "Rotterdam et la mondialisation", texte: "Le port de Rotterdam relie les activités logistiques européennes aux grandes voies maritimes et aux réseaux de distribution continentaux.", calcul: false, annee: null },
  { titre: "Littoralisation", texte: "La littoralisation désigne la concentration des activités humaines près des côtes, notamment dans les espaces portuaires et industriels.", calcul: false, annee: null },
  { titre: "Figures de style", texte: "La métaphore rapproche deux éléments sans outil de comparaison, tandis que la personnification attribue des caractères humains à un objet.", calcul: false, annee: null },
  { titre: "Photosynthèse", texte: "La photosynthèse permet aux plantes chlorophylliennes de produire de la matière organique en utilisant l'énergie lumineuse captée par les feuilles.", calcul: false, annee: null },
  { titre: "Loi d'Ohm", texte: "La loi d'Ohm relie la tension électrique et l'intensité du courant dans un conducteur : U = R × I. Il faut exprimer les unités correctement.", calcul: true, annee: null },
  { titre: "Pythagore", texte: "Le théorème de Pythagore s'applique dans un triangle rectangle pour relier les longueurs de ses trois côtés et calculer la longueur manquante.", calcul: true, annee: null },
  { titre: "Fonctions et algorithmes", texte: "Un algorithme organise les instructions selon un ordre déterminé pour transformer des données en résultats et permettre la vérification des étapes.", calcul: false, annee: null },
  { titre: "Révolution française", texte: "En 1789, la Révolution française bouleverse les institutions politiques et transforme les rapports entre les citoyens et le pouvoir royal.", calcul: false, annee: "1789" },
  { titre: "Première Guerre mondiale", texte: "En 1914, le conflit européen mobilise des armées et des populations civiles dans une guerre dont les conséquences touchent plusieurs continents.", calcul: false, annee: "1914" },
  { titre: "Argumentation", texte: "Une argumentation organisée énonce une thèse et la soutient par des arguments précis, des exemples et des liens logiques compréhensibles.", calcul: false, annee: null },
] as const;

const FORMATS = [
  (s: string) => s,
  (s: string) => `Leçon du professeur :\n${s}\nUne synthèse doit reprendre les informations effectivement présentées dans ce cours.`,
  (s: string) => `# Chapitre\n\n${s}\n\n- Identifier les idées\n- Préparer sa réponse`,
  (s: string) => `Document de classe — « ${s} »\nL'élève relit le document et identifie les notions importantes.`,
] as const;

for (const matiere of MATIERES) {
  for (const sujet of SUJETS) {
    for (const [formatIndex, enForme] of FORMATS.entries()) {
      test(`génération ${matiere} · ${sujet.titre} · forme ${formatIndex}`, () => {
        const source = [{ titre: sujet.titre, origine: matiere, texte: enForme(sujet.texte) }];
        const a = proposerExercicesDepuisCours(source, { matiere, limite: 24 });
        const b = proposerExercicesDepuisCours(source, { matiere, limite: 24 });
        assert.deepEqual(a, b, "Deux affichages du même document doivent rester déterministes");
        assert.equal(a.passagesLus, 1);
        assert.ok(a.propositions.length >= 1 && a.propositions.length <= 24);
        assert.equal(a.relationsReconnues > 0, sujet.calcul, "Une matière ne doit pas déclencher une formule absente du texte");
        assert.ok(a.propositions.some((p) => p.kind === "texte"), "Une réponse libre non notée reste disponible");
        assert.equal(new Set(a.propositions.map((p) => p.id)).size, a.propositions.length);

        if (sujet.annee) {
          assert.ok(a.propositions.some((p) => p.kind === "numerique" && p.bonne === sujet.annee && p.enonce.includes("année")));
        }

        for (const proposition of a.propositions) {
          assert.ok(proposition.source.includes(matiere));
          assert.ok(proposition.extrait.length > 0);
          if (proposition.kind === "texte") assert.equal(proposition.bonne, "", "Une rédaction ne peut pas être corrigée automatiquement");
          if (proposition.kind === "qcm") {
            assert.equal(new Set(proposition.choix).size, proposition.choix.length);
            assert.ok(Number(proposition.bonne) >= 1 && Number(proposition.bonne) <= proposition.choix.length);
            assert.ok(proposition.explication.includes(proposition.choix[Number(proposition.bonne) - 1]!));
          }
          const formulaire = new FormData();
          formulaire.set("kind", proposition.kind);
          formulaire.set("enonce", proposition.enonce);
          formulaire.set("bonne", proposition.bonne);
          formulaire.set("tolerance", proposition.tolerance);
          formulaire.set("explication", proposition.explication);
          formulaire.set("indice", proposition.indice);
          for (const choix of proposition.choix) formulaire.append("choix", choix);
          assert.equal(lireExercice(formulaire).valide, true, `Question impossible à enregistrer : ${proposition.enonce}`);
        }
      });
    }
  }
}

test("les supports de plus de 12 000 caractères sont découpés au lieu d'être écartés", () => {
  const phrase = "Le port de Rotterdam rassemble des terminaux spécialisés reliés aux activités industrielles et aux réseaux ferroviaires de plusieurs pays européens.\n";
  const cours = phrase.repeat(210);
  const resultat = proposerExercicesDepuisCours([{ titre: "Rotterdam", origine: "Support long", texte: cours }], { limite: 24 });
  assert.ok(cours.length > 12_000);
  assert.ok(resultat.passagesLus >= 2);
  assert.ok(resultat.propositions.some((p) => p.kind === "texte"));
  assert.ok(resultat.propositions.every((p) => p.source.includes("Rotterdam")));
});

test("le mot masqué est la bonne occurrence même s'il est contenu dans un autre mot", () => {
  const texte = "La transformation industrielle s'appuie sur la formation professionnelle et sur les connaissances techniques de chaque équipe spécialisée.";
  const resultat = proposerExercicesDepuisCours([{ titre: "Formation", texte }], { limite: 24 });
  const rappel = resultat.propositions.find((p) => p.kind === "qcm" && p.enonce.includes("complète exactement"));
  assert.ok(rappel);
  assert.ok(rappel.enonce.includes("transformation industrielle s'appuie sur la ________ professionnelle"));
  assert.equal(rappel.choix[Number(rappel.bonne) - 1], "formation");
});

test("des années historiques sont vérifiées sans prétendre les déduire hors du support", () => {
  const texte = "En 1914, le conflit transforme la vie quotidienne et engage les sociétés dans une mobilisation de grande ampleur.";
  const resultat = proposerExercicesDepuisCours([{ titre: "Histoire", texte }], { limite: 12 });
  const question = resultat.propositions.find((p) => p.kind === "numerique" && p.bonne === "1914");
  assert.ok(question);
  assert.ok(question.enonce.includes("____"));
  assert.match(question.explication, /1914/u);
  assert.match(question.indice, /support de cours/u);
});

test("les formules répétées dans des blocs distincts utilisent plusieurs sources authentiques", () => {
  const sources = [
    { titre: "Électricité", origine: "page 1", texte: "La loi d'Ohm permet de relier la tension, l'intensité et la résistance avec la formule U = R × I." },
    { titre: "Électricité", origine: "page 4", texte: "La loi d'Ohm s'emploie également dans le circuit décrit, dont la résistance dépend du conducteur étudié." },
  ];
  const propositions = proposerExercicesDepuisCours(sources, { limite: 12 }).propositions.filter((p) => p.kind === "numerique");
  assert.ok(propositions.some((p) => p.source.includes("page 1")));
  assert.ok(propositions.some((p) => p.source.includes("page 4")));
});

test("un terme homonyme ayant deux définitions différentes n'est pas autocorrigé arbitrairement", () => {
  const texte = [
    "Champ : espace de production d'une culture agricole et de son activité économique.",
    "Champ : grandeur permettant la description d'un phénomène électromagnétique dans l'espace.",
    "Bocage : paysage agricole composé de parcelles délimitées par des haies.",
    "Territoire : espace approprié et organisé par une collectivité humaine.",
    "Circuit : assemblage de conducteurs et de composants permettant le passage du courant électrique.",
  ].join("\n");
  const propositions = proposerExercicesDepuisCours([{ titre: "Interdisciplinarité", texte }], { limite: 24 }).propositions;
  assert.ok(!propositions.some((p) => p.enonce.includes("Quelle définition") && p.enonce.includes("Champ")));
  assert.ok(propositions.some((p) => p.enonce.includes("Quelle définition") && p.enonce.includes("Bocage")));
});

test("une matière totalement libre fonctionne sans connaissance inventée et un support court reste vide", () => {
  const matiere = "Pédagogie des cerfs-volants interstellaires — option locale";
  const texte = "Le laboratoire scolaire décrit un prototype original composé de plusieurs surfaces articulées et de modules assemblés selon un protocole local.";
  const lisible = proposerExercicesDepuisCours([{ titre: matiere, texte }], { matiere, limite: 24 });
  assert.ok(lisible.propositions.some((p) => p.kind === "texte"));
  assert.ok(lisible.propositions.every((p) => p.kind !== "numerique" && p.source === matiere));
  assert.ok(lisible.propositions.every((p) => p.kind !== "texte" || p.bonne === ""));
  const tropCourt = proposerExercicesDepuisCours([{ titre: matiere, texte: "Un mot." }], { matiere });
  assert.equal(tropCourt.capacite, 0);
  assert.deepEqual(tropCourt.propositions, []);
});

test("des 2000 composants ou 1000 objets ne sont pas pris pour des années historiques", () => {
  const texte = "Dans cet atelier, on assemble des 2000 composants électroniques pour fabriquer 1000 objets en série et dépenser 2000 euros en matières premières.";
  const propositions = proposerExercicesDepuisCours([{ titre: "Gestion d'atelier", texte }]).propositions;
  assert.ok(propositions.length > 0);
  assert.ok(!propositions.some((p) => p.enonce.includes("quelle année")));
  assert.ok(propositions.every((p) => p.kind !== "numerique"));
});

test("les expressions temporelles explicites reconnaissent bien les années 2000", () => {
  const texte = "Dans les années 2000, les échanges numériques transforment progressivement les pratiques industrielles et les communications entre différentes régions du monde.";
  const propositions = proposerExercicesDepuisCours([{ titre: "Évolutions contemporaines", texte }]).propositions;
  assert.ok(propositions.some((p) => p.kind === "numerique" && p.bonne === "2000" && p.enonce.includes("année")));
});
