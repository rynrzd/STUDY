import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import test, { after } from "node:test";
import { fermerNavigateur, page } from "./harness.mjs";

after(fermerNavigateur);

test("l'élève peut relire le passage lié avant de répondre, puis retrouver ses exercices", async () => {
  const onglet = await page("/apercu/refonte?sujet=histoire", { largeur: 390, hauteur: 844 });
  try {
    await onglet.getByRole("button", { name: /^Exercices \(/u }).click();
    const premier = onglet.locator("section").filter({ has: onglet.locator("h3") }).first();
    await mkdir("tests/.tmp/passage", { recursive: true });
    await premier.screenshot({ path: `tests/.tmp/passage/${process.env.PASSAGE_PHASE ?? "apres"}.png` });
    const relire = premier.getByRole("button", { name: /^Relire le passage/u });
    assert.equal(await relire.count(), 1, "le passage doit être accessible avant une réponse");
    const titre = (await relire.innerText()).replace(/^Relire le passage\s*:\s*/u, "");
    await premier.locator('input[type="radio"]').first().check();
    await relire.focus();
    await onglet.keyboard.press("Enter");
    await onglet.waitForFunction(() => document.activeElement?.tagName === "SECTION");
    assert.equal(await onglet.evaluate(() => document.activeElement?.querySelector("h2")?.textContent), titre);
    await onglet.getByRole("button", { name: /^Exercices \(/u }).click();
    assert.equal(await premier.locator('input[type="radio"]').first().isChecked(), true);
  } finally {
    await onglet.context().close();
  }
});
