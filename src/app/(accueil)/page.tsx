import type { Metadata } from "next";
import { DOMAINE, MARQUE } from "@/lib/identite-legale";
import { pagePublique } from "@/lib/metadonnees";
import { AccueilImmersif } from "./AccueilImmersif";

export const metadata: Metadata = {
  ...pagePublique({
    chemin: "/",
    titre: "Réviser, apprendre et progresser au lycée",
    description: "Révise tes cours, entraîne-toi avec des exercices corrigés et retrouve tes devoirs. AvecStudy accompagne les élèves et les enseignants au quotidien.",
  }),
  title: { absolute: `${MARQUE} – Réviser, apprendre et progresser au lycée` },
};

const site = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${DOMAINE}/#website`,
  name: MARQUE,
  url: `${DOMAINE}/`,
  inLanguage: "fr-FR",
};

export default function Accueil() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(site).replace(/</g, "\\u003c") }} />
      <AccueilImmersif />
    </>
  );
}
