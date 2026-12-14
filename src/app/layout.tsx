import { GardeDepots } from "@/components/app/GardeDepots";
import { ServiceAvecStudy } from "@/components/site/ServiceAvecStudy";
import { connection } from "next/server";
import type { Metadata, Viewport } from "next";
import "../styles/globals.css";
import { SynchroEffets } from "@/components/study/mouvement";
import { DOMAINE, MARQUE } from "@/lib/identite-legale";
import { variablesMouvement } from "@/lib/mouvement";

export const metadata: Metadata = {
  metadataBase: new URL(DOMAINE),
  // Titres et descriptions propres à chaque page (ch. 05, SEO).
  title: {
    default: `${MARQUE} — Le travail de la classe, au même endroit`,
    template: `%s — ${MARQUE}`,
  },
  description:
    "Cours, séances, devoirs et entraide, organisés par classe et contrôlés par " +
    "l'établissement. Licence annuelle pour les lycées, établie sur devis.",
  applicationName: MARQUE,
  // Aucune canonique ni adresse Open Graph ici, volontairement : posées à la
  // racine, elles étaient héritées par toutes les pages qui ne les
  // redéfinissaient pas — et ces pages se déclaraient donc être l'accueil.
  // C'est ce qui faisait que /connexion pointait vers « / ». Chaque page pose
  // désormais la sienne, par `pagePublique` ou `pagePrivee`.
  openGraph: {
    type: "website",
    siteName: MARQUE,
    locale: "fr_FR",
    title: `${MARQUE} — Le travail de la classe, au même endroit`,
    description:
      "Cours, séances, devoirs et entraide, organisés par classe et contrôlés par l'établissement.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: MARQUE }],
  },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.webmanifest",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f7f9" },
    { media: "(prefers-color-scheme: dark)", color: "#19161b" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Le nonce des scripts est propre à chaque réponse HTML.
  await connection();
  return (
    // `data-effets` (préférence « Effets visuels ») est posé sur <html> au
    // chargement par `SynchroEffets`, après l'hydratation ; d'où
    // `suppressHydrationWarning` sur cette seule balise. Les pages dynamiques
    // le posent en plus côté serveur sur leur conteneur (voir lib/mouvement.ts).
    <html lang="fr" style={variablesMouvement() as React.CSSProperties} suppressHydrationWarning>
      <body>
        <SynchroEffets />
        <ServiceAvecStudy />
        <GardeDepots />
        <a className="lien-evitement" href="#contenu">
          Aller au contenu principal
        </a>
        {children}
      </body>
    </html>
  );
}
