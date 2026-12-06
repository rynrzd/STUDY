import type { MetadataRoute } from "next";
import { DOMAINE } from "@/lib/identite-legale";
import { PAGES_INDEXABLES } from "@/lib/indexation";

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES_INDEXABLES.map((chemin) => ({ url: `${DOMAINE}${chemin}` }));
}
