import { DOMAINE } from "./identite-legale.ts";

export const PAGES_INDEXABLES = [
  "/",
  "/produit",
  "/etablissements",
  "/exemple-pdf",
  "/securite",
  "/offre",
  "/aide",
  "/contact",
  "/accessibilite",
  "/mentions-legales",
  "/confidentialite",
  "/conditions",
] as const;

const chemins = new Set<string>(PAGES_INDEXABLES);
const hoteCanonique = new URL(DOMAINE).host;

export function indexationAutorisee(chemin: string, hote: string | null, envVercel?: string): boolean {
  return hote?.toLowerCase() === hoteCanonique
    && (envVercel === undefined || envVercel === "production")
    && chemins.has(chemin);
}
