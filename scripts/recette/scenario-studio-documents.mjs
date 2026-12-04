import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { getDocumentProxy, extractText } from "unpdf";
import { connecter, contexteDe, exigerPage } from "./navigateur.mjs";

// Ne manipule que les documents synthétiques versionnés et le terrain jetable.
export async function scenarioStudioDocuments({ navigateur, base, terrain, verifier }) {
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
      await exigerPage(page, base, "/professeur/studio", { attendu: "/professeur/studio", marqueur: 'input[type="file"]' });
      await page.screenshot({ path: `${dossier}/${type}-avant.png`, fullPage: true });
      await page.locator('input[type="file"]').setInputFiles(`docs/recette-finale/preuves/studio/${fichier}`);
      await page.waitForURL(/\/professeur\/studio\/[0-9a-f-]{36}/u, { timeout: 120_000 });
      await page.locator("#titre-document").waitFor({ state: "visible", timeout: 180_000 });
      await page.getByRole("button", { name: "Comparer avant / après" }).click();
      await page.screenshot({ path: `${dossier}/${type}-apres.png`, fullPage: true });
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
