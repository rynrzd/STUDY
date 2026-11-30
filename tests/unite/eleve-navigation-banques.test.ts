import assert from "node:assert/strict";
import test from "node:test";
import { banquesDesCoursSuivis } from "../../src/lib/banque-informations.ts";
import {
  choisirBanqueAutorisee, devoirsDuCoursDansLaBanque, lienBanque, lienFicheBanque,
} from "../../src/lib/banque-navigation.ts";

/**
 * 1 200 scénarios de cours homonymes : une matière, une classe, plusieurs
 * groupes d'élèves, une URL exacte et des devoirs privés par groupe.
 * Ce sont des contrôles unitaires des liens et du filtrage de l'écran ; les
 * autorisations SQL/RLS restent vérifiées séparément par les tests DB.
 */
const MATIERES = [
  "Mathématiques", "Histoire-géographie", "Français", "Anglais", "Espagnol",
  "Allemand", "Philosophie", "SES", "NSI", "Physique-chimie", "SVT", "STI2D",
  "ETLV", "I2D", "Innovation technologique", "EPS", "Arts plastiques",
  "Droit et économie", "Enseignement scientifique", "Éducation musicale",
] as const;
const SUJETS = [
  ["Identités remarquables", "Algèbre", "Développer un produit de deux binômes.", "identites remarquables"],
  ["Rotterdam et la mondialisation", "Littoralisation", "Analyser les échanges portuaires.", "rotterdam mondialisation"],
  ["La métaphore en poésie", "Figures de style", "Identifier les comparaisons implicites.", "metaphore poesie"],
  ["The Industrial Revolution", "History and society", "Explain the changes in work.", "industrial revolution"],
  ["La migración en Europa", "Sociedad", "Describir el desplazamiento de población.", "migracion europa"],
  ["Die Energiewende", "Umwelt", "Beschreibe eine erneuerbare Energie.", "energiewende"],
  ["Le libre arbitre", "Liberté", "Discuter la responsabilité individuelle.", "libre arbitre"],
  ["La socialisation primaire", "Sociologie", "Analyser les rôles de la famille et de l'école.", "socialisation primaire"],
  ["La récursivité", "Programmation", "Expliquer le cas de base d'un algorithme.", "recursivite"],
  ["Les transformations chimiques", "Réactions", "Équilibrer une équation de réaction.", "transformations chimiques"],
  ["La photosynthèse", "Métabolisme", "Décrire le rôle de la lumière.", "photosynthese"],
  ["La chaîne d'énergie", "Systèmes", "Identifier les fonctions d'une chaîne technique.", "chaine energie"],
  ["Sustainable engineering", "English for technology", "Explain lifecycle impacts.", "sustainable engineering"],
  ["L'innovation technologique", "Conception", "Comparer deux solutions techniques.", "innovation technologique"],
  ["L'écoconception", "Développement durable", "Évaluer un matériau et son impact.", "ecoconception"],
  ["L'endurance cardiovasculaire", "Entraînement", "Construire une séance d'endurance.", "endurance cardiovasculaire"],
  ["La perspective linéaire", "Dessin", "Dessiner un espace avec un point de fuite.", "perspective lineaire"],
  ["Le contrat de travail", "Droit", "Distinguer les obligations des parties.", "contrat travail"],
  ["Le climat et les océans", "Climatologie", "Expliquer les échanges thermiques.", "climat oceans"],
  ["L'accord de dominante", "Harmonie", "Identifier la résolution d'un accord.", "accord dominante"],
] as const;
const CLASSES = [
  "1STI2D1", "1STI2D2", "TSTI2D", "2nde 1", "1G1", "TG2", "TSTMG 1",
  "1STL", "Première B", "groupe A",
] as const;
const GROUPES = ["A", "B", "C", "D", "E", "F"] as const;

for (const [matiereIndex, matiere] of MATIERES.entries()) {
  for (const [classeIndex, classe] of CLASSES.entries()) {
    for (const groupe of GROUPES) {
      test(`${matiere} · ${classe} · groupe ${groupe} : cours exact, recherche et devoirs isolés`, () => {
        const [titreSujet, chapitreSujet, consigneSujet, rechercheSujet] = SUJETS[matiereIndex]!;
        const prefixe = `c-${matiereIndex}-${classeIndex}`;
        const cours = GROUPES.map((nom) => ({
          id: `${prefixe}-${nom}`, matiere, classe, enseigne: false,
        }));
        const banques = banquesDesCoursSuivis(cours);
        const cible = banques.find((banque) => banque.coursId === `${prefixe}-${groupe}`)!;
        assert.ok(cible);
        assert.equal(banques.length, GROUPES.length);
        assert.equal(new Set(banques.map((banque) => banque.cle)).size, GROUPES.length);

        const lien = lienBanque(cible, "énergie et mondialisation");
        const adresse = new URL(lien, "https://example.test");
        assert.equal(adresse.pathname, "/app/banque");
        assert.equal(adresse.searchParams.get("cours"), cible.coursId);
        assert.equal(adresse.searchParams.get("q"), "énergie et mondialisation");
        assert.equal(choisirBanqueAutorisee(banques, { cours: adresse.searchParams.get("cours") ?? "" })?.coursId, cible.coursId);
        assert.equal(choisirBanqueAutorisee([...banques].reverse(), { cours: cible.coursId! })?.coursId, cible.coursId,
          "Le lien doit rester stable si les résultats SQL changent d'ordre");
        assert.equal(choisirBanqueAutorisee(banques, { cours: `${prefixe}-inconnu` }), null);
        assert.equal(choisirBanqueAutorisee(banques, { cours: [cible.coursId!] }), null);

        const fiche = new URL(lienFicheBanque(cible, "rotterdam-histoire", true), "https://example.test");
        assert.equal(fiche.pathname, "/app/banque/chapitres/rotterdam-histoire");
        assert.equal(fiche.searchParams.get("cours"), cible.coursId);
        assert.equal(fiche.searchParams.get("onglet"), "exercices");
        assert.equal(choisirBanqueAutorisee(banques, { selection: cible.cle })?.coursId, cible.coursId,
          "Les anciens favoris avec `selection` restent valables");

        const devoirs = [
          { id: "A", cours: cible.coursId!, etat: "publie", titre: titreSujet, chapitreNom: chapitreSujet, consigne: consigneSujet },
          { id: "B", cours: cible.coursId!, etat: "ferme", titre: "Énergie renouvelable", chapitreNom: "Transition énergétique", consigne: "Décrire une installation solaire." },
          { id: "C", cours: cible.coursId!, etat: "brouillon", titre: "Secret du prof", chapitreNom: "À venir", consigne: "Consigne non publiée." },
          { id: "D", cours: cible.coursId!, etat: "archive", titre: "Ancien devoir", chapitreNom: "Ancien", consigne: "Archivé." },
          { id: "E", cours: `${prefixe}-autre`, etat: "publie", titre: titreSujet, chapitreNom: chapitreSujet, consigne: "Autre groupe." },
          { id: "F", cours: cible.coursId!, etat: "publie_en_retard", titre: "Dossier à rendre", chapitreNom: "Synthèse", consigne: "Remise encore acceptée après la date." },
        ];
        assert.deepEqual(devoirsDuCoursDansLaBanque(devoirs, cible.coursId).map((devoir) => devoir.id), ["A", "B", "F"]);
        assert.deepEqual(devoirsDuCoursDansLaBanque(devoirs, cible.coursId, rechercheSujet.toUpperCase()).map((devoir) => devoir.id), ["A"]);
        assert.deepEqual(devoirsDuCoursDansLaBanque(devoirs, cible.coursId, "éNERGIE renouvelable").map((devoir) => devoir.id), ["B"]);
        assert.deepEqual(devoirsDuCoursDansLaBanque(devoirs, cible.coursId, "confidentiel"), []);
        assert.deepEqual(devoirsDuCoursDansLaBanque(devoirs, null), []);
      });
    }
  }
}

test("l'élève sans affectation n'a aucune sélection ni aucun devoir", () => {
  assert.equal(choisirBanqueAutorisee([], {}), null);
  assert.deepEqual(devoirsDuCoursDansLaBanque([{ cours: "A", etat: "publie", titre: "Cours", consigne: "Consigne" }], null), []);
});

test("les paramètres modernes invalides ne se replient pas vers une autre classe", () => {
  const banques = [{ coursId: "classe-A", cle: "francais|1g" }];
  assert.equal(choisirBanqueAutorisee(banques, { cours: "classe-B", selection: "francais|1g" }), null);
  assert.equal(choisirBanqueAutorisee(banques, { cours: "" }), null);
  assert.equal(choisirBanqueAutorisee(banques, { selection: "inconnu" }), null);
  assert.equal(choisirBanqueAutorisee(banques, {}), banques[0]);
  assert.equal(lienBanque({ coursId: null, cle: "histoire|sti2d" }), "/app/banque?selection=histoire%7Csti2d");
});

test("les identifiants de fiches inattendus ne modifient pas les paramètres de classe", () => {
  const cours = { coursId: "classe-autorisée", cle: "histoire|sti2d" };
  for (const id of ["a/b", "a?cours=autre", "#chapitre", "contenu français", "a&onglet=cours", "électricité", "a+b", "<script>", "%2F", "..\\classe"]) {
    const url = new URL(lienFicheBanque(cours, id, true), "https://example.test");
    assert.equal(url.searchParams.get("cours"), cours.coursId);
    assert.equal(url.searchParams.get("onglet"), "exercices");
    assert.equal(decodeURIComponent(url.pathname.slice("/app/banque/chapitres/".length)), id);
  }
});
