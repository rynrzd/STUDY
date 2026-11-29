import assert from "node:assert/strict";
import test, { after } from "node:test";
import { BASE, fermerNavigateur, ouvrirNavigateur } from "./harness.mjs";

after(fermerNavigateur);

test("code professeur : saisie, collage, convergence et affichage mobile sans débordement", async (t) => {
  const navigateur = await ouvrirNavigateur();
  for (const largeur of [390, 1280]) {
    await t.test(`${largeur} px`, async () => {
      const page = await navigateur.newPage({ viewport: { width: largeur, height: 860 } });
      try {
        await page.goto(`${BASE}/inscription/professeur/acces?mode=confirmation`, { waitUntil: "networkidle" });
        const code = page.locator("#confirmation-code-valeur");
        assert.equal(await code.getAttribute("autocomplete"), "one-time-code");
        assert.equal(await code.getAttribute("inputmode"), "numeric");

        await code.fill("123456");
        assert.equal(await code.inputValue(), "123456");
        await code.evaluate((champ) => {
          const donnees = new DataTransfer();
          donnees.setData("text/plain", "34 56-12");
          champ.dispatchEvent(new ClipboardEvent("paste", { clipboardData: donnees, bubbles: true, cancelable: true }));
        });
        assert.equal(await code.inputValue(), "345612");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);

        // Prolonge seulement la requête de test pour observer les fragments en cours d'animation.
        await page.route("**/*", async (route) => {
          if (route.request().method() === "POST") await new Promise((resolve) => setTimeout(resolve, 1100));
          await route.continue();
        });
        await page.locator("#confirmation-code-email").fill("professeur@example.net");
        await page.getByRole("button", { name: "Confirmer mon adresse" }).click();
        const fragments = page.locator('[class*="verification-courriel"] [class*="fragment"]');
        await fragments.first().waitFor({ state: "attached", timeout: 10_000 });
        assert.deepEqual(await fragments.allTextContents(), ["3", "4", "5", "6", "1", "2"]);
        await page.getByRole("button", { name: "Confirmer mon adresse" }).waitFor({ state: "visible", timeout: 15_000 });
        assert.equal(await page.locator("#confirmation-code-valeur").inputValue(), "345612");
      } finally {
        await page.close();
      }
    });
  }
});
