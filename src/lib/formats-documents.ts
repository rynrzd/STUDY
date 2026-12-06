import { typePaquetOffice } from "./paquet-office.ts";
import { TAILLE_MAX_DEPOT } from "./limites-depot.ts";
/**
 * Formats de documents acceptés — cahier V2, §12.
 *
 * Séparé de `documents.ts`, qui porte `server-only`, pour deux raisons : l'écran
 * de dépôt est un composant client et doit annoncer les formats **avant** que
 * la personne choisisse un fichier ; et la règle de reconnaissance, elle, se
 * teste directement, sans base ni stockage.
 *
 * La liste est volontairement courte. Chaque format de plus est un analyseur de
 * plus dans le navigateur des élèves, et les formats bureautiques anciens
 * (.doc, .xls) sont les plus mauvais de tous.
 *
 * Le principe qui tient tout : **le type est décidé sur les octets, jamais sur
 * le nom**. Un fichier appelé « cours.pdf » qui commence par `<script>` est un
 * fichier HTML. L'extension et l'en-tête `Content-Type` viennent du navigateur ;
 * la signature, elle, est dans le fichier.
 */

export interface FormatSupport {
  readonly mime: string;
  readonly extension: string;
  readonly libelle: string;
}

/** Le format reconnu sur les octets : la même forme qu'un format déclaré. */
export type TypeReconnu = FormatSupport;

interface Signature extends FormatSupport {
  readonly reconnait: (octets: Buffer) => boolean;
}

function estZip(octets: Buffer): boolean {
  return octets[0] === 0x50 && octets[1] === 0x4b && (octets[2] === 0x03 || octets[2] === 0x05);
}

/**
 * La liste de référence : un format, sa signature.
 *
 * Tout le reste en découle — l'attribut `accept` du sélecteur de fichier, la
 * phrase affichée à la personne, la vérification serveur. Une seule liste, donc
 * pas de format qu'on accepterait à l'écran et refuserait au dépôt.
 */
const SIGNATURES: readonly Signature[] = [
  {
    mime: "application/pdf",
    extension: "pdf",
    libelle: "PDF",
    reconnait: (o) => o.subarray(0, 5).toString("latin1") === "%PDF-",
  },
  {
    mime: "image/png",
    extension: "png",
    libelle: "image PNG",
    reconnait: (o) =>
      o.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  {
    mime: "image/jpeg",
    extension: "jpg",
    libelle: "image JPEG",
    reconnait: (o) => o[0] === 0xff && o[1] === 0xd8 && o[2] === 0xff,
  },
  {
    mime: "image/webp",
    extension: "webp",
    libelle: "image WebP",
    reconnait: (o) =>
      o.subarray(0, 4).toString("latin1") === "RIFF" &&
      o.subarray(8, 12).toString("latin1") === "WEBP",
  },
  {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: "docx",
    libelle: "document Word",
    // Les formats Office récents sont des archives ZIP : ils partagent la même
    // signature. C'est le type déclaré qui départage — et faute de quoi on
    // refuse, plutôt que de deviner. Voir `reconnaitre`.
    reconnait: estZip,
  },
  {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    extension: "pptx",
    libelle: "présentation PowerPoint",
    reconnait: estZip,
  },
];

/** Les formats acceptés, sans leur signature. */
export const FORMATS_SUPPORTS: readonly FormatSupport[] = SIGNATURES.map(
  ({ mime, extension, libelle }) => ({ mime, extension, libelle }),
);

/** 4 Mo : au-delà, c'est un fichier qui se partage autrement. */
export const TAILLE_MAXIMALE_SUPPORT = TAILLE_MAX_DEPOT;

/** Phrase affichée à la personne qui dépose. */
export const FORMATS_ACCEPTES = "PDF, PNG, JPEG, WebP, Word (.docx), PowerPoint (.pptx)";

/** L'attribut `accept` du sélecteur de fichier. */
export const ACCEPT_SUPPORTS = SIGNATURES.map((format) => `.${format.extension}`).join(",");

/**
 * Reconnaît le type d'un fichier d'après ses premiers octets.
 *
 * `mimeDeclare` ne sert qu'à départager les deux formats Office, qui partagent
 * la même signature ZIP. Il ne peut jamais faire accepter un fichier que la
 * signature refuse.
 */
export function reconnaitre(octets: Buffer, mimeDeclare: string | null): TypeReconnu | null {
  if (octets.length < 12) return null;

  const candidats = SIGNATURES.filter((signature) => signature.reconnait(octets));
  if (candidats.length === 0) return null;
  if (candidats.length === 1) {
    const { mime, extension, libelle } = candidats[0]!;
    return { mime, extension, libelle };
  }

  const departage = candidats.find((signature) => signature.mime === mimeDeclare);
  if (departage === undefined) return null;
  try {
    if (typePaquetOffice(octets) !== departage.extension) return null;
  } catch {
    return null;
  }

  const { mime, extension, libelle } = departage;
  return { mime, extension, libelle };
}

/**
 * Nom d'affichage assaini.
 *
 * Il n'est jamais utilisé comme chemin — le chemin de stockage est fabriqué
 * côté serveur. C'est ce qu'on montre, et ce que le navigateur proposera au
 * téléchargement : on en retire ce qui pourrait tromper l'œil ou casser un
 * en-tête HTTP.
 */
export function nomLisible(nom: string, extension: string): string {
  const base = nom
    .replace(/[\0-"\\/\r\n]/g, "")
    // Un nom réduit à des points ne se lit pas, et ressemble à un chemin.
    .replace(/\.[^.]*$/, "")
    .replace(/^\.+/, "")
    .trim()
    .slice(0, 80);

  return `${base === "" ? "document" : base}.${extension}`;
}

/** Taille lisible, pour l'écran. */
export function tailleLisible(octets: number): string {
  if (octets < 1024) return `${octets} o`;
  if (octets < 1024 * 1024) return `${Math.round(octets / 1024)} Ko`;
  return `${(octets / (1024 * 1024)).toFixed(1).replace(".", ",")} Mo`;
}
