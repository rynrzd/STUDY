import test from "node:test";
import assert from "node:assert/strict";
import { DUREE_CONFIRMATION_CODE_MS, delaiRestantConfirmation } from "../../src/lib/animation-confirmation.ts";

test("un succès immédiat laisse jouer toute l'animation", () => {
  assert.equal(delaiRestantConfirmation(100, 100), DUREE_CONFIRMATION_CODE_MS);
});

test("seule la durée restante est attendue après le retour serveur", () => {
  assert.equal(delaiRestantConfirmation(100, 500), DUREE_CONFIRMATION_CODE_MS - 400);
});

test("un serveur lent n'ajoute pas de délai artificiel", () => {
  assert.equal(delaiRestantConfirmation(100, 2100), 0);
  assert.equal(delaiRestantConfirmation(100, 99), DUREE_CONFIRMATION_CODE_MS);
});
