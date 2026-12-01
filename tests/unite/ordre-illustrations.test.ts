import assert from "node:assert/strict";
import test from "node:test";
import { repartirIllustrations } from "../../src/lib/ordre-illustrations.ts";
import { positionsImagesPdf } from "../../src/lib/raster-pdf.ts";
import type { BlocCours } from "../../src/lib/document-cours.ts";

const texte: BlocCours[] = [
  { type: "titre", niveau: 1, texte: "Texte au-dessus" },
  { type: "paragraphe", texte: "Texte en dessous" },
];
const carte: BlocCours = { type: "image", fileId: "image-test", alt: "Carte" };

test("une illustration intercalée dans une page reste entre ses deux passages", () => {
  const ordre = repartirIllustrations(texte, [carte], [300], [100, 500]);
  assert.deepEqual(ordre.map((bloc) => bloc.type), ["titre", "image", "paragraphe"]);
  assert.equal(ordre[1], carte);
});

test("une figure avant le premier titre reste en tête, et les figures multiples gardent leur ordre", () => {
  const dessin = { ...carte, alt: "Dessin" };
  const ordre = repartirIllustrations(texte, [dessin, carte], [260, 40], [100, 500]);
  assert.deepEqual(ordre.map((bloc) => bloc.type), ["image", "titre", "image", "paragraphe"]);
  assert.equal(ordre[0], carte);
  assert.equal(ordre[2], dessin);
});

test("sans coordonnées utilisables, aucun contenu n'est perdu", () => {
  assert.deepEqual(repartirIllustrations(texte, [carte], [], [100, 500]), [...texte, carte]);
  assert.deepEqual(repartirIllustrations([], [carte], [120], [100]), [carte]);
});

test("les transformations de la pile graphique PDF situent le centre de l'image", () => {
  const codes = { save: 1, restore: 2, transform: 3, paintImageXObject: 4 };
  const positions = positionsImagesPdf({
    fnArray: [1, 3, 4, 2, 1, 3, 4, 2],
    argsArray: [[], [200, 0, 0, 100, 50, 400], ["i1"], [], [], [100, 0, 0, 70, 100, 200], ["i2"], []],
  }, codes, { transform: [1, 0, 0, -1, 0, 842], height: 842 });
  assert.deepEqual(positions, [392, 607]);
});
