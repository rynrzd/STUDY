import assert from "node:assert/strict";
import test from "node:test";
import { construireMethodePersonnalisee, strategiePourLecon } from "../../src/lib/revision/methode-personnalisee.ts";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";

const sujets = [
  ["Histoire-géographie", "Rotterdam et la littoralisation", "Le port de Rotterdam concentre des terminaux spécialisés reliés à de nombreuses voies ferrées européennes. La littoralisation des activités accompagne les échanges maritimes et la mondialisation.", "geographie"],
  ["Histoire", "La Révolution française de 1789", "En 1789, la Révolution française bouleverse les institutions politiques. Les acteurs participent ensuite à une transformation durable de l'organisation de la société.", "chronologie"],
  ["Mathématiques", "Trigonométrie", "Dans un triangle rectangle, le sinus et le cosinus relient l'angle aigu à la longueur des côtés. Une formule sert à calculer la longueur manquante.", "calcul"],
  ["Physique-chimie", "Loi d'Ohm", "La loi d'Ohm indique que U = R × I pour la résistance et l'intensité dans un circuit électrique. Les grandeurs s'expriment en volts, ohms et ampères.", "calcul"],
  ["Sciences de l'ingénieur", "Vérifier un capteur", "Le protocole de mesure commence par le branchement du capteur, puis la lecture de la tension. Chaque étape permet de vérifier que le signal est cohérent.", "protocole"],
  ["STI2D", "Mesure d'un moteur", "Pour mesurer la vitesse d'un moteur, il faut brancher le capteur, relever la grandeur puis comparer les résultats. Le protocole limite les erreurs de réglage.", "protocole"],
  ["Anglais", "Present perfect", "The present perfect connects a past event with the present situation. Students use the auxiliary have and the past participle to form this tense.", "langue"],
  ["Allemand", "Perfekt", "Das Perfekt wird verwendet, um über vergangene Ereignisse zu sprechen. Das Hilfsverb und das Partizip bilden zusammen die Zeitform im Satz.", "langue"],
  ["Espagnol", "Imperfecto", "El imperfecto describe hábitos y situaciones repetidas en el pasado. Los ejemplos del texto muestran las terminaciones utilizadas para describir recuerdos.", "langue"],
  ["Chinois", "介绍家庭", "学习者在课文中介绍家庭成员并说明他们的关系。教师提供词汇和例句，学生可以根据真实对话练习表达。", "langue"],
  ["Latin", "Traduire une phrase", "Le latin utilise des désinences pour préciser la fonction grammaticale des noms. Le texte étudié décrit les accords présents dans une phrase.", "langue"],
  ["Philosophie", "La vérité et l'opinion", "La distinction entre vérité et opinion conduit à examiner les arguments. Une affirmation doit être justifiée par une raison et peut être discutée.", "argumentation"],
  ["Français", "Défendre une thèse", "Le texte défend une thèse et la justifie par des arguments. L'auteur organise les idées pour convaincre un lecteur tout en conservant un point de vue identifiable.", "argumentation"],
  ["SES", "Financement des entreprises", "Une entreprise finance ses investissements grâce à son épargne et à des emprunts. Ces choix entraînent des conséquences sur son autonomie financière.", "causalite"],
  ["Arts plastiques", "Couleur et contraste", "Une couleur chaude attire le regard alors qu'une couleur froide peut structurer la profondeur d'une image. La comparaison porte sur les effets visuels.", "comparaison"],
  ["SNT", "Protéger ses données", "Le consentement permet de contrôler le partage des données personnelles. Cette protection a des conséquences sur la vie privée des utilisateurs.", "causalite"],
  ["HGGSP", "Frontières et territoires", "Les frontières séparent des territoires mais organisent aussi des échanges. Ces limites peuvent refléter des décisions politiques et des dynamiques historiques.", "geographie"],
  ["EPS", "L'échauffement", "Un échauffement progressif commence par une activité douce puis augmente l'intensité. Chaque étape prépare les muscles à l'effort et aide à limiter les risques.", "protocole"],
  ["ETLV", "Explain a measurement", "The student explains the measurement procedure in English. First, the device is connected, then the collected result is checked against the expected value.", "langue"],
  ["NSI", "Boucles Python", "Un algorithme répète un traitement avec une boucle. La programmation impose de vérifier la condition d'arrêt et l'évolution des variables après chaque itération.", "protocole"],
  ["SVT", "Écosystèmes", "La biodiversité d'un milieu dépend des interactions entre les espèces. Les variations du milieu peuvent avoir des conséquences sur leur répartition.", "causalite"],
  ["STMG", "Organisation du travail", "Une organisation peut répartir des tâches entre ses membres. Le choix de cette répartition influence les modalités de coordination et la circulation des informations.", "analyse"],
  ["STL", "Séparation de mélanges", "Le protocole de séparation commence par le choix du matériel, puis le prélèvement de l'échantillon. L'observation permet de vérifier l'efficacité de la méthode.", "protocole"],
  ["ST2S", "Inégalités de santé", "Les inégalités de santé découlent de facteurs sociaux et territoriaux. L'accès aux soins varie selon les situations et peut entraîner des différences de prise en charge.", "causalite"],
  ["STD2A", "Formes et usages", "Le designer compare deux objets afin de comprendre leurs usages. Les formes sont différentes tandis que les besoins des utilisateurs restent proches.", "comparaison"],
  ["STHR", "Préparer un service", "La procédure de préparation commence par le contrôle du matériel. Ensuite, l'équipe organise les tâches avant l'accueil des clients dans l'établissement.", "protocole"],
  ["S2TMD", "Analyse du mouvement", "L'interprète observe un mouvement et sa relation avec la musique. Il explique les intentions artistiques et repère les caractéristiques de la séquence étudiée.", "analyse"],
  ["STAV", "Gestion des sols", "La qualité des sols dépend des pratiques agricoles. Les amendements et la rotation des cultures peuvent entraîner des effets sur l'équilibre du milieu.", "causalite"],
  ["Grec ancien", "Traduction", "Les terminaisons du grec ancien indiquent la fonction des noms. Le passage proposé permet de comparer plusieurs formes et de traduire une phrase fidèlement.", "langue"],
  ["Économie", "Choix de consommation", "Une décision de consommation peut dépendre du budget disponible. Le changement de prix entraîne parfois une modification des achats des ménages.", "causalite"],
  ["Enseignement scientifique", "Énergie solaire", "Le rayonnement solaire apporte une énergie au système terrestre. L'atmosphère et la surface interagissent et modifient une partie de ce flux.", "analyse"],
  ["Atelier professionnel spécifique", "Ranger un atelier", "Le rangement des outils facilite leur identification et limite les pertes de temps. Le document explique les objectifs de cette organisation concrète.", "analyse"],
] as const;

test("méthode et exercices ancrés dans les 32 contextes et matières — sans contenu inventé", () => {
  assert.equal(sujets.length, 32);
  for (const [matiere, titre, texte, profilAttendu] of sujets) {
    const sources = [{ titre, texte, origine: "Leçon réellement publiée" }];
    const methode = construireMethodePersonnalisee(sources, { titre, matiere });
    assert.equal(methode.strategie, profilAttendu, `${matiere} · ${titre}`);
    assert.equal(methode.baseeSurTexte, true, matiere);
    assert.ok(methode.passageSource && texte.includes(methode.passageSource), matiere);
    assert.equal(methode.etapes.length, 3, matiere);
    assert.ok(methode.etapes.every((e) => e.action.length >= 70), matiere);
    assert.match(methode.autoEvaluation, /sans regarder la leçon/u, matiere);
    assert.equal(methode.provenance, `${titre} · Leçon réellement publiée`);

    const exercices = proposerExercicesDepuisCours(sources, { matiere, limite: 8 });
    assert.equal(exercices.propositions.length, 8, matiere);
    assert.ok(exercices.propositions.every((p) => p.source.includes(titre)), matiere);
    assert.ok(exercices.propositions.some((p) => p.kind === "texte"), matiere);
    assert.ok(exercices.propositions.every((p) => p.extrait.length > 0), matiere);
  }
});

test("histoire-géo : méthode de localisation et questions sur la source, pas de calcul étranger", () => {
  const [matiere, titre, texte] = sujets[0]!;
  const sources = [{ titre, texte }];
  const methode = construireMethodePersonnalisee(sources, { matiere, titre });
  assert.match(methode.etapes[0]!.action, /localise les espaces/u);
  const questions = proposerExercicesDepuisCours(sources, { matiere, limite: 6 }).propositions;
  assert.ok(questions.some((p) => /localise les espaces|acteurs, les flux/u.test(p.enonce)));
  assert.ok(questions.every((p) => !/Pythagore|sinus|Ohm/u.test(p.enonce)));
});

test("chaque nouvelle leçon conserve son sujet et sa source, même dans une même matière", () => {
  const rotterdam = { titre: "Rotterdam", texte: "Le port de Rotterdam concentre les flux maritimes et les activités de transport des marchandises. Son emplacement explique ses fonctions économiques et logistiques." };
  const revolution = { titre: "La Révolution française", texte: "En 1789, la Révolution française ouvre une période de profonds changements politiques. Les nouveaux acteurs contestent les institutions en place." };
  const a = construireMethodePersonnalisee([rotterdam], { titre: rotterdam.titre, matiere: "Histoire-géographie" });
  const b = construireMethodePersonnalisee([revolution], { titre: revolution.titre, matiere: "Histoire-géographie" });
  assert.equal(a.strategie, "geographie");
  assert.equal(b.strategie, "chronologie");
  assert.notDeepEqual(a.etapes, b.etapes);
  assert.ok(!a.passageSource?.includes("Révolution"));
  assert.ok(!b.passageSource?.includes("Rotterdam"));
});

test("une méthode de trigonométrie garde les gestes précis et les contrôles d'unités", () => {
  const texte = "Dans un triangle rectangle, le sinus, le cosinus et la tangente permettent de relier la mesure d'un angle à une longueur. Le choix dépend des côtés connus.";
  const methode = construireMethodePersonnalisee([{ titre: "Trigonométrie", texte }], { titre: "Trigonométrie", matiere: "Mathématiques" });
  assert.match(methode.etapes[0]!.action, /hypoténuse/u);
  assert.match(methode.etapes[1]!.action, /sinus, le cosinus ou la tangente/u);
  assert.match(methode.etapes[2]!.action, /degrés/u);
});

test("le passage cité est celui qui parle vraiment du titre, pas celui d'une autre partie", () => {
  const passages = [
    { titre: "Les ports du monde", texte: "Le premier paragraphe évoque différentes activités humaines sans citer un territoire précis et sert uniquement à introduire les objectifs généraux du chapitre." },
    { titre: "Les ports du monde", texte: "Rotterdam est un grand port européen et son hinterland le relie aux régions économiques du continent. Les flux maritimes alimentent les réseaux de transport." },
  ];
  const methode = construireMethodePersonnalisee(passages, { titre: "Rotterdam et son hinterland", matiere: "Histoire-géographie" });
  assert.match(methode.passageSource ?? "", /Rotterdam est un grand port/u);
});

test("documents scannés ou trop courts : guide de lecture, ni prétendu savoir ni exercice corrigé", () => {
  const sources = [{ titre: "Document PDF", texte: "Image illisible." }];
  const methode = construireMethodePersonnalisee(sources, { titre: "Traités du XXe siècle", matiere: "Histoire" });
  assert.equal(methode.baseeSurTexte, false);
  assert.equal(methode.passageSource, null);
  assert.match(methode.objectif, /pas assez de texte exploitable/u);
  assert.deepEqual(proposerExercicesDepuisCours(sources).propositions, []);
});

test("la stratégie s'appuie sur le passage, pas sur un catalogue fermé de matières", () => {
  assert.equal(strategiePourLecon("Matière inédite", "Observation", "La comparaison des pratiques montre des différences entre plusieurs situations, tandis que leurs objectifs restent voisins."), "comparaison");
  assert.equal(strategiePourLecon("Matière inédite", "Mythes", "Cette légende raconte une aventure dans un univers fictif et décrit les relations entre ses personnages."), "analyse");
  assert.equal(strategiePourLecon("Mathématiques", "La Révolution", "En 1789, la Révolution française entraîne des changements politiques dans la société."), "chronologie");
});
