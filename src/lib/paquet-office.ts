/** Contrôles communs au dépôt de fichiers Office et à la conversion du Studio. */
export const DECOMPRESSION_MAXIMALE = 120 * 1024 * 1024;

interface EntreeOffice {
  nom: string;
  methode: number;
  taille: number;
  donnees: Buffer;
}

/** Lit les en-têtes sans décompresser ni écrire sur disque. */
export function* entreesOffice(octets: Buffer): Generator<EntreeOffice> {
  const refus = () => new Error("L’archive Office est endommagée ou son format ZIP est incompatible.");
  let fin = octets.length - 22;
  const minimum = Math.max(0, octets.length - 65_557);
  while (fin >= minimum && !(octets.readUInt32LE(fin) === 0x06054b50 &&
    fin + 22 + octets.readUInt16LE(fin + 20) === octets.length)) fin--;
  if (fin < minimum || octets.readUInt32LE(fin + 4) !== 0) throw refus();
  const nombre = octets.readUInt16LE(fin + 10);
  const debut = octets.readUInt32LE(fin + 16);
  if (!nombre || nombre > 8192 || nombre !== octets.readUInt16LE(fin + 8) ||
      debut + octets.readUInt32LE(fin + 12) !== fin) throw refus();

  const noms = new Set<string>();
  let total = 0;
  let position = debut;
  for (let i = 0; i < nombre; i++) {
    if (position + 46 > fin || octets.readUInt32LE(position) !== 0x02014b50) throw refus();
    const flags = octets.readUInt16LE(position + 8);
    const methode = octets.readUInt16LE(position + 10);
    const compresse = octets.readUInt32LE(position + 20);
    const taille = octets.readUInt32LE(position + 24);
    const longueurNom = octets.readUInt16LE(position + 28);
    const suivant = position + 46 + longueurNom + octets.readUInt16LE(position + 30) + octets.readUInt16LE(position + 32);
    const local = octets.readUInt32LE(position + 42);
    if ((flags & 1) || ![0, 8].includes(methode) || octets.readUInt16LE(position + 34) !== 0 ||
        suivant > fin || local + 30 > debut || octets.readUInt32LE(local) !== 0x04034b50 ||
        octets.readUInt16LE(local + 6) !== flags || octets.readUInt16LE(local + 8) !== methode ||
        octets.readUInt16LE(local + 26) !== longueurNom) throw refus();
    const donnees = local + 30 + longueurNom + octets.readUInt16LE(local + 28);
    const nomBrut = octets.subarray(position + 46, position + 46 + longueurNom);
    if (donnees + compresse > debut || !nomBrut.equals(octets.subarray(local + 30, local + 30 + longueurNom))) throw refus();
    const nom = nomBrut.toString("utf8");
    if (!nom || nom.startsWith("/") || nom.includes("\\") || nom.includes("\0") ||
        nom.split("/").includes("..") || noms.has(nom)) throw refus();
    noms.add(nom);
    total += taille;
    if (total > DECOMPRESSION_MAXIMALE) throw new Error("Ce document se décompresse en plus de 120 Mo.");
    yield { nom, methode, taille, donnees: octets.subarray(donnees, donnees + compresse) };
    position = suivant;
  }
  if (position !== fin) throw refus();
}

export function typePaquetOffice(octets: Buffer): "docx" | "pptx" | null {
  let manifeste = false, relations = false, word = false, powerpoint = false;
  for (const { nom } of entreesOffice(octets)) {
    if (nom === "[Content_Types].xml") manifeste = true;
    if (nom === "_rels/.rels") relations = true;
    if (nom === "word/document.xml") word = true;
    if (nom === "ppt/presentation.xml") powerpoint = true;
    if (nom.toLowerCase().endsWith("/vbaproject.bin")) return null;
  }
  if (!manifeste || !relations || word === powerpoint) return null;
  return word ? "docx" : "pptx";
}
