import assert from "node:assert/strict";
import test from "node:test";
import { verifierEcran } from "../../scripts/recette/navigateur.mjs";

const page = (adresse) => ({
  url: () => adresse,
  evaluate: async () => "Application synthétique correctement chargée",
});

for (const [nom, base, adresse] of [
  ["autre port partageant le même préfixe", "http://localhost:3101", "http://localhost:31010/app"],
  ["autre domaine partageant le même préfixe", "https://avecstudy.example", "https://avecstudy.example.autre.invalid/app"],
  ["protocole différent", "https://avecstudy.example", "http://avecstudy.example/app"],
]) {
  test(`recette : refuser ${nom}`, async () => {
    assert.match(await verifierEcran(page(adresse), base), /origine inattendue/u);
  });
}

test("recette : accepter exactement la même origine avec un autre chemin", async () => {
  assert.equal(await verifierEcran(page("http://localhost:3101/app/devoirs?ordre=date"), "http://localhost:3101"), null);
});
