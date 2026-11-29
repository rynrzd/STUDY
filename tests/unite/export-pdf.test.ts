import test from "node:test";
import assert from "node:assert/strict";
import { extractText, getDocumentProxy } from "unpdf";
import sharp from "sharp";
import { fabriquerPdfCours, nomPdf } from "../../src/lib/export-pdf.ts";
import { REGLAGES_PAR_DEFAUT, type DocumentCours } from "../../src/lib/document-cours.ts";

const cours: DocumentCours = {
  version: 1,
  titre: "Énergie et systèmes corrigés",
  format: "pdf",
  rapport: { pagesLues: 2, blocsExtraits: 3, imagesConservees: 0, alertes: [] },
  blocs: [
    { type: "titre", niveau: 1, texte: "Définition", origine: { page: 1 } },
    { type: "paragraphe", texte: "L’énergie se conserve : entrée, stockage et sortie.", origine: { page: 1 } },
    { type: "liste", ordonnee: false, elements: ["Mesurer la puissance", "Comparer les rendements"], origine: { page: 2 } },
  ],
};

test("PDF direct : A4, titre corrigé, accents et texte sélectionnable", async () => {
  const octets = await fabriquerPdfCours(cours, REGLAGES_PAR_DEFAUT);
  assert.equal(octets.subarray(0, 5).toString("ascii"), "%PDF-");
  const pdf = await getDocumentProxy(new Uint8Array(octets));
  assert.equal(pdf.numPages, 1, "Le numéro doit rester sur la page du cours.");
  const page = await pdf.getPage(1);
  const vue = page.getViewport({ scale: 1 });
  assert.ok(Math.abs(vue.width - 595.28) < 1);
  assert.ok(Math.abs(vue.height - 841.89) < 1);
  const extrait = await extractText(pdf, { mergePages: true });
  assert.match(String(extrait.text), /Énergie et systèmes corrigés/u);
  assert.match(String(extrait.text), /L’énergie se conserve/u);
});

test("le nom du PDF ne peut pas devenir un chemin", () => {
  assert.equal(nomPdf(" ../Cours : énergie? "), ".. Cours énergie.pdf");
});

test("les présentations exportent le texte original et la projection en paysage", async () => {
  for (const modele of ["manuel", "classique", "fiche", "synthese", "projection"] as const) {
    const octets = await fabriquerPdfCours(cours, { ...REGLAGES_PAR_DEFAUT, modele });
    const pdf = await getDocumentProxy(new Uint8Array(octets));
    const page = await pdf.getPage(1);
    const { width, height } = page.getViewport({ scale: 1 });
    assert.equal(width > height, modele === "projection");
    const { text } = await extractText(pdf, { mergePages: true });
    for (const passage of [cours.titre, "Définition", "L’énergie se conserve : entrée, stockage et sortie.", "Mesurer la puissance", "Comparer les rendements"]) {
      assert.ok(text.includes(passage), `${modele} : passage absent`);
    }
  }
});

test("manuel scolaire : colonnes, rubriques, exercices et image originale exportables", async () => {
  const illustration = await sharp({
    create: { width: 420, height: 220, channels: 3, background: "#7cabb7" },
  }).png().toBuffer();
  const document: DocumentCours = {
    version: 1,
    titre: "Londres, métropole mondiale",
    format: "pdf",
    rapport: { pagesLues: 1, blocsExtraits: 6, imagesConservees: 1, alertes: [] },
    blocs: [
      { type: "titre", niveau: 1, texte: "Londres, un hub de rang mondial", origine: { page: 1 } },
      { type: "paragraphe", texte: "La City demeure un centre financier de premier plan.", origine: { page: 1 } },
      { type: "paragraphe", texte: "Les échanges internationaux relient Londres à de nombreux continents.", origine: { page: 1 } },
      { type: "image", fileId: "carte-londres", alt: "Carte des liaisons", legende: "Réseau mondial", origine: { page: 1 } },
      { type: "encadre", intitule: "À retenir", texte: "Une métropole exerce une influence mondiale.", origine: { page: 1 } },
      { type: "liste", ordonnee: true, elements: ["Observez la carte.", "Analysez les documents."], origine: { page: 1 } },
    ],
  };
  const octets = await fabriquerPdfCours(document, { ...REGLAGES_PAR_DEFAUT, modele: "manuel" }, async (ref) => ref === "carte-londres" ? illustration : null);
  const pdf = await getDocumentProxy(new Uint8Array(octets));
  const texte = String((await extractText(pdf, { mergePages: true })).text);
  for (const phrase of [document.titre, "Londres, un hub", "La City demeure", "Réseau mondial", "Observez la carte", "Analysez les documents"]) {
    assert.ok(texte.includes(phrase), `Passage manquant dans le manuel : ${phrase}`);
  }
  const { OPS } = await import("unpdf").then((mod) => mod.getResolvedPDFJS());
  const page = await pdf.getPage(1);
  const ops = await page.getOperatorList();
  assert.ok(ops.fnArray.includes(OPS.paintImageXObject), "L'illustration privée doit être réellement intégrée au PDF.");
  const contenu = await page.getTextContent();
  const legende = contenu.items.filter((item) => "str" in item && /Réseau mondial/.test(item.str));
  assert.ok(legende.length > 0, "la légende doit rester lisible");
  for (const fragment of legende) {
    if (!("transform" in fragment) || !("width" in fragment)) continue;
    assert.ok(fragment.transform[4]! >= 48, "la légende ne doit pas déborder à gauche");
    assert.ok(fragment.transform[4]! + fragment.width <= 595.28 - 48 + 2, "la légende ne doit pas être coupée à droite");
  }
});

test("manuel scolaire : une très longue activité garde sa dernière consigne", async () => {
  const document: DocumentCours = {
    ...cours,
    blocs: [
      { type: "titre", niveau: 1, texte: "Travail documentaire" },
      ...Array.from({ length: 55 }, (_, i) => ({ type: "paragraphe" as const, texte: `Paragraphe ${i + 1} : analyse du document et des résultats observés.`, origine: { page: 1 } })),
      { type: "liste", ordonnee: true, elements: Array.from({ length: 34 }, (_, i) => `Question ${i + 1} : justifiez votre réponse.`) },
      { type: "encadre", intitule: "Conclusion", texte: "FIN DU DOCUMENT INTACTE." },
    ],
  };
  const pdf = await getDocumentProxy(new Uint8Array(await fabriquerPdfCours(document, { ...REGLAGES_PAR_DEFAUT, modele: "manuel" })));
  const texte = String((await extractText(pdf, { mergePages: true })).text);
  assert.ok(pdf.numPages >= 2);
  assert.ok(texte.includes("Question 34"));
  assert.ok(texte.includes("FIN DU DOCUMENT INTACTE."));
});

test("numéroter un support de plusieurs pages conserve chaque page et son contenu", async () => {
  const longCours = { ...cours, blocs: Array.from({ length: 45 }, (_, i) => ({
    type: "paragraphe" as const, texte: `Mesure ${i + 1} : Δt = 0,25 s.`, origine: { page: 1 },
  })) };
  async function pages(numerosDePage: boolean) {
    const octets = await fabriquerPdfCours(longCours, { ...REGLAGES_PAR_DEFAUT, numerosDePage });
    const pdf = await getDocumentProxy(new Uint8Array(octets));
    return (await extractText(pdf, { mergePages: false })).text;
  }
  const originales = await pages(false);
  const numerotees = await pages(true);
  assert.ok(originales.length > 1);
  assert.equal(numerotees.length, originales.length);
  originales.forEach((texte, i) => {
    assert.ok(texte.includes("AVECSTUDY · COURS"), "le document garde son en-tête");
    assert.ok(numerotees[i]?.includes(texte.trim()), "la pagination ne doit retirer aucun contenu");
    assert.ok(numerotees[i]?.includes(`${i + 1} / ${originales.length}`), "le pied de page indique le total");
  });
});

test("le titre importé n'apparaît qu'une fois sur la première page", async () => {
  const document = { ...cours, titre: "Énergie", blocs: [
    { type: "titre" as const, niveau: 1 as const, texte: "Énergie" },
    { type: "paragraphe" as const, texte: "Cours de physique" },
  ] };
  const pdf = await getDocumentProxy(new Uint8Array(await fabriquerPdfCours(document, REGLAGES_PAR_DEFAUT)));
  const { text } = await extractText(pdf, { mergePages: true });
  assert.equal(text.split("\n").filter((ligne) => ligne === "Énergie").length, 1);
});

test("un encadré très long se poursuit sur plusieurs pages sans perdre sa conclusion", async () => {
  const long = "Une propriété importante du système.".repeat(180);
  const document = { ...cours, blocs: [
    { type: "encadre" as const, intitule: "Théorème", texte: `${long} CONCLUSION INTACTE.`, origine: { page: 1 } },
  ] };
  const pdf = await getDocumentProxy(new Uint8Array(await fabriquerPdfCours(document, { ...REGLAGES_PAR_DEFAUT, modele: "fiche" })));
  const { text } = await extractText(pdf, { mergePages: true });
  assert.ok(pdf.numPages >= 2, "l'encadré doit pouvoir continuer sur la page suivante");
  assert.ok(text.includes("CONCLUSION INTACTE."));
});
