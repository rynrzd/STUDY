import type { MetadataRoute } from "next";
import { DOMAINE } from "@/lib/identite-legale";

// Uniquement les pages publiques canoniques, avec un contenu réel.
// Ne pas inventer de date de modification à chaque build.
const PAGES = [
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

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((chemin) => ({ url: `${DOMAINE}${chemin}` }));
}
