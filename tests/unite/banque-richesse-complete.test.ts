import assert from "node:assert/strict";
import test from "node:test";
import { MATIERES_PROFESSEUR } from "../../src/lib/matieres-professeur.ts";
import {
  affectationsDeLaBanque, cleMatiereBanque, ressourcesPour, RESSOURCES_BANQUE,
  type RessourceInformation,
} from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, idParcoursAssocie, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { chapitresDuCoursPourDevoir, trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";

const fiches = new Map(RESSOURCES_BANQUE.map((fiche) => [fiche.id, fiche]));

function classeCorrespondante(fiche: RessourceInformation): string {
  const niveau = fiche.niveau === "terminale" ? "Terminale" : fiche.niveau === "seconde" ? "Seconde" : "Première";
  const section = fiche.serie ?? (fiche.voie === "technologique" ? "STI2D" : "générale");
  return `${niveau} ${section}`;
}

test("les 32 matières enseignables ont chacune une véritable leçon et ses exercices", () => {
  assert.equal(MATIERES_PROFESSEUR.length, 32);
  assert.equal(new Set(RESSOURCES_BANQUE.map((fiche) => fiche.id)).size, RESSOURCES_BANQUE.length);
  assert.equal(new Set(PARCOURS_BANQUE.map((chapitre) => chapitre.ressourceId)).size, PARCOURS_BANQUE.length);
  assert.equal(PARCOURS_BANQUE.length, RESSOURCES_BANQUE.length, "aucune fiche sans chapitre détaillé");
  assert.ok(RESSOURCES_BANQUE.length >= 327, "la banque doit conserver les contenus ajoutés");

  for (const matiere of MATIERES_PROFESSEUR) {
    const disponibles = RESSOURCES_BANQUE.filter((fiche) => cleMatiereBanque(fiche.matiere) === cleMatiereBanque(matiere));
    assert.ok(disponibles.length >= 10, `${matiere} doit disposer d’au moins dix chapitres distincts`);
    assert.ok(disponibles.every((fiche) => parcoursPourRessource(fiche.id)), `${matiere} contient un résumé sans chapitre`);
  }
});

test("chaque chapitre a un vrai corps de cours et trois niveaux d'exercices corrigés", () => {
  const exercicesGlobaux = new Set<string>();
  let total = 0;
  for (const chapitre of PARCOURS_BANQUE) {
    assert.ok(fiches.has(chapitre.ressourceId), `${chapitre.ressourceId} n'a pas de fiche mère`);
    assert.ok(chapitre.objectifs.length >= 3, chapitre.ressourceId);
    assert.ok(chapitre.parties.length >= 2, chapitre.ressourceId);
    assert.ok(chapitre.vocabulaire.length >= 2, chapitre.ressourceId);
    assert.ok(chapitre.precisionSource.length >= 40, chapitre.ressourceId);

    const parties = new Set<string>();
    for (const partie of chapitre.parties) {
      assert.equal(parties.has(partie.id), false, `${chapitre.ressourceId}: partie dupliquée ${partie.id}`);
      parties.add(partie.id);
      assert.ok(partie.titre.length > 10, partie.id);
      assert.ok(partie.paragraphes.length >= 2 && partie.paragraphes.every((p) => p.length >= 95), chapitre.ressourceId);
    }
    assert.ok(chapitre.exercices.length >= 3, chapitre.ressourceId);
    for (const niveau of ["Découvrir", "Appliquer", "Approfondir"] as const) {
      assert.ok(chapitre.exercices.some((exo) => exo.niveau === niveau), `${chapitre.ressourceId}: manque ${niveau}`);
    }
    for (const exercice of chapitre.exercices) {
      assert.equal(exercicesGlobaux.has(exercice.id), false, `exercice dupliqué : ${exercice.id}`);
      exercicesGlobaux.add(exercice.id);
      assert.ok(parties.has(exercice.partieId), `${chapitre.ressourceId}: exercice non lié à une leçon`);
      assert.ok(exercice.enonce.length >= 25, exercice.id);
      assert.ok(exercice.indice.length >= 20, exercice.id);
      assert.ok(exercice.correction.length >= 45, exercice.id);
      if (exercice.type === "qcm") {
        assert.ok(exercice.choix && exercice.choix.length >= 3, exercice.id);
        assert.ok(exercice.bonneReponse !== undefined && exercice.choix[exercice.bonneReponse], exercice.id);
        assert.equal(new Set(exercice.choix).size, exercice.choix.length, exercice.id);
      }
      total++;
    }
  }
  assert.ok(total >= 1028, `seulement ${total} exercices`);
});

test("chaque fiche est accessible dans son enseignement, sans ressources d'une autre discipline", () => {
  for (const fiche of RESSOURCES_BANQUE) {
    const classe = classeCorrespondante(fiche);
    const affectations = affectationsDeLaBanque([fiche.matiere], [
      { id: `cours-${fiche.id}`, matiere: fiche.matiere, classe, enseigne: true },
    ], []);
    assert.ok(affectations[0], fiche.id);
    const ressources = ressourcesPour(affectations[0]);
    assert.ok(ressources.some((ressource) => ressource.id === fiche.id), `${fiche.id} non visible en ${classe}`);
    assert.ok(ressources.every((ressource) => cleMatiereBanque(ressource.matiere) === cleMatiereBanque(fiche.matiere)), fiche.id);

    const autre = fiche.matiere === "Français" ? "Mathématiques" : "Français";
    const [classeAutre] = affectationsDeLaBanque([autre], [{ id: `autre-${fiche.id}`, matiere: autre, classe, enseigne: true }], []);
    assert.ok(classeAutre && !ressourcesPour(classeAutre).some((ressource) => ressource.id === fiche.id), fiche.id);
  }
});

test("les sources sont identifiées sans faire passer les contenus éditoriaux pour des extraits officiels", () => {
  for (const fiche of RESSOURCES_BANQUE) {
    assert.equal(new URL(fiche.source).hostname, "eduscol.education.gouv.fr", fiche.id);
    assert.ok(fiche.sourceTitre.startsWith("Éduscol"), fiche.id);
    assert.ok(fiche.resume.length >= 55 && fiche.points.length >= 3, fiche.id);
    assert.ok(fiche.question.trim() && fiche.reponse.trim(), fiche.id);
  }
});

test("chercher en chinois ou en grec conserve les caractères et retrouve le bon chapitre", () => {
  const [chinois] = affectationsDeLaBanque(["Chinois"], [
    { id: "cours-zh", matiere: "Chinois", classe: "Première générale", enseigne: true },
  ], []);
  const [grec] = affectationsDeLaBanque(["Grec ancien"], [
    { id: "cours-gr", matiere: "Grec ancien", classe: "Première générale", enseigne: true },
  ], []);
  assert.ok(chinois && grec);
  assert.ok(ressourcesPour(chinois, "明天").some((fiche) => fiche.id === "chinois-document"));
  assert.equal(ressourcesPour(chinois, "λόγος").length, 0);
  assert.ok(ressourcesPour(grec, "λόγος").some((fiche) => fiche.id === "grec-ancien-alphabet"));
  assert.equal(idParcoursAssocie(["chinois-document"], "明天八点我们在学校见面", null), "chinois-document");
  assert.equal(idParcoursAssocie(["grec-ancien-alphabet"], "Analyser λόγος en grec ancien", null), "grec-ancien-alphabet");
});

test("les recherches usuelles donnent un vrai chapitre sur la bonne matière et le bon niveau", () => {
  const cas = [
    ["Histoire-géographie", "Première STI2D", "Rotterdam", "geo-tech-1-rotterdam"],
    ["Mathématiques", "Première STI2D", "trigonométrie", "maths-trigonometrie"],
    ["Français", "Première STI2D", "commentaire", "francais-1-commentaire"],
    ["Anglais", "Première STI2D", "sensor", "anglais-tech-systeme"],
    ["STI2D", "Première STI2D", "PWM", "sti2d-pwm"],
    ["Économie-gestion", "Première STMG", "marché", "eco-gestion-stmg-marche"],
    ["ETLV", "Terminale STI2D", "technical presentation", "etlv-systeme"],
  ] as const;
  for (const [matiere, classe, recherche, attendu] of cas) {
    const [banque] = affectationsDeLaBanque([matiere], [
      { id: `cours-${attendu}`, matiere, classe, enseigne: true },
    ], []);
    assert.ok(banque, matiere);
    assert.ok(ressourcesPour(banque, recherche).some((fiche) => fiche.id === attendu), `${matiere}: ${recherche}`);
  }
});

test("14 titres rédigés naturellement par un professeur retrouvent le deuxième chapitre de chaque discipline", () => {
  const sujets = [
    ["LLCER", "Voix narratives et narrateur", "llcer-voix-recits"],
    ["Italien", "Exercices sur le passato prossimo", "italien-passato-prossimo"],
    ["Chinois", "La date 三月五日", "chinois-nombres-dates"],
    ["Latin", "Conjugaison des verbes au présent", "latin-verbes-present"],
    ["Grec ancien", "Le nominatif en grec ancien", "grec-ancien-cas"],
    ["Sciences de l'ingénieur", "Modéliser un capteur de distance", "si-modelisation"],
    ["ETLV", "Présenter les mesures en anglais", "etlv-donnees"],
    ["EPS", "Se démarquer en sports collectifs", "eps-sports-collectifs"],
    ["Technologie", "Les capteurs et actionneurs", "technologie-capteurs"],
    ["Économie-gestion", "Calcul des coûts fixes et coûts variables", "eco-gestion-couts"],
    ["Architecture et construction", "Traction et compression des structures", "ac-sti2d-efforts"],
    ["Énergies et environnement", "Calcul autonomie batterie et stockage", "ee-sti2d-stockage"],
    ["Innovation technologique et éco-conception", "Réparabilité d'un objet démontable", "itec-sti2d-reparabilite"],
    ["Systèmes d'information et numérique", "Transmission réseau et protocole", "sin-sti2d-reseaux"],
  ] as const;
  for (const [matiere, titre, attendu] of sujets) {
    const autorises = RESSOURCES_BANQUE.filter((fiche) => cleMatiereBanque(fiche.matiere) === cleMatiereBanque(matiere)).map((fiche) => fiche.id);
    assert.equal(idParcoursAssocie(autorises, titre, null), attendu, `${matiere}: ${titre}`);
  }
});

test("les titres sans chapitre identifié ne forcent pas une leçon sans rapport", () => {
  const maths = RESSOURCES_BANQUE.filter((fiche) => cleMatiereBanque(fiche.matiere) === "mathematiques").map((fiche) => fiche.id);
  const italien = RESSOURCES_BANQUE.filter((fiche) => fiche.matiere === "Italien").map((fiche) => fiche.id);
  assert.equal(idParcoursAssocie(maths, "Lecture du roman de science-fiction", null), null);
  assert.equal(idParcoursAssocie(italien, "Les volcans du Vésuve", null), null);
});

test("12 nouvelles notions retrouvent automatiquement leur leçon depuis un devoir libre", () => {
  const exemples = [
    ["Espagnol", "Première générale", "Indefinido et imperfecto", "espagnol-passes"],
    ["Allemand", "Première générale", "Une sortie au Perfekt", "allemand-perfekt"],
    ["SES", "Première générale", "Autofinancement ou emprunt pour investir", "ses-financement"],
    ["NSI", "Première générale", "Les boucles Python avec range", "nsi-boucles-tests"],
    ["Philosophie", "Terminale générale", "Opinion et vérité, la preuve", "philo-verite-preuve"],
    ["SNT", "Seconde générale", "Réseaux sociaux et graphes", "snt-reseaux-sociaux"],
    ["HGGSP", "Première générale", "Les frontières et la souveraineté", "hggsp-frontieres"],
    ["EPS", "Première générale", "Échauffement progressif avant effort", "eps-echauffement"],
    ["Arts", "Première générale", "Contrastes et couleurs complémentaires", "arts-contrastes"],
    ["Sciences de l'ingénieur", "Première générale", "Boucle fermée et asservissement", "si-boucle-fermee"],
    ["STI2D", "Première STI2D", "Régulation moteur PWM en boucle fermée", "sti2d-boucle-regulation"],
    ["ETLV", "Terminale STI2D", "Explain the technical test procedure", "etlv-protocole-essai"],
  ] as const;
  for (const [matiere, classe, titre, attendu] of exemples) {
    const cours = { id: `cours-${attendu}`, matiere, classe };
    assert.ok(chapitresDuCoursPourDevoir(cours).some((r) => r.id === attendu), `${matiere}: accès au chapitre`);
    assert.equal(trouverChapitreDeBanque(cours, { titre, chapitre: "", consigne: "Faire une activité sur le sujet étudié en classe." }), attendu, `${matiere}: ${titre}`);
    const contenu = parcoursPourRessource(attendu);
    assert.ok(contenu && contenu.exercices.length >= 3 && contenu.parties.length >= 2, attendu);
    if (attendu === "nsi-boucles-tests") assert.ok(contenu.exercices.length >= 10, attendu);
  }
});
