import "server-only";

import { correspondAuSujet, extraireDocumentDocumentaire, type DocumentDocumentaire } from "./banque-documentaire.ts";

interface ResultatRecherche {
  readonly pages?: readonly { key?: string; title?: string; description?: string | null }[];
}

const RACINE = "https://fr.wikipedia.org";
const HEADERS = { Accept: "application/json", "Api-User-Agent": "AvecStudy/0.2 (https://avecstudy.fr)" };

/** Recherche externe uniquement après saisie volontaire dans la banque. */
export async function chercherDocumentsPublics(recherche: string): Promise<DocumentDocumentaire[]> {
  const q = recherche.trim().slice(0, 100);
  if (q.length < 3 || /[\r\n]/u.test(q)) return [];
  try {
    const url = `${RACINE}/w/rest.php/v1/search/page?q=${encodeURIComponent(q)}&limit=5`;
    const reponse = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(3500), next: { revalidate: 86400 } });
    if (!reponse.ok) return [];
    const resultats = (await reponse.json()) as ResultatRecherche;
    const candidats = (resultats.pages ?? [])
      .filter((p) => p.key && p.title && correspondAuSujet(q, p.title, p.description ?? ""))
      .slice(0, 2);
    const documents = await Promise.all(candidats.map(async ({ key }) => {
      try {
        const resume = await fetch(`${RACINE}/api/rest_v1/page/summary/${encodeURIComponent(key!)}`, {
          headers: HEADERS, signal: AbortSignal.timeout(3500), next: { revalidate: 86400 },
        });
        if (!resume.ok) return null;
        return extraireDocumentDocumentaire(q, await resume.json());
      } catch { return null; }
    }));
    return documents.filter((document): document is DocumentDocumentaire => document !== null);
  } catch {
    // Panne, limite d'API ou absence de réseau : la banque éditoriale continue
    // de fonctionner sans faire échouer la page.
    return [];
  }
}
