import assert from "node:assert/strict";
import test from "node:test";
import { extraire, formatDuFichier, ImportRefuse } from "../../src/lib/extraction.ts";
import { docx, pdf, pdfSansTexte, zip } from "./fabriquer-documents.ts";

/**
 * Import de documents — cahier « Refonte fidèle », S03, S06, T02.
 *
 * Le corpus est fabriqué dans le test : aucun document scolaire réel, et des
 * cas que l'on peut lire dans le code. Ce qui est vérifié ici est ce qui coûte
 * cher quand il lâche : un format mal reconnu, du HTML non assaini qui passe, et
 * un scan présenté comme converti alors qu'il est vide.
 */

/* ------------------------------------------------------------- Format ---- */

test("le format se décide sur les octets, jamais sur le nom", async () => {
  assert.equal(formatDuFichier(pdf(["Bonjour"])), "pdf");
  assert.equal(formatDuFichier(docx([{ texte: "Bonjour" }])), "docx");

  // Un ZIP quelconque n'est pas un DOCX : il lui manque word/document.xml.
  const archive = zip([{ nom: "lisezmoi.txt", contenu: Buffer.from("rien") }]);
  assert.equal(formatDuFichier(archive), null);

  // Du HTML qui se fait passer pour un PDF.
  assert.equal(formatDuFichier(Buffer.from("<!doctype html><p>cours</p>")), null);

  // Un .doc ancien commence par la signature OLE2, et n'est pas accepté.
  const ole = Buffer.concat([
    Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
    Buffer.alloc(64),
  ]);
  assert.equal(formatDuFichier(ole), null);
});

test("un fichier non reconnu est refusé avec un message exploitable", async () => {
  const erreur = await assert.rejects(
    () => extraire(Buffer.from("ceci n'est pas un document".padEnd(64, " "))),
    ImportRefuse,
  );
  void erreur;
});

/* ---------------------------------------------------------------- PDF ---- */

test("un PDF à couche de texte est extrait, structure comprise", async () => {
  const document = await extraire(
    pdf([
      "Les fonctions affines",
      "Definition",
      "Une fonction affine s'ecrit f(x) = ax + b.",
      "1. Calculer f(2).",
      "2. Determiner l'antecedent de 5.",
    ]),
  );

  assert.equal(document.format, "pdf");
  assert.equal(document.rapport.pagesLues, 1);

  const types = document.blocs.map((bloc) => bloc.type);
  assert.ok(types.includes("titre"), `aucun titre dans ${types.join(", ")}`);
  assert.ok(types.includes("liste"), `aucune liste dans ${types.join(", ")}`);

  // Le texte des formules ressort intact : c'est tout l'enjeu.
  const integral = document.blocs
    .map((bloc) => ("texte" in bloc ? bloc.texte : ""))
    .join(" ");
  assert.match(integral, /f\(x\) = ax \+ b/);
});

test("un PDF numérisé est refusé, pas converti en page blanche", async () => {
  await assert.rejects(() => extraire(pdfSansTexte()), (erreur: unknown) => {
    assert.ok(erreur instanceof ImportRefuse);
    // Le message nomme la cause réelle et n'invente pas une panne.
    assert.match(erreur.message, /numéris|caractères/i);
    return true;
  });
});

test("une page réellement scannée est reconnue en français, avec une alerte de vérification", async () => {
  const { default: PDFDocument } = await import("pdfkit");
  const { default: sharp } = await import("sharp");
  const { referenceImageStudio } = await import("../../src/lib/images-studio.ts");
  const image = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1300">
    <rect width="1000" height="1300" fill="white"/>
    <text x="80" y="165" font-family="sans-serif" font-size="66" fill="black">Leçon de physique</text>
    <text x="80" y="290" font-family="sans-serif" font-size="45" fill="black">Calculer la tension efficace.</text>
    <text x="80" y="400" font-family="sans-serif" font-size="45" fill="black">Le courant est alternatif.</text>
  </svg>`)).png().toBuffer();
  const source = new PDFDocument({ size: "A4" });
  const morceaux: Buffer[] = [];
  const termine = new Promise<Buffer>((resolve) => {
    source.on("data", (morceau: Buffer) => morceaux.push(morceau));
    source.on("end", () => resolve(Buffer.concat(morceaux)));
  });
  source.image(image, 0, 0, { width: 595 });
  source.end();
  const uuid = "11111111-1111-4111-8111-111111111111";
  const cours = await extraire(await termine, {
    async conserverImage(octets, extension) {
      assert.equal(extension, "jpg");
      return referenceImageStudio(uuid, uuid, octets, extension);
    },
  });
  assert.ok(cours.blocs.some((bloc) => "texte" in bloc && /physique/i.test(bloc.texte)));
  assert.ok(cours.blocs.some((bloc) => bloc.type === "image" && bloc.source === "page-originale"));
  assert.ok(cours.rapport.alertes.some((alerte) => /OCR français/.test(alerte.message)));
});

test("un lot de scans trop long est arrêté avant l'OCR, avec une limite compréhensible", async () => {
  const { default: PDFDocument } = await import("pdfkit");
  const source = new PDFDocument({ size: "A4" });
  const morceaux: Buffer[] = [];
  const termine = new Promise<Buffer>((resolve) => {
    source.on("data", (morceau: Buffer) => morceaux.push(morceau));
    source.on("end", () => resolve(Buffer.concat(morceaux)));
  });
  for (let i = 1; i < 5; i++) source.addPage();
  source.end();
  const octets = await termine;
  await assert.rejects(() => extraire(octets), (erreur: unknown) => {
    assert.ok(erreur instanceof ImportRefuse);
    assert.match(erreur.message, /4 pages scannées/i);
    return true;
  });
});

test("les tracés d'une carte vectorielle sont recadrés et conservés comme figure", async () => {
  const { default: PDFDocument } = await import("pdfkit");
  const { default: sharp } = await import("sharp");
  const { referenceImageStudio } = await import("../../src/lib/images-studio.ts");
  const source = new PDFDocument({ size: "A4" });
  const morceaux: Buffer[] = [];
  const termine = new Promise<Buffer>((resolve) => {
    source.on("data", (morceau: Buffer) => morceaux.push(morceau));
    source.on("end", () => resolve(Buffer.concat(morceaux)));
  });
  source.fontSize(18).text("Les échanges mondiaux et les transports", 65, 65);
  source.fontSize(11).text("Une carte illustre les liaisons entre différentes villes.", 65, 100);
  for (let i = 0; i < 22; i++) {
    source.moveTo(100, 350).lineTo(110 + 15 * i, 430 + (i % 4) * 24).stroke("#456878");
  }
  source.end();
  const uuid = "11111111-1111-4111-8111-111111111111";
  let dimensions: { width?: number; height?: number } = {};
  const cours = await extraire(await termine, {
    async conserverImage(octets, extension) {
      const metadata = await sharp(octets).metadata();
      dimensions = { width: metadata.width, height: metadata.height };
      return referenceImageStudio(uuid, uuid, octets, extension);
    },
  });
  assert.equal(cours.rapport.imagesConservees, 1);
  assert.ok(cours.blocs.some((bloc) => bloc.type === "image" && /Figure vectorielle/.test(bloc.legende ?? "")));
  assert.ok((dimensions.height ?? 9999) < (dimensions.width ?? 0), "la carte doit être recadrée, pas la page entière");
  assert.ok(cours.blocs.some((bloc) => "texte" in bloc && /échanges mondiaux/.test(bloc.texte)));
});

test("les illustrations d'un PDF sont placées près de leur passage, et non après tous les paragraphes", async () => {
  const { default: PDFDocument } = await import("pdfkit");
  const { default: sharp } = await import("sharp");
  const { referenceImageStudio } = await import("../../src/lib/images-studio.ts");
  const source = new PDFDocument({ size: "A4", autoFirstPage: true });
  const morceaux: Buffer[] = [];
  const termine = new Promise<Buffer>((resolve) => {
    source.on("data", (morceau: Buffer) => morceaux.push(morceau));
    source.on("end", () => resolve(Buffer.concat(morceaux)));
  });
  const image = await sharp({ create: { width: 500, height: 220, channels: 3, background: "#5a8aab" } }).png().toBuffer();
  source.fontSize(18).text("Les transports mondiaux", 55, 60);
  source.image(image, 65, 180, { width: 450 });
  source.fontSize(12).text("Analyser la carte et expliquer le rôle des transports.", 55, 520);
  source.end();

  const id = "11111111-1111-4111-8111-111111111111";
  const cours = await extraire(await termine, {
    async conserverImage(octets, extension) {
      return referenceImageStudio(id, id, octets, extension);
    },
  });
  const imagePosition = cours.blocs.findIndex((bloc) => bloc.type === "image");
  const texteDuBas = cours.blocs.findIndex((bloc) => "texte" in bloc && /Analyser la carte/.test(bloc.texte));
  assert.ok(imagePosition >= 0, "la carte a été conservée");
  assert.ok(texteDuBas > imagePosition, `la carte ne doit pas venir après les consignes : ${cours.blocs.map((bloc) => bloc.type).join(", ")}`);
  assert.ok(cours.rapport.alertes.some((alerte) => /Emplacement des illustrations/.test(alerte.message)));
});

test("chaque bloc sait de quelle page il vient", async () => {
  const document = await extraire(pdf(["Chapitre 1", "Une phrase de cours."]));
  for (const bloc of document.blocs) {
    assert.equal(bloc.origine?.page, 1, `bloc ${bloc.type} sans page d'origine`);
  }
});

/* --------------------------------------------------------------- DOCX ---- */

test("un DOCX rend ses titres, ses paragraphes et ses listes", async () => {
  const document = await extraire(
    docx([
      { texte: "Les fonctions affines", style: "Title" },
      { texte: "Définition", style: "Heading1" },
      { texte: "Une fonction affine s'écrit f(x) = ax + b." },
      { texte: "Calculer f(2)", style: "ListParagraph" },
    ]),
  );

  assert.equal(document.format, "docx");
  assert.ok(document.blocs.length >= 3);

  const titres = document.blocs.filter((bloc) => bloc.type === "titre");
  assert.ok(titres.length >= 1, "le style Titre doit produire un titre");

  const integral = document.blocs.map((bloc) => ("texte" in bloc ? bloc.texte : "")).join(" ");
  assert.match(integral, /f\(x\) = ax \+ b/);
});

test("le HTML de Mammoth ne devient jamais du balisage", async () => {
  // Le cas que la documentation de Mammoth signale explicitement : sa sortie
  // HTML n'est pas assainie. Ce qui protège ici n'est pas un filtre — c'est que
  // rien ne transporte de balisage. L'analyseur ne produit que des chaînes de
  // texte, et React les échappe au rendu.
  const document = await extraire(
    docx([
      { texte: "Cours", style: "Heading1" },
      { texte: "<script>alert(1)</script>" },
      { texte: "<img src=x onerror=alert(2)>" },
      { texte: '<a href="javascript:alert(3)">cliquer</a>' },
    ]),
  );

  // Tout ce qui ressemble à une balise est arrivé dans un bloc de TEXTE. Aucun
  // bloc ne porte de HTML : le modèle de document n'a pas de champ pour cela.
  for (const bloc of document.blocs) {
    assert.ok(
      ["paragraphe", "titre", "brut", "encadre", "liste"].includes(bloc.type),
      `type inattendu : ${bloc.type}`,
    );
  }

  const suspect = document.blocs.find(
    (bloc) => "texte" in bloc && bloc.texte.includes("script"),
  );
  assert.equal(suspect?.type, "paragraphe", "le fragment doit rester un paragraphe de texte");

  // Et le contenu n'est pas perdu : il reste lisible, tel que le professeur
  // l'a écrit. Effacer silencieusement serait pire.
  const integral = document.blocs.map((bloc) => ("texte" in bloc ? bloc.texte : "")).join(" ");
  assert.match(integral, /alert\(1\)/);
});

test("aucun rendu du produit n'injecte de HTML brut", async () => {
  // Le corollaire du test précédent, vérifié sur le code lui-même : si
  // `dangerouslySetInnerHTML` apparaissait un jour dans le chemin de rendu,
  // toute la garantie ci-dessus tomberait sans qu'aucun test ne bouge.
  const { readdirSync, readFileSync, statSync } = await import("node:fs");
  const { join, resolve } = await import("node:path");

  const racine = resolve(import.meta.dirname, "..", "..", "src");
  const fautifs: string[] = [];

  const parcourir = (dossier: string) => {
    for (const entree of readdirSync(dossier)) {
      const chemin = join(dossier, entree);
      if (statSync(chemin).isDirectory()) parcourir(chemin);
      else if (/\.tsx?$/.test(entree) && readFileSync(chemin, "utf8").includes("dangerouslySetInnerHTML")) {
        fautifs.push(chemin);
      }
    }
  };
  parcourir(racine);

  assert.deepEqual(fautifs, [], "du HTML brut est injecté quelque part");
});

test("un DOCX vide est refusé plutôt que rendu comme un cours sans contenu", async () => {
  await assert.rejects(() => extraire(docx([])), ImportRefuse);
});

test("un DOCX dont l'annuaire ZIP ment sur la taille réelle est refusé", async () => {
  const octets = docx([{ texte: "Une petite fiche de cours" }]);
  const fin = octets.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.ok(fin > 0);
  const nombre = octets.readUInt16LE(fin + 10);
  let position = octets.readUInt32LE(fin + 16);
  let modifiee = false;
  for (let i = 0; i < nombre; i++) {
    const longueurNom = octets.readUInt16LE(position + 28);
    const nom = octets.subarray(position + 46, position + 46 + longueurNom).toString("utf8");
    if (nom === "word/document.xml") {
      octets.writeUInt32LE(1, position + 24);
      modifiee = true;
      break;
    }
    position += 46 + longueurNom + octets.readUInt16LE(position + 30) + octets.readUInt16LE(position + 32);
  }
  assert.equal(modifiee, true);
  await assert.rejects(() => extraire(octets), /tailles ZIP incohérentes/);
});

/* --------------------------------------------------------------- Taille -- */

test("un fichier vide et un fichier démesuré sont refusés tôt", async () => {
  await assert.rejects(() => extraire(Buffer.alloc(0)), ImportRefuse);

  const enorme = Buffer.alloc(4_000_001);
  enorme.write("%PDF-1.4");
  await assert.rejects(() => extraire(enorme), (erreur: unknown) => {
    assert.ok(erreur instanceof ImportRefuse);
    assert.match(erreur.message, /4 Mo/);
    return true;
  });
});

test("une définition sur deux lignes reste un seul encadré du cours", async () => {
  const document = await extraire(pdf(["Les fonctions", "Definition : Une fonction affine", "associe x a ax + b.", "1. Calculer f(2)."]));
  assert.deepEqual(document.blocs.map(b => b.type), ["titre", "encadre", "liste"]);
  assert.equal(document.blocs[1]?.type === "encadre" && document.blocs[1].texte, "Une fonction affine associe x a ax + b.");
});

test("une phrase courte ne devient pas un faux titre à chaque retour de ligne du PDF", async () => {
  const document = await extraire(pdf([
    "Cours de sciences",
    "Cette phrase démarre un paragraphe",
    "Une autre phrase démarre aussi sans ponctuation",
    "Chapitre 2 - Les systèmes",
    "Une description du fonctionnement",
  ]));
  assert.deepEqual(document.blocs.map((bloc) => bloc.type), ["titre", "paragraphe", "paragraphe", "titre", "paragraphe"]);
});

test("une figure PDF reste privée et rattachée à sa page de texte", async () => {
  const { default: PDFDocument } = await import("pdfkit");
  const { default: sharp } = await import("sharp");
  const { referenceImageStudio } = await import("../../src/lib/images-studio.ts");
  const pixels = { create: { width: 24, height: 24, channels: 3 as const, background: "#880077" } };
  const source = new PDFDocument();
  const morceaux: Buffer[] = [];
  const termine = new Promise<Buffer>((resolve, reject) => {
    source.on("data", (chunk: Buffer) => morceaux.push(chunk));
    source.on("end", () => resolve(Buffer.concat(morceaux)));
    source.on("error", reject);
  });
  source.text("Premiere page").addPage().text("Deuxieme page");
  source.rect(20, 50, 10, 10).stroke();
  source.image(await sharp(pixels).png().toBuffer(), 72, 160);
  source.end();
  const fichier = await termine;
  const uuid = "11111111-1111-4111-8111-111111111111";
  const document = await extraire(fichier, {
    async conserverImage(image, extension) {
      const { data, info } = await sharp(image).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.equal(info.width, 24);
      assert.deepEqual([...data.subarray(0, 3)], [136, 0, 119]);
      return referenceImageStudio(uuid, uuid, image, extension);
    },
  });
  assert.equal(document.rapport.imagesConservees, 1);
  assert.equal(document.blocs.find(bloc => bloc.type === "image")?.origine?.page, 2);
  assert.ok(document.rapport.alertes.some(alerte => alerte.page === 2 && /vectoriels/.test(alerte.message)));
  const sansStockage = await extraire(fichier);
  assert.equal(sansStockage.rapport.imagesConservees, 0);
  assert.ok(sansStockage.rapport.alertes.some(alerte => alerte.page === 2 && /illustrations/.test(alerte.message)));
});
