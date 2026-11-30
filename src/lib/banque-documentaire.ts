/**
 * Compléments encyclopédiques issus d'une recherche EXPLICITEMENT lancée par
 * l'utilisateur. Ils ne constituent ni un programme officiel ni un cours
 * validé par le professeur. Aucun texte de devoir ou de séance privée ne doit
 * être passé à cette fonction.
 */
export interface DocumentDocumentaire {
  readonly titre: string;
  readonly description: string;
  readonly texte: string;
  readonly url: string;
  readonly source: "Wikipédia";
  readonly licence: "CC BY-SA 4.0";
}

const MOTS_VIDES = new Set(["avec", "dans", "pour", "donc", "ainsi", "comme", "cette", "cours", "chapitre", "histoire", "geographie", "exercices", "etude", "sujet", "autour", "entre", "sans", "quel", "quelle", "faire", "depuis", "meme", "cela", "sont", "plusieurs"]);

function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLowerCase().replace(/[^a-z0-9]+/gu, " ").trim();
}

function tokens(texte: string): string[] {
  return normaliser(texte).split(/\s+/gu).filter((mot) => mot.length >= 4 && !MOTS_VIDES.has(mot));
}

/** Rejette les listes, homonymies et résultats sans lien lexical vérifiable. */
export function correspondAuSujet(sujet: string, titre: string, description = ""): boolean {
  const attendus = [...new Set(tokens(sujet))];
  if (!attendus.length || !titre.trim() || /^(liste de|cat[eé]gorie:|wikip[eé]dia:)/iu.test(titre)) return false;
  if (/homonymie|page d'ambigu[iï]t[eé]/iu.test(description)) return false;
  const titreNormalise = normaliser(titre);
  const cherche = normaliser(`${titre} ${description}`);
  const trouves = attendus.filter((m) => cherche.includes(m));
  return trouves.length >= Math.min(2, attendus.length)
    || trouves.some((mot) => mot.length >= 7 && titreNormalise.includes(mot));
}

export function extraireDocumentDocumentaire(sujet: string, donnees: unknown): DocumentDocumentaire | null {
  if (!donnees || typeof donnees !== "object") return null;
  const page = donnees as { title?: unknown; type?: unknown; extract?: unknown; description?: unknown };
  if (page.type !== "standard" || typeof page.title !== "string" || typeof page.extract !== "string") return null;
  const description = typeof page.description === "string" ? page.description : "";
  if (!correspondAuSujet(sujet, page.title, description)) return null;
  const texte = page.extract.replace(/\s+/gu, " ").trim();
  if (texte.length < 140) return null;
  return {
    titre: page.title.slice(0, 150), description: description.slice(0, 240),
    texte: texte.slice(0, 3600),
    url: `https://fr.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /gu, "_"))}`,
    source: "Wikipédia", licence: "CC BY-SA 4.0",
  };
}
