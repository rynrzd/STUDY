import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import PDFDocument from "pdfkit";
import sharp from "sharp";
import { getDocumentProxy, extractText } from "unpdf";
import { docxBrut, imageEnLigne, zip } from "../../tests/unite/fabriquer-documents.ts";
import { extraire } from "../../src/lib/extraction.ts";
import { fabriquerPdfCours } from "../../src/lib/export-pdf.ts";
import { REGLAGES_PAR_DEFAUT } from "../../src/lib/document-cours.ts";
import { referenceImageStudio } from "../../src/lib/images-studio.ts";

const dossier = new URL("../../docs/recette-finale/preuves/studio/", import.meta.url);
await mkdir(dossier, { recursive: true });
const illustration = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="220"><rect width="600" height="220" fill="#faf3f6"/><path d="M50 30V180H560M50 180L500 40" fill="none" stroke="#7c3656" stroke-width="4"/><text x="60" y="35" font-size="22">P (W)</text><text x="510" y="210" font-size="22">t (s)</text><text x="190" y="80" font-size="20">Mesures fictives</text></svg>`)).png().toBuffer();
const faits = ["Énergie électrique et durée", "E = P × Δt", "12 W pendant 5 s donnent 60 J.", "Comparer des mesures", "U = 3,5 V", "Conclusion : vérifier les unités."];
const pdf = new PDFDocument({ size: "A4", margin: 60 });
pdf.font("node_modules/dejavu-fonts-ttf/ttf/DejaVuSans.ttf");
const morceaux = [];
const termine = new Promise((resolve) => { pdf.on("data", (m) => morceaux.push(m)); pdf.on("end", () => resolve(Buffer.concat(morceaux))); });
for (let i = 0; i < 3; i++) {
  if (i) pdf.addPage();
  pdf.fontSize(20).text(`Partie ${i + 1}`);
  pdf.moveDown().fontSize(13).text(faits.slice(i * 2, i * 2 + 2).join("\n\n"));
  if (i === 1) pdf.image(illustration, 60, 250, { width: 470 });
}
pdf.end();
const sourcePdf = await termine;
await writeFile(new URL("source-trois-pages.pdf", dossier), sourcePdf);

const paragraphe = (texte) => `<w:p><w:r><w:t>${texte}</w:t></w:r></w:p>`;
const cellule = (texte) => `<w:tc>${paragraphe(texte)}</w:tc>`;
let sourceDocx = docxBrut(faits.map(paragraphe).join("") +
  `<w:tbl><w:tr>${cellule("Mesure")}${cellule("Valeur")}</w:tr><w:tr>${cellule("Tension")}${cellule("3,5 V")}</w:tr></w:tbl>` +
  `<w:p>${imageEnLigne(1).replace('cx="100" cy="100"', 'cx="4572000" cy="2286000"')}</w:p>`, 1);
// Archive synthétique écrite en mode stored par notre utilitaire de fixtures.
const entrees = [];
for (let position = 0; sourceDocx.readUInt32LE(position) === 0x04034b50;) {
  const taille = sourceDocx.readUInt32LE(position + 18);
  const n = sourceDocx.readUInt16LE(position + 26), extra = sourceDocx.readUInt16LE(position + 28);
  const nom = sourceDocx.subarray(position + 30, position + 30 + n).toString();
  const debut = position + 30 + n + extra;
  entrees.push({ nom, contenu: nom === "word/media/image1.png" ? illustration : sourceDocx.subarray(debut, debut + taille) });
  position = debut + taille;
}
sourceDocx = zip(entrees);
await writeFile(new URL("source-tableau-image.docx", dossier), sourceDocx);

const resultats = [];
for (const [nom, octets] of [["pdf", sourcePdf], ["docx", sourceDocx]]) {
  const images = new Map();
  const document = await extraire(octets, { conserverImage: async (image, extension) => {
    const ref = referenceImageStudio("11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", image, extension);
    images.set(ref, image); return ref;
  } });
  if (nom === "docx") assert.ok(document.blocs.some((b) => b.type === "tableau"));
  assert.ok(images.size >= 1, `${nom} : image récupérée`);
  for (const modele of ["classique", "fiche", "aere", "synthese", "projection", "manuel"]) {
    const sortie = await fabriquerPdfCours(document, { ...REGLAGES_PAR_DEFAUT, modele }, async (ref) => images.get(ref) ?? null);
    await writeFile(new URL(`${nom}-${modele}.pdf`, dossier), sortie);
    const lecteur = await getDocumentProxy(new Uint8Array(sortie));
    const texte = String((await extractText(lecteur, { mergePages: true })).text).replace(/\s+/gu, " ");
    for (const fait of faits) assert.ok(texte.includes(fait), `${nom}/${modele} : ${fait}`);
    const vue = (await lecteur.getPage(1)).getViewport({ scale: 1 });
    assert.equal(vue.width > vue.height, modele === "projection");
    resultats.push({ origine: nom, modele, pages: lecteur.numPages, imagesRecuperees: images.size, largeur: vue.width, hauteur: vue.height, faitsConserves: faits.length, alertes: document.rapport.alertes });
  }
}
await writeFile(new URL("rapport.json", dossier), JSON.stringify({ date: new Date().toISOString(), limite: "Corpus synthétique, conversion locale ; aucune publication ni vérification Storage.", resultats }, null, 2));
console.log(`${resultats.length} exports réels vérifiés, PDF de trois pages et DOCX avec tableau et image.`);
