import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { extractText, getDocumentProxy } from "unpdf";
import { extraire } from "../../src/lib/extraction.ts";
import { fabriquerPdfCours } from "../../src/lib/export-pdf.ts";
import { REGLAGES_PAR_DEFAUT } from "../../src/lib/document-cours.ts";

test("l'export manuel conserve les titres sans leur ajouter de faux numéros", async () => {
  const source = await readFile(new URL("../../docs/recette-finale/preuves/studio/source-trois-pages.pdf", import.meta.url));
  const document = await extraire(source);
  const pdf = await fabriquerPdfCours(document, { ...REGLAGES_PAR_DEFAUT, modele: "manuel" });
  const lecteur = await getDocumentProxy(new Uint8Array(pdf));
  const texte = String((await extractText(lecteur, { mergePages: true })).text);
  assert.match(texte, /Partie 2/u);
  assert.match(texte, /Partie 3/u);
  assert.doesNotMatch(texte, /\b0[12]\s+Partie [23]/u);
});
