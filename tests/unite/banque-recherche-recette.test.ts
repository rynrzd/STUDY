import assert from "node:assert/strict";
import test from "node:test";
import { affectationsDeLaBanque, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { indexerRechercheBanque, scoreRechercheBanque, termesRechercheBanque } from "../../src/lib/banque-recherche.ts";

function chercher(matiere: string, classe: string, requete: string) {
  const [banque] = affectationsDeLaBanque([matiere], [], [{ matiere, classe }]);
  assert.ok(banque);
  return ressourcesPour(banque, requete).map((r) => r.id);
}

test("une classe professionnelle explicite ne reçoit pas des contenus GT non validés pour sa voie", () => {
  assert.deepEqual(chercher("NSI", "Première professionnelle", "algorithme"), []);
  assert.deepEqual(chercher("Philosophie", "Terminale professionnelle", "liberté"), []);
  assert.deepEqual(chercher("Mathématiques", "Seconde professionnelle", "proportion"), []);
  assert.deepEqual(chercher("NSI", "1re pro", "algorithme"), []);
  assert.deepEqual(chercher("Philosophie", "Terminale pro", "liberté"), []);
  assert.ok(chercher("NSI", "Première générale", "algorithme").length > 0);
});

test("une faute unique dans un mot long retrouve le chapitre sans changer de matière ni de niveau", () => {
  assert.equal(chercher("Histoire-géographie", "1STI2D2", "Roterdam")[0], "geo-tech-1-rotterdam");
  assert.deepEqual(chercher("Mathématiques", "1STI2D2", "Roterdam"), []);
  assert.deepEqual(chercher("Histoire-géographie", "TSTI2D2", "Roterdam"), []);
});

test("la notion du titre prime sur une simple mention dans un exemple", () => {
  assert.equal(chercher("STI2D", "Première STI2D", "PWM")[0], "sti2d-pwm");
  assert.equal(chercher("Espagnol", "Terminale générale", "subjonctif")[0], "espagnol-t-subjonctif-souhait");
});

test("les mots de liaison d'une question ne masquent pas la notion recherchée", () => {
  assert.equal(chercher("Histoire-géographie", "1STI2D2", "Comment fonctionne le port de Rotterdam ?")[0], "geo-tech-1-rotterdam");
});

test("un sigle ne correspond pas à un autre sigle plus long", () => {
  // Le chapitre cookies parle réellement de HTTP : ce serait un mauvais contre-exemple.
  const index = indexerRechercheBanque("Transport HTTPS", "Connexion TLS", ["HTTPS"], "Un transport chiffré.");
  assert.equal(scoreRechercheBanque(index, termesRechercheBanque("HTTP")), null);
  assert.ok(scoreRechercheBanque(index, termesRechercheBanque("HTTPS"))! > 0);
  assert.deepEqual(chercher("NSI", "Terminale générale", "SQM"), []);
});

test("l'introduction à la dérivation est disponible en première générale comme technologique", () => {
  for (const classe of ["Première générale", "Première STI2D", "Première STMG"]) {
    assert.ok(chercher("Mathématiques", classe, "dérivation").includes("maths-tech-1-derivation-taux"), classe);
  }
  assert.deepEqual(chercher("Mathématiques", "Seconde générale", "dérivation"), []);
});
