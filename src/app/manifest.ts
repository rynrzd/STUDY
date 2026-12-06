import type { MetadataRoute } from "next";
import { MARQUE } from "@/lib/identite-legale";

export default function manifeste(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: MARQUE,
    short_name: MARQUE,
    description:
      "Cours, séances, devoirs et entraide, organisés par classe et contrôlés par l’établissement.",
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f8f7f9",
    theme_color: "#f8f7f9",
    icons: [192, 512].map((pixels) => ({
      src: `/icones-application/avecstudy-${pixels}-v1.png`,
      sizes: `${pixels}x${pixels}`,
      type: "image/png",
      purpose: "any",
    })),
  };
}
