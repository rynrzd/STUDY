import assert from "node:assert/strict";
import test from "node:test";
import {
  affectationsDeLaBanque, banquesDesCoursSuivis, cleMatiereBanque, contexteDeClasse, niveauDeBanque, ressourcesPour,
} from "../../src/lib/banque-informations.ts";
import { idParcoursAssocie, PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";

test("inscription : histoire-géographie + première STI2D ouvre l'histoire technologique, jamais le français", () => {
  const [banque] = affectationsDeLaBanque(
    ["Histoire-géographie"], [], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }],
  );
  assert.ok(banque);
  assert.equal(banque.matiere, "Histoire-géographie");
  assert.equal(banque.serie, "STI2D");
  assert.equal(banque.voie, "technologique");
  assert.equal(banque.niveau, "premiere");
  const ressources = ressourcesPour(banque);
  assert.ok(ressources.length >= 3);
  assert.ok(ressources.every((r) => r.matiere === "Histoire-géographie"));
  assert.ok(ressources.every((r) => ["technologique", "toutes"].includes(r.voie) || r.voie === "toutes"));
  assert.ok(ressources.every((r) => r.niveau !== "seconde"), "une série technologique identifiée commence en première");
  assert.ok(ressources.every((r) => r.niveau === "premiere"));
  assert.equal(ressources.some((r) => r.titre.includes("Révolution")), true);
});

test("parcours complet : histoire déclarée → classe créée → élève inscrit → banque d'histoire disponible", () => {
  const declarations = ["Histoire-géographie"];
  const profAvantClasse = affectationsDeLaBanque(declarations, [], []);
  assert.equal(profAvantClasse.length, 1);
  assert.equal(profAvantClasse[0]?.origine, "declaration");
  assert.ok(ressourcesPour(profAvantClasse[0]!).every((r) => r.matiere === "Histoire-géographie"));

  const coursProf = [{ id: "histoire-1sti2d2", matiere: "Histoire-géographie", classe: "1STI2D2", enseigne: true }];
  const profApresClasse = affectationsDeLaBanque(declarations, coursProf, []);
  assert.equal(profApresClasse[0]?.coursId, "histoire-1sti2d2");
  assert.equal(profApresClasse[0]?.niveau, "premiere");
  assert.equal(profApresClasse[0]?.serie, "STI2D");

  // `mes_cours` ne renvoie rien avant l'inscription effective en base.
  assert.deepEqual(banquesDesCoursSuivis([]), []);
  const eleveApresInscription = banquesDesCoursSuivis([
    { ...coursProf[0]!, enseigne: false },
  ]);
  assert.equal(eleveApresInscription.length, 1);
  assert.equal(eleveApresInscription[0]?.coursId, "histoire-1sti2d2");
  assert.equal(eleveApresInscription[0]?.cle, profApresClasse[0]?.cle);
  const fichesEleve = ressourcesPour(eleveApresInscription[0]!);
  assert.ok(fichesEleve.length >= 9);
  assert.ok(fichesEleve.every((r) => r.matiere === "Histoire-géographie" && ["technologique", "toutes"].includes(r.voie) && r.niveau === "premiere"));
  assert.ok(fichesEleve.some((r) => r.id === "geo-tech-1-rotterdam"));
  assert.ok(fichesEleve.some((r) => r.id === "histoire-tech-1-premiere-guerre"));

  // Changer le `selection` de l'URL ne crée ni matière ni cours supplémentaire.
  assert.equal(eleveApresInscription.some((b) => b.matiere === "Français"), false);
  assert.deepEqual(banquesDesCoursSuivis([]).map((b) => b.coursId), []);
});

test("les banques de l'élève ne viennent que des cours réellement suivis, pas des cours qu'il enseigne", () => {
  const enseignements = [
    { id: "histoire", matiere: "Histoire-géographie", classe: "1STI2D2", enseigne: false },
    { id: "anglais", matiere: "Anglais", classe: "1STI2D2", enseigne: false },
    { id: "maths-non-suivi", matiere: "Mathématiques", classe: "1STI2D2", enseigne: true },
  ];
  const banques = banquesDesCoursSuivis(enseignements);
  assert.deepEqual(banques.map((b) => b.coursId), ["histoire", "anglais"]);
  assert.ok(ressourcesPour(banques[0]!).every((r) => cleMatiereBanque(r.matiere) === "histoiregeographie"));
  assert.ok(ressourcesPour(banques[1]!).every((r) => cleMatiereBanque(r.matiere) === "anglais"));
});

test("deux groupes d'anglais distincts ne partagent pas artificiellement la même banque", () => {
  const cours = [
    { id: "anglais-groupe-a", matiere: "Anglais", classe: null, enseigne: false },
    { id: "anglais-groupe-b", matiere: "Anglais", classe: null, enseigne: false },
    { id: "anglais-autre", matiere: "Anglais", classe: "1STI2D2", enseigne: false },
  ];
  const banques = banquesDesCoursSuivis(cours);
  assert.equal(banques.length, 3);
  assert.deepEqual(banques.map((b) => b.coursId), cours.map((c) => c.id));
  assert.equal(new Set(banques.map((b) => b.cle)).size, 3);
  assert.ok(banques.every((b) => b.matiere === "Anglais"));
});

test("cinq nouveaux chapitres d'histoire-géographie de première technologique relient leçons et exercices", () => {
  const chapitres = ["histoire-tech-1-1848", "histoire-tech-1-troisieme-republique", "histoire-tech-1-premiere-guerre", "geo-tech-1-espaces-ruraux", "geo-tech-1-chine"];
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }]);
  assert.ok(banque);
  const ressources = ressourcesPour(banque);
  for (const id of chapitres) {
    const ressource = ressources.find((r) => r.id === id);
    assert.ok(ressource, `ressource introuvable pour ${id}`);
    const chapitre = parcoursPourRessource(id);
    assert.ok(chapitre, `parcours introuvable pour ${id}`);
    assert.ok(chapitre.parties.length >= 2);
    assert.ok(chapitre.exercices.length >= 3);
    assert.ok(chapitre.exercices.every((e) => chapitre.parties.some((p) => p.id === e.partieId)));
  }
  const [terminale] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "TSTI2D2", matiere: "Histoire-géographie" }]);
  assert.ok(terminale);
  assert.ok(ressourcesPour(terminale).every((r) => !chapitres.includes(r.id)));
});

test("classes de première et terminale STI2D sont deux banques distinctes", () => {
  const banques = affectationsDeLaBanque(["Histoire-géographie"], [], [
    { classe: "1STI2D2", matiere: "Histoire-géographie" },
    { classe: "TSTI2D2", matiere: "Histoire-géographie" },
  ]);
  assert.equal(banques.length, 2);
  assert.equal(banques[0]?.niveau, "premiere");
  assert.equal(banques[1]?.niveau, "terminale");
  assert.ok(ressourcesPour(banques[0]!).some((r) => r.id.includes("revolution")));
  assert.ok(ressourcesPour(banques[1]!).some((r) => r.id.includes("guerre")));
  assert.equal(ressourcesPour(banques[1]!).some((r) => r.id.includes("revolution")), false);
});

test("une classe STI2D2 non datée n'est pas prise pour une classe de seconde", () => {
  assert.deepEqual(contexteDeClasse("STI2D2"), { niveau: "inconnu", voie: "technologique", serie: "STI2D" });
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "STI2D2", matiere: "Histoire-géographie" }]);
  assert.ok(banque);
  const ressources = ressourcesPour(banque);
  assert.ok(ressources.some((r) => r.niveau === "premiere"));
  assert.ok(ressources.some((r) => r.niveau === "terminale"));
  assert.ok(ressources.every((r) => ["technologique", "toutes"].includes(r.voie)));
});

test("niveau choisi explicitement : STI2D2 devient première, sans ouvrir de matière étrangère", () => {
  const [ambigu] = affectationsDeLaBanque(["Histoire-géographie"], [], [
    { classe: "2sti2d", matiere: "Histoire-géographie" },
  ]);
  assert.ok(ambigu);
  assert.equal(ambigu.niveau, "inconnu", "un numéro de groupe n'est pas une année");
  const selection = niveauDeBanque(ambigu, new Map([[ambigu.cle, "premiere"]]));
  const ressources = ressourcesPour(selection);
  assert.equal(selection.niveau, "premiere");
  assert.ok(ressources.some((r) => r.id === "geo-tech-1-rotterdam"));
  assert.ok(ressources.every((r) => r.matiere === "Histoire-géographie" && (r.niveau === "premiere" || r.niveau === "tous")));
  assert.equal(ambigu.niveau, "inconnu", "la préférence ne mute pas l'affectation de la classe");
  assert.equal(niveauDeBanque(ambigu, new Map([["francais|2sti2d", "terminale"]])).niveau, "inconnu");
});

test("un prof multimatères n'obtient que ses banques déclarées, jamais une matière forgée", () => {
  const banques = affectationsDeLaBanque(["Mathématiques", "Anglais"], [
    { id: "cours-1", matiere: "Français", classe: "Première STI2D", enseigne: true },
    { id: "cours-2", matiere: "Mathématiques", classe: "Première STI2D", enseigne: true },
    { id: "cours-3", matiere: "Anglais", classe: "Première STI2D", enseigne: true },
  ], [{ classe: "Première STI2D", matiere: "Français" }]);
  assert.deepEqual(banques.map((b) => b.matiere), ["Mathématiques", "Anglais"]);
  assert.equal(banques[0]?.coursId, "cours-2");
  assert.ok(banques.every((b) => ressourcesPour(b).every((r) => cleMatiereBanque(r.matiere) === cleMatiereBanque(b.matiere))));
});

test("les cours authentifiés priment sur les souhaits, sans révéler un cours non enseigné", () => {
  const banques = affectationsDeLaBanque(["Histoire-géographie"], [
    { id: "cours-vrai", matiere: "Histoire-géographie", classe: "Première STI2D", enseigne: true },
    { id: "cours-autrui", matiere: "Histoire-géographie", classe: "Terminale STI2D", enseigne: false },
  ], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }]);
  assert.equal(banques.length, 1);
  assert.equal(banques[0]?.origine, "cours");
  assert.equal(banques[0]?.coursId, "cours-vrai");
});

test("sans classe renseignée, une banque disciplinaire est visible sans prétendre connaître la voie", () => {
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], []);
  assert.ok(banque);
  assert.equal(banque.voie, "inconnue");
  assert.ok(ressourcesPour(banque).some((r) => r.id === "geo-tech-1-rotterdam"));
  assert.ok(ressourcesPour(banque).every((r) => r.matiere === "Histoire-géographie"));
});

test("la recherche reste confinée à la discipline et au programme sélectionnés", () => {
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }]);
  assert.ok(banque);
  assert.deepEqual(ressourcesPour(banque, "ROTTERDAM").map((r) => r.id), ["geo-tech-1-rotterdam", "geo-tech-1-production", "atelier-cartographie"]);
  assert.deepEqual(ressourcesPour(banque, "PWM"), []);
  assert.equal(ressourcesPour(banque, "hinterland port")[0]?.id, "geo-tech-1-rotterdam");
});

test("Rotterdam comporte une vraie leçon en plusieurs parties et dix exercices corrigés", () => {
  const parcours = parcoursPourRessource("geo-tech-1-rotterdam");
  assert.ok(parcours);
  assert.equal(parcours.parties.length, 4);
  assert.equal(parcours.exercices.length, 10);
  assert.ok(parcours.exercices.every((e) => parcours.parties.some((p) => p.id === e.partieId)));
  assert.ok(parcours.exercices.every((e) => e.correction.length > 35 && e.indice.length > 10));
  assert.ok(parcours.exercices.some((e) => e.type === "qcm"));
  assert.ok(parcours.exercices.some((e) => e.type === "redaction"));
});

test("tous les chapitres détaillés ont des exercices cohérents et des corrections disponibles", () => {
  assert.ok(PARCOURS_BANQUE.length >= 8);
  const ids = new Set<string>();
  for (const parcours of PARCOURS_BANQUE) {
    assert.ok(!ids.has(parcours.ressourceId), `chapitre dupliqué : ${parcours.ressourceId}`);
    ids.add(parcours.ressourceId);
    assert.ok(parcours.parties.length >= 2 && parcours.exercices.length >= 3);
    for (const exercice of parcours.exercices) {
      assert.ok(parcours.parties.some((p) => p.id === exercice.partieId), `${exercice.id} sans leçon correspondante`);
      assert.ok(exercice.correction.length > 30, `${exercice.id} sans correction détaillée`);
      if (exercice.type === "qcm") assert.ok(exercice.choix && exercice.bonneReponse !== undefined && exercice.choix[exercice.bonneReponse]);
    }
  }
});

test("la leçon et les exercices d'une séance de Rotterdam se retrouvent dans les deux sens", () => {
  const [histoire] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "1STI2D2", matiere: "Histoire-géographie" }]);
  assert.ok(histoire);
  const autorisees = ressourcesPour(histoire).map((r) => r.id);
  assert.equal(idParcoursAssocie(autorisees, "Le port de Rotterdam", "Mondialisation"), "geo-tech-1-rotterdam");
  assert.equal(idParcoursAssocie(autorisees, "Les ports", "", ["hinterland", "Rotterdam"]), "geo-tech-1-rotterdam");
  assert.equal(idParcoursAssocie(autorisees, "Séquence sans mot-clé", ""), null);
});

test("l'association pédagogique refuse un chapitre d'une autre matière ou niveau", () => {
  const [maths] = affectationsDeLaBanque(["Mathématiques"], [], [{ classe: "1STI2D2", matiere: "Mathématiques" }]);
  const [terminale] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "TSTI2D2", matiere: "Histoire-géographie" }]);
  assert.ok(maths && terminale);
  assert.equal(idParcoursAssocie(ressourcesPour(maths).map((r) => r.id), "Rotterdam", ""), null);
  assert.equal(idParcoursAssocie(ressourcesPour(terminale).map((r) => r.id), "Rotterdam", ""), null);
});

test("l'anglais en STI2D reçoit des méthodes d'anglais et d'ETLV, jamais de français", () => {
  const [banque] = affectationsDeLaBanque(["Anglais"], [], [{ classe: "Terminale STI2D", matiere: "Anglais" }]);
  assert.ok(banque);
  const ressources = ressourcesPour(banque);
  assert.ok(ressources.some((r) => r.id === "anglais-tech-systeme"));
  assert.ok(ressources.every((r) => r.matiere === "Anglais"));
});

test("le français en première générale ou technologique garde seulement les méthodes de français", () => {
  for (const classe of ["Première générale", "Première STI2D"]) {
    const [banque] = affectationsDeLaBanque(["Français"], [], [{ classe, matiere: "Français" }]);
    assert.ok(banque);
    const fiches = ressourcesPour(banque);
    assert.ok(fiches.every(r => r.matiere === "Français" && (r.niveau === "premiere" || r.niveau === "tous")));
    for (const id of ["francais-1-argumenter", "francais-1-commentaire", "francais-1-poesie", "francais-1-figures-styles", "fr-1-oral-explication", "fr-1-grammaire-subordination"]) {
      assert.ok(fiches.some(r => r.id === id), id);
    }
    assert.equal(fiches.some(r => r.id === "fr-1-dissertation"), classe === "Première générale", "dissertation : épreuve de la voie générale");
  }
});

test("les niveaux communs priment sur les préférences privées de la banque", () => {
  const [initiale] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "STI2D2", matiere: "Histoire-géographie" }]);
  assert.ok(initiale);
  const commun = { ...initiale, niveau: "premiere" as const, niveauCommun: true };
  const retenu = niveauDeBanque(commun, new Map([[commun.cle, "terminale"]]));
  assert.equal(retenu.niveau, "premiere");
  assert.ok(ressourcesPour(retenu).some((r) => r.id === "geo-tech-1-rotterdam"));
  assert.ok(ressourcesPour(retenu).every((r) => r.niveau !== "terminale"));
});

test("les classes abrégées générales et toutes les séries technologiques gardent leur niveau", () => {
  assert.deepEqual(contexteDeClasse("1G2"), { niveau: "premiere", voie: "generale", serie: null });
  assert.deepEqual(contexteDeClasse("TG1"), { niveau: "terminale", voie: "generale", serie: null });
  for (const serie of ["STI2D", "STMG", "STL", "ST2S", "STD2A", "STHR", "S2TMD", "STAV"]) {
    assert.equal(contexteDeClasse("1" + serie + "2").niveau, "premiere", serie);
    assert.equal(contexteDeClasse("T" + serie + "2").niveau, "terminale", serie);
    assert.equal(contexteDeClasse(serie + "2").niveau, "inconnu", serie);
  }
});
