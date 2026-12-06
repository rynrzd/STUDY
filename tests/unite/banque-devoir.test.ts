import assert from "node:assert/strict";
import test from "node:test";
import { chapitreDuDevoirActualise, chapitreValidePourDevoir, chapitresDuCoursPourDevoir, trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";
import { parcoursPourRessource } from "../../src/lib/banque-parcours.ts";

const histoirePremiere = { id: "cours-histoire", matiere: "Histoire-géographie", classe: "1STI2D2" };
const histoireTerminale = { id: "cours-terminale", matiere: "Histoire-géographie", classe: "TSTI2D2" };
const mathsPremiere = { id: "cours-maths", matiere: "Mathématiques", classe: "1STI2D2" };

test("parcours complet : un professeur d'histoire en première STI2D peut associer Rotterdam à son devoir", () => {
  const chapitre = chapitresDuCoursPourDevoir(histoirePremiere).find((r) => r.id === "geo-tech-1-rotterdam");
  assert.ok(chapitre);
  assert.equal(chapitreValidePourDevoir(histoirePremiere, chapitre.id), true);
  assert.equal(parcoursPourRessource(chapitre.id)?.exercices.length, 10);
});

test("un professeur de maths ne peut pas forger un devoir rattaché à Rotterdam", () => {
  assert.equal(chapitreValidePourDevoir(mathsPremiere, "geo-tech-1-rotterdam"), false);
  assert.ok(chapitresDuCoursPourDevoir(mathsPremiere).every((r) => r.matiere === "Mathématiques"));
});

test("un cours d'histoire en terminale STI2D ne peut pas associer un chapitre de première", () => {
  assert.equal(chapitreValidePourDevoir(histoireTerminale, "geo-tech-1-rotterdam"), false);
  assert.equal(chapitreValidePourDevoir(histoireTerminale, "histoire-tech-t-guerre"), true);
});

test("l'association vide reste toujours possible pour un devoir libre", () => {
  assert.equal(chapitreValidePourDevoir(mathsPremiere, null), true);
  assert.equal(chapitreValidePourDevoir(histoirePremiere, null), true);
  assert.equal(chapitreValidePourDevoir(histoirePremiere, "__inconnu__"), false);
});

test("le professeur garde son texte libre et la banque reconnaît le chapitre seulement si pertinent", () => {
  assert.equal(trouverChapitreDeBanque(histoirePremiere, {
    titre: "Étude de documents du vendredi", chapitre: "Rotterdam et son hinterland", consigne: "Compare les flux de marchandises.",
  }), "geo-tech-1-rotterdam");
  assert.equal(trouverChapitreDeBanque(histoirePremiere, {
    titre: "Étude de documents du vendredi", chapitre: "La Réunion en 2026", consigne: "Étudie l'histoire de ton choix.",
  }), null);
  assert.equal(trouverChapitreDeBanque(mathsPremiere, {
    titre: "Rotterdam", chapitre: "Rotterdam", consigne: "Parle du port.",
  }), null);
});

test("les mots trop larges n'associent pas abusivement une étude de cas à un devoir libre", () => {
  for (const mot of ["Mondialisation", "Colonisation", "Industrialisation", "Port", "Moteur", "Énergie", "Front"]) {
    assert.equal(trouverChapitreDeBanque(histoirePremiere, {
      titre: `Leçon sur ${mot}`, chapitre: "", consigne: "Faire une synthèse personnelle.",
    }), null, `Un seul mot général ne doit pas imposer une ressource : ${mot}`);
  }
  assert.equal(trouverChapitreDeBanque(histoirePremiere, {
    titre: "Le port de Rotterdam et la mondialisation", chapitre: "", consigne: "Comprendre le rôle du port.",
  }), "geo-tech-1-rotterdam");
});

test("un élève de terminale ne reçoit pas une ressource spécifique de première", () => {
  assert.equal(trouverChapitreDeBanque(histoireTerminale, {
    titre: "Rotterdam", chapitre: "Rotterdam", consigne: "Décris ses échanges.",
  }), null);
  assert.equal(trouverChapitreDeBanque(histoireTerminale, {
    titre: "Seconde Guerre mondiale", chapitre: "Seconde Guerre mondiale", consigne: "",
  }), "histoire-tech-t-guerre");
});

test("les devoirs en caractères chinois et grecs retrouvent automatiquement la bonne leçon", () => {
  const chinois = { id: "cours-zh", matiere: "Chinois", classe: "Première générale" };
  const grec = { id: "cours-gr", matiere: "Grec ancien", classe: "Première générale" };
  assert.equal(trouverChapitreDeBanque(chinois, {
    titre: "Lire la date 三月五日", chapitre: "日期", consigne: "Comprendre un horaire en chinois.",
  }), "chinois-nombres-dates");
  assert.equal(trouverChapitreDeBanque(grec, {
    titre: "Traduire ὁ φίλος γράφει", chapitre: "Le nominatif", consigne: "Justifie l'analyse du sujet.",
  }), "grec-ancien-cas");
  assert.equal(trouverChapitreDeBanque(chinois, {
    titre: "Les volcans", chapitre: "", consigne: "Prépare une présentation sur un volcan de ton choix.",
  }), null);
  assert.equal(trouverChapitreDeBanque(grec, {
    titre: "Un portrait littéraire", chapitre: "", consigne: "Décris le personnage principal du texte étudié.",
  }), null);
});

test("le niveau commun filtre aussi les devoirs, même si le libellé historique est ambigu", () => {
  const cours = {id:"cours-commun", matiere:"Histoire-géographie", classe:"STI2D2", niveau:"premiere" as const};
  assert.equal(chapitreValidePourDevoir(cours, "geo-tech-1-rotterdam"), true);
  assert.equal(chapitreValidePourDevoir(cours, "histoire-tech-t-guerre"), false);
  assert.equal(chapitreDuDevoirActualise(cours, "histoire-tech-t-guerre", {titre:"Le port de Rotterdam", chapitre:"", consigne:""}), "geo-tech-1-rotterdam");
  assert.equal(chapitreDuDevoirActualise(cours, "histoire-tech-t-guerre", {titre:"Le sujet absent", chapitre:"", consigne:""}), null);
});
