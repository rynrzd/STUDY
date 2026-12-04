import { promisify } from "node:util";
import { inflateRaw } from "node:zlib";
import { entreesOffice } from "./paquet-office.ts";

const decompresser = promisify(inflateRaw);

/** L'annuaire borne la somme des tailles. Chaque flux doit produire exactement sa taille. */
export async function verifierDecompressionOffice(octets: Buffer): Promise<void> {
  for (const { methode, taille, donnees } of entreesOffice(octets)) {
    const contenu = methode === 0 ? donnees : await decompresser(donnees, { maxOutputLength: taille + 1 });
    if (contenu.length !== taille) throw new Error("Tailles ZIP incohérentes.");
  }
}
