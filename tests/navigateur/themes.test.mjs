import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import test, { after } from "node:test";
import { fermerNavigateur, page } from "./harness.mjs";

after(fermerNavigateur);

test("le chapitre élève suit le thème système et son contenu est joignable au clavier", async () => {
  const onglet = await page("/apercu/refonte?sujet=histoire", { largeur: 390, hauteur: 844 });
  try {
    await onglet.emulateMedia({ reducedMotion: "reduce" });
    const main = onglet.getByRole("main");
    const carte = main.locator("section").first();
    const couleurs = [];
    const dossier = "tests/.tmp/navigateur/themes";
    await mkdir(dossier, { recursive: true });

    for (const colorScheme of ["light", "dark"]) {
      await onglet.emulateMedia({ colorScheme });
      const fond = await carte.evaluate((element) => {
        const couleur = getComputedStyle(element).backgroundColor;
        return { couleur, page: getComputedStyle(document.body).backgroundColor, scheme: getComputedStyle(document.documentElement).colorScheme };
      });
      couleurs.push(fond);
      await onglet.screenshot({ path: `${dossier}/eleve-${colorScheme}.png` });
    }
    assert.notEqual(couleurs[0].page, couleurs[1].page, "le fond de page doit suivre la préférence système");
    assert.notEqual(couleurs[0].couleur, couleurs[1].couleur, "la surface de lecture doit suivre la préférence système");
    assert.equal(couleurs[1].scheme, "dark");

    await onglet.keyboard.press("Tab");
    assert.equal(await onglet.evaluate(() => document.activeElement?.textContent?.trim()), "Aller au contenu principal");
    await onglet.keyboard.press("Enter");
    assert.equal(await main.evaluate((element) => element === document.activeElement), true);
  } finally {
    await onglet.context().close();
  }
});
