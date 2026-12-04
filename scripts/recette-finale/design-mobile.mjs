import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolve, sep } from "node:path";
import { chromium } from "playwright-core";

const base = process.env.RECETTE_DESIGN_ORIGIN ?? "http://127.0.0.1:3102";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/u, "La recette UI refuse une cible distante.");
const phase = process.env.RECETTE_DESIGN_PHASE ?? "apres";
assert.ok(["avant", "apres"].includes(phase));
const dossier = process.env.RECETTE_DESIGN_DOSSIER
  ? pathToFileURL(resolve(process.env.RECETTE_DESIGN_DOSSIER) + sep)
  : new URL(`../../tests/.tmp/design/${phase}/`, import.meta.url);
await mkdir(dossier, { recursive: true });
const canal = process.env.NAVIGATEUR_RECETTE ?? (process.platform === "win32" ? "msedge" : "chromium");
let navigateur;
let interruption = null;
const resultats = [];
const echecs = [];
const verifier = (nom, valeur, detail) => {
  resultats.push({ nom, reussi: Boolean(valeur), detail });
  if (!valeur) echecs.push(nom);
};
async function focusSur(page, identifiant) {
  // Attendre le vrai transfert après la mise à jour DOM, sans cliquer ni
  // forcer le focus depuis le test. Un focus absent reste un échec.
  try {
    await page.waitForFunction((id) => document.activeElement?.id === id, identifiant, { timeout: 1500 });
    return true;
  } catch { return false; }
}
try {
  navigateur = await chromium.launch(canal === "chromium" ? {} : { channel: canal });
  for (const largeur of [320, 375, 390, 430, 768, 1280, 1440]) {
    const contexte = await navigateur.newContext({ viewport: { width: largeur, height: 900 }, reducedMotion: "reduce" });
    const page = await contexte.newPage();
    await page.addInitScript(() => {
      window.__suiviFocusRecette = [];
      const focus = HTMLElement.prototype.focus;
      HTMLElement.prototype.focus = function (...argumentsFocus) {
        const resultat = focus.apply(this, argumentsFocus);
        window.__suiviFocusRecette.push({
          cible: this.id, actif: document.activeElement?.id,
          inert: Boolean(this.closest("[inert]")), visible: getComputedStyle(this).visibility,
          tabIndex: this.tabIndex,
        });
        if (window.__suiviFocusRecette.length > 30) window.__suiviFocusRecette.shift();
        return resultat;
      };
    });
    const erreurs = [];
    page.on("pageerror", (e) => erreurs.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") erreurs.push(m.text()); });
    for (const [nom, chemin] of [["connexion", "/connexion"], ["inscription", "/inscription/professeur"], ["lecon", "/apercu/refonte?sujet=histoire"]]) {
      const debut = performance.now();
      const reponse = await page.goto(base + chemin, { waitUntil: "networkidle", timeout: 180_000 });
      await page.waitForFunction(() => [...document.querySelectorAll("button,input")].some((e) => Object.keys(e).some((k) => k.startsWith("__reactFiber"))));
      const dimensions = await page.evaluate(() => ({ largeur: innerWidth, contenu: document.documentElement.scrollWidth }));
      verifier(`${nom}/${largeur}: HTTP et titre`, reponse.status() === 200 && await page.locator("h1:visible").count() > 0);
      verifier(`${nom}/${largeur}: sans débordement`, dimensions.contenu <= dimensions.largeur + 1, dimensions);
      await page.screenshot({ path: fileURLToPath(new URL(`${nom}-${largeur}.png`, dossier)), fullPage: true });
      resultats.push({ nom: `${nom}/${largeur}: temps de navigation développement`, ms: Math.round(performance.now() - debut), limite: "Inclut compilation à froid et networkidle ; aucun score Web Vitals ou production." });
    }
    await page.getByRole("button", { name: /^Exercices \(/u }).click();
    const exercice = page.locator("section").filter({ has: page.locator("h3") }).first();
    const correction = exercice.getByRole("button", { name: /^(Vérifier|Comparer à la correction)$/u });
    verifier(`lecon/${largeur}: réponse obligatoire`, await correction.isDisabled());
    await exercice.getByRole("button", { name: "Un indice", exact: true }).click();
    verifier(`lecon/${largeur}: indice progressif`, await exercice.getByRole("button", { name: "Masquer l'indice", exact: true }).count() === 1);
    if (await exercice.locator('input[type="radio"]').count()) await exercice.locator('input[type="radio"]').first().check();
    else await exercice.locator("textarea").fill("Rotterdam relie les flux maritimes et les transports vers l'arrière-pays européen.");
    await correction.click();
    verifier(`lecon/${largeur}: progression après correction`, await page.getByRole("progressbar", { name: "Exercices corrigés" }).getAttribute("aria-valuenow") === "1");
    await exercice.getByRole("button", { name: "Réessayer", exact: true }).click();
    verifier(`lecon/${largeur}: nouvelle tentative`, await page.getByRole("progressbar", { name: "Exercices corrigés" }).getAttribute("aria-valuenow") === "0" && await correction.isDisabled());
    await page.getByRole("button", { name: "La leçon", exact: true }).click();
    verifier(`lecon/${largeur}: retour à la leçon`, await page.getByRole("button", { name: "La leçon", exact: true }).getAttribute("aria-pressed") === "true");
    await page.goto(base + "/inscription/professeur", { waitUntil: "networkidle" });
    await page.locator("#prenom").fill("Camille");
    await page.locator("#nom").fill("Recette");
    await page.locator("#email").fill("camille@example.test");
    await page.locator("#motDePasse").fill("Une phrase de recette 102 !");
    await page.locator("#confirmation").fill("Une phrase de recette 102 !");
    await page.getByRole("button", { name: "Continuer", exact: true }).focus();
    await page.keyboard.press("Enter");
    await page.locator("#titre-matieres").waitFor({ state: "visible" });
    verifier(`inscription/${largeur}: focus étape matières`, await focusSur(page, "titre-matieres"), await page.evaluate(() => ({ actif: document.activeElement?.id, appels: window.__suiviFocusRecette })));
    await page.getByRole("button", { name: "Continuer", exact: true }).click();
    verifier(`inscription/${largeur}: matière obligatoire`, /Sélectionne au moins une matière/u.test(await page.locator("main").innerText()));
    await page.getByRole("checkbox", { name: "Mathématiques", exact: true }).check();
    await page.getByRole("button", { name: "Continuer", exact: true }).click();
    await page.locator("#etablissement").waitFor({ state: "visible" });
    verifier(`inscription/${largeur}: focus étape établissement`, await focusSur(page, "titre-classes"), await page.evaluate(() => ({ actif: document.activeElement?.id, appels: window.__suiviFocusRecette })));
    await page.getByRole("button", { name: "Continuer vers la vérification", exact: true }).click();
    verifier(`inscription/${largeur}: établissement obligatoire et focus`, /établissement/u.test(await page.locator("main").getByRole("alert").innerText()) && await page.locator("#etablissement").evaluate((e) => document.activeElement === e));
    verifier(`inscription/${largeur}: erreur reliée au champ`,
      await page.locator("#etablissement").getAttribute("aria-invalid") === "true"
      && await page.locator("#etablissement").getAttribute("aria-describedby") === "erreur-etablissement"
      && await page.locator("#erreur-etablissement").isVisible());
    await page.locator("#etablissement").fill("Lycée fictif Recette 102");
    verifier(`inscription/${largeur}: erreur établissement levée après correction`, await page.locator("main").getByRole("alert").filter({ hasText: /Indique le nom de ton lycée ou de ton établissement/u }).count() === 0);
    await page.locator("#classe-0").fill("Première STI2D2");
    await page.locator("#matiere-0").selectOption("Mathématiques");
    const libelles = await page.locator("#classe-0, #matiere-0").evaluateAll((champs) => champs.map((champ) => {
      const style = getComputedStyle(champ);
      const contexte = document.createElement("canvas").getContext("2d");
      if (!contexte) throw new Error("Mesure du texte indisponible.");
      contexte.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const texte = champ instanceof HTMLSelectElement ? champ.selectedOptions[0].textContent : champ.value;
      const espacement = Number.parseFloat(style.letterSpacing) || 0;
      const largeurTexte = contexte.measureText(texte).width + espacement * Math.max(0, texte.length - 1);
      const disponible = champ.clientWidth - Number.parseFloat(style.paddingLeft) - Number.parseFloat(style.paddingRight);
      return { id: champ.id, largeurTexte, disponible };
    }));
    verifier(`inscription/${largeur}: libellés classe et matière non tronqués`, libelles.every((champ) => champ.largeurTexte <= champ.disponible + 1), libelles);
    verifier(`inscription/${largeur}: STI2D2 technologique`, /programme technologique/u.test(await page.locator("main").innerText()));
    if (largeur === 390) {
      await page.locator("#classe-0").fill("Première professionnelle");
      verifier("inscription/390: voie professionnelle reconnue",
        await page.getByText("Mathématiques · Première professionnelle · voie professionnelle", { exact: true }).isVisible());
      await page.locator("#classe-0").fill("Première STI2D2");
    }
    const cibles = await page.locator('main button[aria-label^="Revenir"], main button[aria-label^="Retirer"], main button[aria-label^="Afficher"], main button').evaluateAll((elements) => elements.filter((e) => /Revenir|Retirer|Afficher|Ajouter/u.test(e.getAttribute("aria-label") ?? e.textContent)).filter((e) => e.getBoundingClientRect().width > 0 && !e.closest('[inert]')).map((e) => ({ nom: e.getAttribute("aria-label") ?? e.textContent.trim(), largeur: e.getBoundingClientRect().width, hauteur: e.getBoundingClientRect().height })));
    verifier(`inscription/${largeur}: cibles tactiles 44px`, cibles.every((e) => e.largeur >= 44 && e.hauteur >= 44), cibles);
    await page.screenshot({ path: fileURLToPath(new URL(`classes-${largeur}.png`, dossier)), fullPage: true });
    await page.getByRole("button", { name: "Retour", exact: true }).click();
    verifier(`inscription/${largeur}: matière conservée`, await page.getByRole("checkbox", { name: "Mathématiques", exact: true }).isChecked());
    await page.getByRole("button", { name: "Retour", exact: true }).click();
    verifier(`inscription/${largeur}: compte conservé`, await page.locator("#email").inputValue() === "camille@example.test");
    const mouvement = await page.locator("#titre-compte").evaluate((e) => ({ animation: getComputedStyle(e.closest("section")).animationName, transition: getComputedStyle(e.closest("section")).transitionDuration }));
    verifier(`inscription/${largeur}: réduction mouvement`, mouvement.animation === "none" && mouvement.transition.split(",").every((v) => Number.parseFloat(v) === 0), mouvement);
    verifier(`inscription/${largeur}: quatre étapes`, await page.getByRole("list", { name: "Progression de l'inscription" }).locator("li").count() === 4);
    verifier(`navigateur/${largeur}: aucune erreur JS`, erreurs.length === 0, erreurs);
    await contexte.close();
    console.log(`${largeur}px : contrôles terminés.`);
  }
} catch (erreur) {
  interruption = { nom: erreur.name, message: erreur.message };
  throw erreur;
} finally {
  await navigateur?.close();
  await writeFile(new URL("rapport.json", dossier), JSON.stringify({ date: new Date().toISOString(), statut: interruption ? "interrompu" : echecs.length ? "echec" : "reussi", interruption, phase, navigateur: canal, cible: base, resultats, echecs, limites: ["Aucune création Auth ou écriture Supabase.", "Aperçu élève avec données synthétiques, aucune session connectée.", "Navigateur desktop avec viewport mobile, pas Safari iPhone."] }, null, 2));
}
assert.deepEqual(echecs, [], "Défauts UI constatés (rapport conservé).");
console.log(`${resultats.filter((r) => "reussi" in r).length} contrôles UI réussis.`);
