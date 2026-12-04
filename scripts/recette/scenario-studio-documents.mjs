import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { getDocumentProxy, extractText } from "unpdf";
import { connecter, contexteDe, exigerPage } from "./navigateur.mjs";

// Ne manipule que les documents synthétiques versionnés et le terrain jetable.
export async function scenarioStudioDocuments({ navigateur, base, terrain, verifier }) {
  const origine = new URL(base);
  assert.ok(process.env.APP_ENV === "recette" && process.env.STUDY_ENV_ISOLE === "1" &&
    origine.protocol === "http:" && ["127.0.0.1", "localhost", "[::1]"].includes(origine.hostname),
  "captures et import refusés hors de la pile locale isolée");
  const { contexte, page } = await contexteDe(navigateur);
  const dossier = "tests/.tmp/rapports/studio-interface";
  await mkdir(dossier, { recursive: true });
  try {
    const compte = terrain.comptes.professeur;
    const session = await connecter(page, base, {
      code: terrain.code, login: compte.login,
      motDePasse: compte.motDePasse ?? compte.motDePasseTemporaire,
    });
    compte.motDePasse = session.motDePasse;
    for (const [type, fichier] of [["pdf", "source-trois-pages.pdf"], ["docx", "source-tableau-image.docx"]]) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
      await exigerPage(page, base, "/professeur/studio", { attendu: "/professeur/studio", marqueur: 'input[type="file"]' });
      const secrets = page.locator('input, textarea:not(#titre-document), select, code, pre, [data-testid*="invitation"], [data-testid*="code"], a[href*="token="], a[href*="jeton="]');
      await page.screenshot({ path: `${dossier}/${type}-avant.png`, fullPage: true, mask: [secrets], maskColor: "#29282e" });
      await page.locator('input[type="file"]').setInputFiles(`docs/recette-finale/preuves/studio/${fichier}`);
      await page.waitForURL(/\/professeur\/studio\/[0-9a-f-]{36}/u, { timeout: 120_000 });
      const champTitre = page.getByRole("textbox", { name: "Titre du cours" });
      await champTitre.waitFor({ state: "visible", timeout: 180_000 });
      if (type === "pdf") {
        const titre = page.locator('[data-testid="studio-manuel-scolaire"]').getByRole("heading", { name: "Partie 3", exact: true });
        verifier((await titre.locator("..").innerText()).trim() === "Partie 3", "PDF : aucun numéro ajouté au titre dans l'aperçu manuel");
        await page.screenshot({ path: `${dossier}/pdf-manuel-apres.png`, fullPage: true, mask: [secrets], maskColor: "#29282e" });
      }
      if (type === "docx") {
        verifier(await champTitre.inputValue() === "Énergie électrique et durée", "DOCX : titre importé exactement");
        for (const largeur of [1280, 390]) {
          await page.setViewportSize({ width: largeur, height: 900 });
          await page.evaluate(() => document.fonts.ready);
          const titreVisible = await champTitre.evaluate((champ) =>
            champ instanceof HTMLTextAreaElement &&
            champ.scrollHeight <= champ.clientHeight + 1 &&
            champ.scrollWidth <= champ.clientWidth + 1);
          verifier(titreVisible, `DOCX : titre entier et visible à ${largeur} px`);
        }

        const reglages = page.getByRole("button", { name: "Réglages", exact: true });
        await reglages.focus();
        await page.keyboard.press("Enter");
        verifier(await reglages.getAttribute("aria-pressed") === "true" &&
          await page.getByRole("group", { name: "Modèle de présentation" }).isVisible(),
        "DOCX : les réglages sont accessibles au clavier à 390 px");
        await page.emulateMedia({ colorScheme: "dark" });
        await page.screenshot({ path: `${dossier}/docx-sombre-390.png`, mask: [secrets], maskColor: "#29282e" });
        await page.setViewportSize({ width: 1280, height: 900 });
      }
      const modele = page.getByRole("button", { name: "Fiche de révision", exact: true });
      await modele.click();
      verifier(await modele.getAttribute("aria-pressed") === "true", `${type} : modèle de présentation choisi`);
      await page.waitForFunction(() => document.querySelector('a[href*="/apercu?mode=a4"]')?.getAttribute("aria-disabled") === "false", null, { timeout: 60_000 });
      await page.getByRole("button", { name: "Comparer avant / après" }).click();
      if (type === "pdf") {
        const toile = page.getByRole("img", { name: /Page 1 sur 3 du document « PDF original »/u });
        await toile.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => {
          const canvas = document.querySelector('#studio-panneau-original canvas[role="img"]');
          const contexte = canvas?.getContext("2d");
          if (!contexte || !canvas.width || !canvas.height) return false;
          const { data } = contexte.getImageData(0, 0, canvas.width, canvas.height);
          return data.some((canal, index) => index % 4 === 3 && canal > 0 && data[index - 1] < 220);
        });
        verifier(true, "PDF : la première page originale est rendue avant la capture");
      }
      await page.screenshot({ path: `${dossier}/${type}-apres.png`, fullPage: true, mask: [secrets], maskColor: "#29282e" });
      verifier((await page.locator("body").innerText()).includes("12 W pendant 5 s donnent 60 J."), `${type} : texte reconnu visible dans le Studio`);
      await page.getByRole("link", { name: "Aperçu", exact: true }).click();
      const telechargement = page.waitForEvent("download", { timeout: 60_000 });
      await page.getByRole("link", { name: "Télécharger le PDF" }).click();
      const chemin = await (await telechargement).path();
      assert.ok(chemin, "le PDF a été téléchargé");
      const lecteur = await getDocumentProxy(new Uint8Array(await readFile(chemin)));
      const dimensions = (await lecteur.getPage(1)).getViewport({ scale: 1 });
      const texte = String((await extractText(lecteur, { mergePages: true })).text).replace(/\s+/gu, " ");
      verifier(Math.abs(dimensions.width - 595.28) < 1 && Math.abs(dimensions.height - 841.89) < 1, `${type} : export A4 portrait`);
      verifier(texte.includes("12 W pendant 5 s donnent 60 J.") && texte.includes("3,5 V"), `${type} : chiffres conservés à l'export`);
    }
  } finally {
    await contexte.close();
  }
}
