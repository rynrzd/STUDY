import "server-only";

import path from "node:path";
import sharp from "sharp";

/**
 * Rendu local, sans service externe : PDF.js + Canvas NAPI puis OCR français.
 * Les pages sont traitées une à une (jamais 50 canevas en mémoire).
 */
// Le drain Vercel actuel dispose d'un budget très court. Un lot OCR volumineux
// devra passer par un worker long dédié ; ici on borne pour éviter son timeout.
export const MAX_PAGES_OCR = 4;

type Matrice = readonly [number, number, number, number, number, number];

function composer(a: Matrice, b: Matrice): Matrice {
  return [
    a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
    a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
    a[0] * b[4] + a[2] * b[5] + a[4],
    a[1] * b[4] + a[3] * b[5] + a[5],
  ];
}

function point(m: Matrice, x: number, y: number) {
  return { x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] };
}

/**
 * Position verticale des images peintes sur une page PDF (origine en haut).
 * PDF.js donne les images dans l'ordre des opérations et non dans l'ordre de
 * lecture : garder leur position évite de les empiler après tout le texte.
 */
export function positionsImagesPdf(
  operations: { fnArray: readonly number[]; argsArray: readonly unknown[] },
  codes: { save: number; restore: number; transform: number; paintImageXObject: number },
  vue: { transform: readonly number[]; height: number },
): number[] {
  let matrice: Matrice = [1, 0, 0, 1, 0, 0];
  const pile: Matrice[] = [];
  const resultat: number[] = [];
  const viewport = vue.transform as unknown as Matrice;
  for (let i = 0; i < operations.fnArray.length; i++) {
    const code = operations.fnArray[i];
    const args = operations.argsArray[i];
    if (code === codes.save) pile.push(matrice);
    else if (code === codes.restore) matrice = pile.pop() ?? [1, 0, 0, 1, 0, 0];
    else if (code === codes.transform && Array.isArray(args) && args.length === 6) {
      matrice = composer(matrice, args as unknown as Matrice);
    } else if (code === codes.paintImageXObject) {
      const projection = composer(viewport, matrice);
      const debut = point(projection, 0, 0);
      const fin = point(projection, 1, 1);
      const milieu = (debut.y + fin.y) / 2;
      resultat.push(Number.isFinite(milieu) ? Math.max(0, Math.min(vue.height, milieu)) : vue.height);
    }
  }
  return resultat;
}

/** Recadre une carte vectorielle au lieu de coller une deuxième page complète. */
export function zoneFigureVectorielle(
  operations: { fnArray: readonly number[]; argsArray: readonly unknown[] },
  codes: { save: number; restore: number; transform: number; constructPath: number },
  vue: { transform: readonly number[]; width: number; height: number },
): { x: number; y: number; largeur: number; hauteur: number } | null {
  let matrice: Matrice = [1, 0, 0, 1, 0, 0];
  const pile: Matrice[] = [];
  const viewport = vue.transform as unknown as Matrice;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let chemins = 0, coordonnees = 0;
  for (let i = 0; i < operations.fnArray.length; i++) {
    const code = operations.fnArray[i];
    const args = operations.argsArray[i];
    if (code === codes.save) pile.push(matrice);
    else if (code === codes.restore) matrice = pile.pop() ?? [1, 0, 0, 1, 0, 0];
    else if (code === codes.transform && Array.isArray(args) && args.length === 6) {
      matrice = composer(matrice, args as unknown as Matrice);
    } else if (code === codes.constructPath && Array.isArray(args)) {
      const boite = args[2] as ArrayLike<number> | undefined;
      const commandes = args[1] as ArrayLike<number> | undefined;
      if (!boite || boite.length !== 4 || ![boite[0], boite[1], boite[2], boite[3]].every(Number.isFinite)) continue;
      chemins++;
      coordonnees += commandes?.length ?? 0;
      const projection = composer(viewport, matrice);
      for (const [x, y] of [[boite[0], boite[1]], [boite[0], boite[3]], [boite[2], boite[1]], [boite[2], boite[3]]]) {
        const position = point(projection, x!, y!);
        minX = Math.min(minX, position.x);
        minY = Math.min(minY, position.y);
        maxX = Math.max(maxX, position.x);
        maxY = Math.max(maxY, position.y);
      }
    }
  }
  const x = Math.max(0, minX), y = Math.max(0, minY);
  const droite = Math.min(vue.width, maxX), bas = Math.min(vue.height, maxY);
  const largeur = droite - x, hauteur = bas - y;
  // Une simple bordure ou une règle de séparation ne sont pas des cartes.
  if ((chemins < 9 && coordonnees < 90) || largeur < vue.width * 0.32 || hauteur < vue.height * 0.16) return null;
  return { x, y, largeur, hauteur };
}

export async function ouvrirRasterPdf(octets: Buffer) {
  const [{ getDocument }, { createCanvas }] = await Promise.all([
    import("pdfjs-dist/legacy/build/pdf.mjs"),
    import("@napi-rs/canvas"),
  ]);
  const chargement = getDocument({
    data: new Uint8Array(octets),
    maxImageSize: 4_000_000,
    useSystemFonts: true,
  });
  const pdf = await chargement.promise;

  return {
    async page(numero: number, recadrage?: { x: number; y: number; largeur: number; hauteur: number }): Promise<Buffer> {
      const page = await pdf.getPage(numero);
      try {
        const base = page.getViewport({ scale: 1 });
        const echelle = Math.min(2.25, 1900 / Math.max(base.width, base.height));
        const vue = page.getViewport({ scale: echelle });
        const canvas = createCanvas(Math.ceil(vue.width), Math.ceil(vue.height));
        await page.render({
          canvas: canvas as unknown as HTMLCanvasElement,
          canvasContext: canvas.getContext("2d") as unknown as CanvasRenderingContext2D,
          viewport: vue,
          background: "#ffffff",
        }).promise;
        let image = sharp(canvas.toBuffer("image/png"));
        if (recadrage) {
          const x = Math.max(0, Math.floor(recadrage.x * echelle) - 12);
          const y = Math.max(0, Math.floor(recadrage.y * echelle) - 12);
          const right = Math.min(canvas.width, Math.ceil((recadrage.x + recadrage.largeur) * echelle) + 12);
          const bottom = Math.min(canvas.height, Math.ceil((recadrage.y + recadrage.hauteur) * echelle) + 12);
          if (right > x && bottom > y) image = image.extract({ left: x, top: y, width: right - x, height: bottom - y });
        }
        return await image.jpeg({ quality: 86, mozjpeg: true }).toBuffer();
      } finally {
        page.cleanup();
      }
    },
    async fermer() {
      await chargement.destroy();
    },
  };
}

export async function ouvrirOcrFrancais() {
  const { createWorker } = await import("tesseract.js");
  // Le modèle léger français est livré avec l'application ; aucun document ni
  // donnée de reconnaissance ne part sur un CDN ou chez un prestataire.
  const langue = path.join(process.cwd(), "node_modules", "@tesseract.js-data", "fra", "4.0.0_best_int");
  const worker = await createWorker("fra", 1, { langPath: langue, cacheMethod: "none" });
  return {
    async reconnaitre(image: Buffer) {
      const { data } = await worker.recognize(image);
      return { texte: data.text, confiance: data.confidence };
    },
    async fermer() { await worker.terminate(); },
  };
}

/**
 * Repère prudemment une grande planche couleur (carte, graphique, photo) dans
 * une page scannée. Les paragraphes noirs sur fond blanc ne déclenchent rien.
 * Sans figure suffisamment nette, on garde la page originale comme référence.
 */
export async function recadrerFigureCouleur(page: Buffer): Promise<Buffer | null> {
  const original = await sharp(page).metadata();
  if (!original.width || !original.height) return null;
  const { data, info } = await sharp(page).resize({ width: 170 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const largeur = info.width, hauteur = info.height, canaux = info.channels;
  const colored = new Uint8Array(largeur * hauteur);
  const compteLignes = new Uint16Array(hauteur);
  for (let y = 0; y < hauteur; y++) {
    for (let x = 0; x < largeur; x++) {
      const i = (y * largeur + x) * canaux;
      const r = data[i]!, g = data[i + 1]!, b = data[i + 2]!;
      if (Math.max(r, g, b) - Math.min(r, g, b) >= 15 && Math.min(r, g, b) < 246) {
        colored[y * largeur + x] = 1;
        compteLignes[y] = (compteLignes[y] ?? 0) + 1;
      }
    }
  }
  const seuil = largeur * 0.18;
  const groupes: { debut: number; fin: number; poids: number }[] = [];
  let debut = -1, dernier = -1, poids = 0;
  for (let y = 0; y <= hauteur; y++) {
    const visible = y < hauteur && compteLignes[y]! >= seuil;
    if (visible) {
      if (debut < 0) debut = y;
      dernier = y;
      poids += compteLignes[y]!;
    } else if (debut >= 0 && y - dernier > 4) {
      groupes.push({ debut, fin: dernier, poids });
      debut = -1;
      dernier = -1;
      poids = 0;
    }
  }
  if (debut >= 0) groupes.push({ debut, fin: dernier, poids });
  const candidats = groupes.filter((g) => g.fin - g.debut >= hauteur * 0.13 && g.fin - g.debut < hauteur * 0.72);
  const choix = candidats.sort((a, b) => b.poids - a.poids)[0];
  if (!choix) return null;
  let gauche = largeur, droite = 0;
  for (let y = choix.debut; y <= choix.fin; y++) {
    for (let x = 0; x < largeur; x++) {
      if (colored[y * largeur + x]) {
        gauche = Math.min(gauche, x);
        droite = Math.max(droite, x);
      }
    }
  }
  if (droite - gauche < largeur * 0.4) return null;
  const pad = Math.round(largeur * 0.035);
  const x = Math.max(0, gauche - pad);
  const y = Math.max(0, choix.debut - pad);
  const finX = Math.min(largeur, droite + pad);
  const finY = Math.min(hauteur, choix.fin + pad);
  const left = Math.floor(x * original.width / largeur);
  const top = Math.floor(y * original.height / hauteur);
  const width = Math.min(original.width - left, Math.ceil((finX - x) * original.width / largeur));
  const height = Math.min(original.height - top, Math.ceil((finY - y) * original.height / hauteur));
  if (width <= 0 || height <= 0) return null;
  return sharp(page).extract({ left, top, width, height }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
}
