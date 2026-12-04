import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import test, { after } from "node:test";
import { BASE, fermerNavigateur, ouvrirNavigateur } from "./harness.mjs";
import { sondeContraste } from "../../scripts/recette/sonde-contraste.mjs";

after(fermerNavigateur);

test("le chapitre élève suit le thème système et son contenu est joignable au clavier", async () => {
  const navigateur = await ouvrirNavigateur();
  const couleurs = [];
  const dossier = "tests/.tmp/navigateur/themes";
  await mkdir(dossier, { recursive: true });

  for (const colorScheme of ["light", "dark"]) {
    const onglet = await navigateur.newPage({
      viewport: { width: 390, height: 844 },
      colorScheme,
      reducedMotion: "reduce",
    });
    try {
      await onglet.goto(`${BASE}/apercu/refonte?sujet=histoire`, { waitUntil: "networkidle" });
      const main = onglet.getByRole("main");
      const carte = main.locator("section").first();
      couleurs.push(await carte.evaluate((element) => ({
        carte: getComputedStyle(element).backgroundColor,
        page: getComputedStyle(document.body).backgroundColor,
        scheme: getComputedStyle(document.documentElement).colorScheme,
      })));
      await onglet.screenshot({ path: `${dossier}/eleve-${colorScheme}.png`, style: "nextjs-portal { display: none; }" });

      await onglet.keyboard.press("Tab");
      assert.equal(await onglet.evaluate(() => document.activeElement?.textContent?.trim()), "Aller au contenu principal");
      await onglet.keyboard.press("Enter");
      assert.equal(await main.evaluate((element) => element === document.activeElement), true);
    } finally {
      await onglet.context().close();
    }
  }

  assert.notEqual(couleurs[0].page, couleurs[1].page, "le fond de page doit suivre la préférence système");
  assert.notEqual(couleurs[0].carte, couleurs[1].carte, "la surface de lecture doit suivre la préférence système");
  assert.deepEqual(couleurs.map(({ scheme }) => scheme), ["light", "dark"]);
});

test("les trois groupes de liens du pied de page portent leur nom accessible", async () => {
  const navigateur = await ouvrirNavigateur();
  const onglet = await navigateur.newPage();
  try {
    const reponse = await onglet.goto(`${BASE}/aide`, { waitUntil: "domcontentloaded" });
    assert.ok(reponse?.ok(), "la page d’aide publique doit répondre");
    const navigation = onglet.getByRole("navigation", { name: "Liens de pied de page" });
    for (const nom of ["Le produit", "Confiance", "Nous joindre"]) {
      assert.equal(await navigation.getByRole("list", { name: nom, exact: true }).count(), 1);
    }
  } finally {
    await onglet.context().close();
  }
});

test("le bouton d’inscription reste lisible sur sa couleur de fond en thème sombre", async () => {
  const navigateur = await ouvrirNavigateur();
  const onglet = await navigateur.newPage({
    viewport: { width: 390, height: 844 },
    colorScheme: "dark",
    reducedMotion: "reduce",
  });
  try {
    const reponse = await onglet.goto(`${BASE}/inscription/professeur`, { waitUntil: "networkidle" });
    assert.ok(reponse?.ok(), "le formulaire d’inscription doit répondre");
    const continuer = onglet.getByRole("button", { name: "Continuer", exact: true });
    assert.equal(await continuer.isVisible(), true);
    const { fautes } = await onglet.evaluate(sondeContraste);
    assert.equal(fautes.find(({ extrait }) => extrait === "Continuer"), undefined);
  } finally {
    await onglet.context().close();
  }
});
