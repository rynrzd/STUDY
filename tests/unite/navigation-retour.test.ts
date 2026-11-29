import assert from "node:assert/strict";
import test from "node:test";
import { destinationRetour } from "../../src/lib/navigation-retour.ts";

test("la flèche ramène vers un vrai écran parent, même en arrivant par un lien direct", () => {
  assert.deepEqual(destinationRetour("/studio/une-seance"), { href: "/studio", libelle: "mes cours" });
  assert.deepEqual(destinationRetour("/studio/une-seance/apercu"), { href: "/studio/une-seance", libelle: "la séance" });
  assert.deepEqual(destinationRetour("/professeur/devoirs/un-devoir"), { href: "/professeur/devoirs", libelle: "mes devoirs" });
  assert.deepEqual(destinationRetour("/professeur/studio/doc/publication"), { href: "/professeur/studio/doc", libelle: "le document" });
  assert.deepEqual(destinationRetour("/app/classes/classe-1/membres"), { href: "/app/classes/classe-1", libelle: "la classe" });
  assert.deepEqual(destinationRetour("/app/cours/cours-1"), { href: "/app/cours", libelle: "mes cours" });
  assert.deepEqual(destinationRetour("/app/devoirs/devoir-1/preuve"), { href: "/app/devoirs/devoir-1", libelle: "le devoir" });
  assert.deepEqual(destinationRetour("/app/messagerie/salon-1"), { href: "/app/messagerie", libelle: "la messagerie" });
  assert.deepEqual(destinationRetour("/admin/import/profs/lot-1"), { href: "/admin/import", libelle: "les imports" });
  assert.deepEqual(destinationRetour("/admin/import/lot-1/erreurs"), { href: "/admin/import/lot-1", libelle: "l'import" });
});

test("pas de flèche sur les écrans d'accueil ni vers une route inventée", () => {
  for (const chemin of ["/", "/app", "/app/cours", "/professeur", "/professeur/devoirs", "/studio", "/studio/exercices", "/admin", "/admin/classes"]) {
    assert.equal(destinationRetour(chemin), null, chemin);
  }
});
