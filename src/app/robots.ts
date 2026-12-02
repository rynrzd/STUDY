import type { MetadataRoute } from "next";
import { DOMAINE } from "@/lib/identite-legale";

/**
 * Les robots peuvent lire les pages publiques et les écrans de connexion
 * sans données personnelles afin de voir leurs directives noindex.
 * On évite l'exploration des espaces authentifiés, API et liens à jeton.
 * Ni robots.txt ni noindex ne constituent un contrôle d'accès.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/acces-en-attente",
          "/acces-oublie",
          "/activation",
          "/admin",
          "/administration",
          "/api/",
          "/app$",
          "/app/",
          "/app?",
          "/documents/",
          "/eleve",
          "/images-studio/",
          "/invitation/",
          "/parametres",
          "/rejoindre",
          "/professeur",
          "/studio",
        ],
      },
    ],
    sitemap: `${DOMAINE}/sitemap.xml`,
  };
}
