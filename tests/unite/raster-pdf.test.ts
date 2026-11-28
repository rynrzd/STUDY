import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { recadrerFigureCouleur } from "../../src/lib/raster-pdf.ts";

test("une carte colorée de scan est recadrée sans reproduire toute l'ancienne page", async () => {
  const original = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1400">
    <rect width="1000" height="1400" fill="white"/>
    <text x="60" y="140" font-size="70">La mondialisation</text>
    <rect x="60" y="500" width="880" height="450" fill="#c9e3ed"/>
    <path d="M90 600 L860 900 M100 850 L850 540" stroke="#864263" stroke-width="9"/>
  </svg>`)).jpeg().toBuffer();
  const figure = await recadrerFigureCouleur(original);
  assert.ok(figure, "la carte colorée doit être repérée");
  const dimensions = await sharp(figure).metadata();
  assert.ok(dimensions.width! > dimensions.height! * 1.4, "une carte horizontale reste horizontale");
  assert.ok(dimensions.height! < 850, "le titre et les marges ne doivent pas être recopiés dans la figure");
});

test("une page de texte sans figure reste une référence entière", async () => {
  const original = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1100">
    <rect width="800" height="1100" fill="white"/>
    <text x="50" y="150" font-size="55">Le cours et ses définitions</text>
    <text x="50" y="250" font-size="45">Les formules du chapitre.</text>
  </svg>`)).jpeg().toBuffer();
  assert.equal(await recadrerFigureCouleur(original), null);
});
