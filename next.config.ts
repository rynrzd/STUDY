import type { NextConfig } from "next";

/**
 * En-tetes statiques (WEB-01 / WEB-02 du cahier des charges).
 * La CSP nonce-based est posee par le middleware, car elle change a chaque reponse.
 * HSTS n'est emis qu'en production, apres verification de tous les hotes concernes.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  {
    key: "Permissions-Policy",
    value: [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "interest-cohort=()",
    ].join(", "),
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

const productionOnlyHeaders = [
  {
    key: "Strict-Transport-Security",
    // preload volontairement absent : ne pas precharger avant verification de tous les sous-domaines.
    value: "max-age=31536000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // CSS en ligne dans le <head> : supprime la requête bloquante du premier
  // affichage (~14 Ko compressés, Tailwind). Mesuré sur la landing :
  // docs/study-v7-mapping.md, section « Performance ». La CSP autorise déjà
  // style-src 'unsafe-inline'.
  experimental: { inlineCss: true, serverActions: { bodySizeLimit: 4_200_000 } },
  poweredByHeader: false,
  // Les images distantes ne sont pas autorisees : tout support vient du stockage prive via le BFF.
  images: { remotePatterns: [] },
  // Fontkit lit ses tables Unicode à partir de fichiers propres au paquet.
  serverExternalPackages: ["pdfkit", "@napi-rs/canvas", "pdfjs-dist", "tesseract.js"],
  // Le worker d'import exécute PDF.js, le Canvas natif et l'OCR hors réseau.
  outputFileTracingIncludes: {
    "/professeur/studio/[document]/pdf": ["./node_modules/dejavu-fonts-ttf/ttf/*.ttf"],
    "/exemple-pdf/fichier/[version]": ["./node_modules/dejavu-fonts-ttf/ttf/*.ttf"],
    // Tesseract lance un worker Node dynamique : le traçage statique ne voit
    // pas ses sous-modules ni les fichiers WebAssembly. Sans eux l'OCR marche
    // localement mais échoue après le déploiement serverless.
    "/api/v1/travaux": [
      "./node_modules/tesseract.js/src/worker-script/**/*",
      "./node_modules/tesseract.js-core/*",
      "./node_modules/@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz",
    ],
  },
  async redirects() {
    // Anciennes adresses publiques, conservees pour ne pas casser un lien
    // deja envoye a un etablissement. /demo et /etablissements sont desormais
    // un seul parcours (finition V1, 5.2).
    return [
      { source: "/fonctionnalites", destination: "/produit", permanent: true },
      { source: "/demo", destination: "/etablissements", permanent: true },
      // Refonte V2 (ch. 21) : les espaces connectes changent d adresse.
      { source: "/mes-cours", destination: "/app", permanent: true },
      // V6 (dossier du 5 octobre 2026, §2.3) : l espace eleve vit sous /app.
      { source: "/eleve", destination: "/app", permanent: true },
      { source: "/eleve/cours", destination: "/app/cours", permanent: true },
      { source: "/eleve/cours/:seance", destination: "/app/seances/:seance", permanent: true },
      { source: "/eleve/:chemin*", destination: "/app/:chemin*", permanent: true },
      { source: "/mot-de-passe-oublie", destination: "/acces-oublie", permanent: true },
      { source: "/etablissement", destination: "/admin", permanent: true },
      { source: "/etablissement/:chemin*", destination: "/admin/:chemin*", permanent: true },
      { source: "/apres-connexion", destination: "/app", permanent: true },
      // Catalogue V7 (docs/study-v7-mapping.md) : adresses proposées par le
      // dossier, renvoyées vers les écrans existants équivalents. Redirections
      // temporaires : les routes existantes restent canoniques.
      { source: "/app/messages", destination: "/app/messagerie", permanent: false },
      { source: "/app/debloque-moi", destination: "/app/aide", permanent: false },
      { source: "/app/aide-adulte", destination: "/app/demandes", permanent: false },
      { source: "/app/fiches", destination: "/app/reviser#fiches", permanent: false },
      { source: "/app/reviser/seance", destination: "/app/entrainements/nouveau", permanent: false },
      { source: "/app/acces-en-attente", destination: "/acces-en-attente", permanent: false },
      { source: "/app/professeur", destination: "/professeur", permanent: false },
      { source: "/app/studio", destination: "/studio", permanent: false },
      { source: "/app/studio/cours/:id", destination: "/studio/:id", permanent: false },
      { source: "/app/studio/exercices", destination: "/studio/exercices", permanent: false },
      { source: "/app/studio/ateliers", destination: "/app/prof/ateliers", permanent: false },
      { source: "/app/admin", destination: "/admin", permanent: false },
      { source: "/app/admin/eleves", destination: "/admin/import", permanent: false },
      { source: "/app/admin/acces", destination: "/admin/recuperation", permanent: false },
      { source: "/app/admin/moderation", destination: "/admin/moderation", permanent: false },
      { source: "/app/admin/annees", destination: "/admin/annees", permanent: false },
      { source: "/acces-oublie/confirmation", destination: "/acces-oublie", permanent: false },
      { source: "/activation/:jeton", destination: "/invitation/:jeton", permanent: false },
    ];
  },
  async headers() {
    const headers =
      process.env.NODE_ENV === "production"
        ? [...securityHeaders, ...productionOnlyHeaders]
        : securityHeaders;
    return [
      { source: "/:path*", headers },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
    ];
  },
};

export default nextConfig;
