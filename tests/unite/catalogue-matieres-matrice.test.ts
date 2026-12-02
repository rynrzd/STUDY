import assert from "node:assert/strict";
import test from "node:test";
import {
  affectationsDeLaBanque, banquesDesCoursSuivis, cleMatiereBanque, contexteDeClasse,
  ressourcesPour, RESSOURCES_BANQUE,
} from "../../src/lib/banque-informations.ts";
import { idParcoursAssocie, PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";

/**
 * Matrice réellement croisée : 17 disciplines × 8 contextes de classe × 10
 * sujets recherchés. La liste blanche des ressources ne dépend jamais du
 * terme tapé dans l'URL : l'élève ne reçoit que sa matière, son niveau et sa
 * voie quand ces informations sont connues.
 *
 * Ces tests évaluent le filtrage local ; les droits sur les données privées
 * sont vérifiés séparément dans la suite SQL/RLS du projet.
 */
const MATIERES = [
  "Histoire-géographie", "Mathématiques", "Physique-chimie", "Français", "Anglais", "STI2D",
  "SVT", "NSI", "SES", "Philosophie", "Espagnol", "Allemand", "Sciences de l'ingénieur",
  "ETLV", "EPS", "Arts plastiques", "HGGSP",
] as const;

const CLASSES = [
  "2nde générale", "Première générale", "Terminale générale", "2nde GT",
  "Première STI2D", "Terminale STI2D", "STI2D2", "Première STMG",
] as const;

const RECHERCHES = [
  "", "ROTTERDAM", "trigonométrie", "biodiversité", "algorithme",
  "marché", "philosophie", "système", "document", "moteur",
] as const;

for (const matiere of MATIERES) {
  for (const classe of CLASSES) {
    for (const recherche of RECHERCHES) {
      test(`banque cloisonnée : ${matiere} / ${classe} / ${recherche || "toutes les fiches"}`, () => {
        const [prof] = affectationsDeLaBanque(
          [matiere], [{ id: "cours-1", matiere, classe, enseigne: true }], [],
        );
        assert.ok(prof, "le professeur affecté doit voir son enseignement");
        const coursSuivi = { id: "cours-1", matiere, classe, enseigne: false };
        const [eleve] = banquesDesCoursSuivis([coursSuivi]);
        assert.ok(eleve, "l'élève inscrit doit avoir sa banque");
        assert.equal(eleve.coursId, "cours-1");
        assert.equal(eleve.cle, prof.cle);
        const trouves = ressourcesPour(eleve, recherche);
        const contexte = contexteDeClasse(classe);
        for (const fiche of trouves) {
          assert.equal(cleMatiereBanque(fiche.matiere), cleMatiereBanque(matiere));
          if (contexte.niveau !== "inconnu" && fiche.niveau !== "tous") {
            assert.equal(fiche.niveau, contexte.niveau);
          }
          if (contexte.voie !== "inconnue" && fiche.voie !== "toutes") {
            assert.equal(fiche.voie, contexte.voie);
          }
          if (contexte.serie && fiche.serie) assert.equal(fiche.serie, contexte.serie);
        }
        assert.deepEqual(ressourcesPour(eleve, recherche), trouves, "la recherche doit être stable");
        assert.deepEqual(banquesDesCoursSuivis([{ ...coursSuivi, enseigne: true }]), []);
      });
    }
  }
}

test("le catalogue couvre plusieurs familles disciplinaires avec une source publique par fiche", () => {
  assert.ok(RESSOURCES_BANQUE.length >= 45);
  assert.ok(new Set(RESSOURCES_BANQUE.map((r) => cleMatiereBanque(r.matiere))).size >= 15);
  const ids = new Set<string>();
  for (const fiche of RESSOURCES_BANQUE) {
    assert.ok(!ids.has(fiche.id), `identifiant dupliqué : ${fiche.id}`);
    ids.add(fiche.id);
    assert.ok(fiche.resume.length >= 35 && fiche.points.length >= 3);
    assert.ok(fiche.points.every((p) => p.length >= 20),
      `${fiche.id} : objectifs insuffisants ${JSON.stringify(fiche.points.filter((p) => p.length < 20))}`);
    assert.ok(fiche.question.length >= 15 && fiche.reponse.length >= 3, `question ou réponse insuffisante : ${fiche.id}`);
    assert.ok(new URL(fiche.source).hostname.endsWith("eduscol.education.gouv.fr"));
    assert.ok(fiche.sourceTitre.startsWith("Éduscol"));
  }
});

test("les références SNT pointent vers la page institutionnelle du programme de seconde", () => {
  for (const fiche of RESSOURCES_BANQUE.filter((r) => cleMatiereBanque(r.matiere) === "snt")) {
    assert.equal(fiche.source, "https://eduscol.education.gouv.fr/5841/programmes-et-ressources-en-sciences-numeriques-et-technologie-voie-gt", fiche.id);
  }
});

test("les enseignements spécifiques de STI2D restent rattachés à la terminale", () => {
  for (const matiere of ["Architecture et construction", "Énergies et environnement", "Innovation technologique et éco-conception", "Systèmes d'information et numérique"]) {
    const fiches = RESSOURCES_BANQUE.filter((r) => cleMatiereBanque(r.matiere) === cleMatiereBanque(matiere));
    assert.ok(fiches.length >= 10);
    assert.ok(fiches.every((r) => r.niveau === "terminale" && r.serie === "STI2D"), matiere);
    const [premiere] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Première STI2D" }]);
    assert.ok(premiere);
    assert.deepEqual(ressourcesPour(premiere), [], matiere);
  }
});

test("les huit nouvelles leçons complètes possèdent des exercices reliés à leurs parties", () => {
  const nouveaux = [
    "maths-trigonometrie", "nsi-algorithmique", "svt-biodiversite", "ses-marche",
    "pc-ohm", "philo-dissertation", "espagnol-document", "allemand-document",
  ];
  for (const id of nouveaux) {
    const fiche = RESSOURCES_BANQUE.find((r) => r.id === id);
    const parcours = parcoursPourRessource(id);
    assert.ok(fiche && parcours);
    assert.ok(parcours.parties.length >= 2 && parcours.exercices.length >= 3);
    assert.ok(parcours.exercices.some((e) => e.type === "qcm"));
    assert.ok(parcours.exercices.some((e) => e.type !== "qcm"));
    assert.ok(parcours.exercices.every((e) => parcours.parties.some((p) => p.id === e.partieId)));
    assert.ok(parcours.exercices.every((e) => e.correction.length >= 35 && e.indice.length >= 10));
    assert.ok(parcours.exercices.filter((e) => e.type === "qcm").every((e) =>
      e.choix && e.bonneReponse !== undefined && e.bonneReponse >= 0 && e.bonneReponse < e.choix.length));
  }
  assert.equal(new Set(PARCOURS_BANQUE.map((p) => p.ressourceId)).size, PARCOURS_BANQUE.length);
});

test("les matières de spécialité n'apparaissent pas dans une autre voie", () => {
  const specialisees = ["NSI", "SES", "Sciences de l'ingénieur", "HGGSP"];
  for (const matiere of specialisees) {
    const [technologique] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Première STI2D" }]);
    const [generale] = affectationsDeLaBanque([matiere], [], [{ matiere, classe: "Première générale" }]);
    assert.ok(technologique && generale);
    assert.equal(ressourcesPour(technologique).length, 0, `ressources générales dans ${matiere}/STI2D`);
    assert.ok(ressourcesPour(generale).length >= 1, `${matiere} doit avoir au moins une fiche générale`);
  }
});

test("chaque discipline supplémentaire possède une recherche positive sur un sujet précis et compatible", () => {
  const chemins = [
    ["Mathématiques", "Première STI2D", "trigonométrie", "maths-trigonometrie"],
    ["Mathématiques", "Première générale", "affines", "maths-fonctions-affines"],
    ["Physique-chimie", "Première STI2D", "ohm", "pc-ohm"],
    ["Physique-chimie", "Terminale générale", "fréquence", "pc-periode-frequence"],
    ["SVT", "2nde générale", "biodiversité", "svt-biodiversite"],
    ["NSI", "Première générale", "algorithmique", "nsi-algorithmique"],
    ["SES", "Première générale", "marché concurrentiel", "ses-marche"],
    ["Philosophie", "Terminale STI2D", "dissertation", "philo-dissertation"],
    ["Espagnol", "Première STI2D", "comprender", "espagnol-document"],
    ["Allemand", "Première générale", "begründen", "allemand-argumenter"],
    ["Sciences de l'ingénieur", "Première générale", "simulation", "si-demarche"],
    ["ETLV", "Première STI2D", "projet technologique", "etlv-systeme"],
    ["EPS", "2nde générale", "entraînement", "eps-effort"],
    ["Arts plastiques", "Première générale", "cadrage", "arts-composition"],
    ["HGGSP", "Terminale générale", "environnement", "hggsp-environnement"],
  ] as const;
  for (const [matiere, classe, recherche, attendu] of chemins) {
    const [banque] = affectationsDeLaBanque([matiere], [], [{ matiere, classe }]);
    assert.ok(banque);
    assert.ok(ressourcesPour(banque, recherche).some((r) => r.id === attendu), `${matiere} / ${recherche}`);
  }
});

test("la philosophie de terminale ne fuit pas en première et les ressources de SVT respectent leur niveau", () => {
  for (const matiere of ["Philosophie", "SVT"]) {
    for (const classe of ["2nde générale", "Première générale", "Terminale générale"]) {
      const [banque] = affectationsDeLaBanque([matiere], [], [{ matiere, classe }]);
      assert.ok(banque);
      const fiches = ressourcesPour(banque);
      if (matiere === "Philosophie") assert.equal(fiches.length > 0, classe === "Terminale générale");
      else {
        assert.ok(fiches.length > 0, `des ressources SVT existent pour ${classe}`);
        assert.ok(fiches.every((fiche) => fiche.niveau === "tous" || fiche.niveau === (
          classe === "2nde générale" ? "seconde" : classe === "Première générale" ? "premiere" : "terminale"
        )));
      }
    }
  }
});

test("alias écrits par de vrais professeurs donnent la même banque, sans fusionner les autres matières", () => {
  const groupes = [
    ["Histoire", "Histoire-géographie", "HG", "Histoire et géographie", "Géographie"],
    ["Maths", "Mathématique", "Mathématiques"],
    ["Physique", "Chimie", "Physique et chimie", "P-C", "Physique-chimie"],
    ["SVT", "Sciences de la vie et de la Terre"],
    ["NSI", "Numérique et sciences informatiques"],
    ["SES", "Sciences économiques et sociales"],
    ["SI", "Sciences de l'ingénieur"],
    ["EPS", "Éducation physique et sportive"],
    ["HGGSP", "Histoire-géographie, géopolitique et sciences politiques"],
    ["ETLV", "Enseignement technologique en langue vivante"],
  ];
  for (const alias of groupes) {
    const canonique = cleMatiereBanque(alias[0]!);
    assert.ok(alias.every((nom) => cleMatiereBanque(nom) === canonique), alias.join(", "));
  }
  assert.notEqual(cleMatiereBanque("Histoire-géographie"), cleMatiereBanque("Français"));
  assert.notEqual(cleMatiereBanque("Anglais"), cleMatiereBanque("ETLV"));
  assert.notEqual(cleMatiereBanque("Mathématiques"), cleMatiereBanque("Physique-chimie"));
});

test("un thème trop large n'attribue pas la leçon de Rotterdam par erreur", () => {
  const [premiere] = affectationsDeLaBanque(["Histoire-géographie"], [], [
    { matiere: "Histoire-géographie", classe: "1STI2D2" },
  ]);
  assert.ok(premiere);
  const autorisees = ressourcesPour(premiere).map((r) => r.id);
  assert.equal(idParcoursAssocie(autorisees, "La mondialisation", ""), null);
  assert.equal(idParcoursAssocie(autorisees, "Les ports et la mondialisation", ""), null);
  assert.equal(idParcoursAssocie(autorisees, "Le port de Rotterdam", "Mondialisation"), "geo-tech-1-rotterdam");
  assert.equal(idParcoursAssocie(autorisees, "Les ports", "", ["hinterland", "Rotterdam"]), "geo-tech-1-rotterdam");
  assert.equal(idParcoursAssocie(autorisees, "La Chine et les échanges", ""), "geo-tech-1-chine");
});

test("un chapitre exact de terminale reste accessible sans capturer les classes de première", () => {
  const [terminale] = affectationsDeLaBanque(["Histoire-géographie"], [], [
    { matiere: "Histoire-géographie", classe: "TSTI2D2" },
  ]);
  assert.ok(terminale);
  const autorisees = ressourcesPour(terminale).map((r) => r.id);
  assert.equal(idParcoursAssocie(autorisees, "Mondialisation", null), "geo-tech-t-mondialisation");
  assert.equal(idParcoursAssocie(autorisees, "Rotterdam", null), null);
});
