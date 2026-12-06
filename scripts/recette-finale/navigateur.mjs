import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = "http://127.0.0.1:3101";
const dossier = new URL("../../docs/recette-finale/preuves/", import.meta.url);
await mkdir(dossier, { recursive: true });
const navigateur = await chromium.launch({ channel: "msedge" });
const resultats = [];
try {
  for (const largeur of [320, 390, 768, 1280, 1440]) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, reducedMotion: "reduce" });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    page.on("console", (message) => { if (message.type() === "error") erreurs.push(message.text()); });
    for (const [nom, chemin] of [["connexion", "/connexion"], ["inscription", "/inscription/professeur"], ["lecon", "/apercu/refonte?sujet=histoire"]]) {
      const reponse = await page.goto(base + chemin, { waitUntil: "networkidle", timeout: 120_000 });
      assert.equal(reponse.status(), 200, `${nom}/${largeur}`);
      assert.ok(await page.locator("h1:visible").count(), `${nom} : titre visible`);
      await page.waitForFunction(() => [...document.querySelectorAll("button,input")]
        .some((element) => Object.keys(element).some((cle) => cle.startsWith("__reactFiber"))));
      const dimensions = await page.evaluate(() => ({ largeur: innerWidth, contenu: document.documentElement.scrollWidth }));
      assert.ok(dimensions.contenu <= dimensions.largeur + 1, `${nom}/${largeur} : débordement ${JSON.stringify(dimensions)}`);
      await page.screenshot({ path: new URL(`${nom}-${largeur}.png`, dossier).pathname.replace(/^\/(\w:)/u, "$1"), fullPage: true, caret: "initial" });
      resultats.push({ nom, largeur, statut: reponse.status(), dimensions });
    }
    await page.goto(base + "/inscription/professeur", { waitUntil: "networkidle" });
    await page.locator("#prenom").fill("Camille");
    await page.locator("#nom").fill("Recette");
    await page.locator("#email").fill("camille@example.test");
    await page.locator("#motDePasse").fill("Une phrase de recette 102 !");
    await page.locator("#confirmation").fill("Une phrase de recette 102 !");
    await page.getByRole("button", { name: "Continuer", exact: true }).click();
    await page.getByRole("checkbox", { name: "Mathématiques", exact: true }).check();
    await page.getByRole("button", { name: "Continuer", exact: true }).click();
    await page.locator("#etablissement").waitFor({ state: "visible" });
    await page.getByRole("button", { name: "Continuer vers la vérification", exact: true }).click();
    assert.match(await page.locator("main").getByRole("alert").innerText(), /établissement/u);
    await page.locator("#etablissement").fill("Lycée fictif Recette 102");
    await page.locator("#classe-0").fill("Première STI2D2");
    await page.locator("#matiere-0").selectOption("Mathématiques");
    assert.match(await page.locator("main").innerText(), /programme technologique/u);
    await page.getByRole("button", { name: "Retour", exact: true }).click();
    assert.ok(await page.getByRole("checkbox", { name: "Mathématiques", exact: true }).isChecked());
    await page.getByRole("button", { name: "Retour", exact: true }).click();
    assert.equal(await page.locator("#email").inputValue(), "camille@example.test");
    assert.deepEqual(erreurs, [], `${largeur} : erreurs JavaScript`);
    resultats.push({ nom: "inscription-retour-validation-conservation", largeur, resultat: "réussi", limite: "trois premières étapes, sans création Auth ni envoi de courriel" });
    console.log(`${largeur}px : trois pages hydratées, sans débordement ; validations et retours réussis.`);
    await contexte.close();
  }
} finally {
  await navigateur.close();
  await writeFile(new URL("navigateur.json", dossier), JSON.stringify({ date: new Date().toISOString(), cible: base, resultats }, null, 2));
}
console.log(`${resultats.length} contrôles navigateur réussis ; captures et mesures dans docs/recette-finale/preuves/.`);
