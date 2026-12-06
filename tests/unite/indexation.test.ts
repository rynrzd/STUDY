import assert from "node:assert/strict";
import test from "node:test";
import { indexationAutorisee, PAGES_INDEXABLES } from "../../src/lib/indexation.ts";

test("seules les pages publiques du domaine canonique en production sont indexables", () => {
  for (const chemin of PAGES_INDEXABLES) {
    assert.equal(indexationAutorisee(chemin, "avecstudy.fr", "production"), true);
    assert.equal(indexationAutorisee(chemin, "avecstudy.fr", "preview"), false);
    assert.equal(indexationAutorisee(chemin, "127.0.0.1:3103"), false);
    assert.equal(indexationAutorisee(chemin, "apercu.vercel.app", "production"), false);
  }
  for (const chemin of ["/connexion", "/app", "/api/v1/etat", "/admin", "/professeur", "/apercu", "/documents/fichier"]) {
    assert.equal(indexationAutorisee(chemin, "avecstudy.fr", "production"), false);
  }
});
