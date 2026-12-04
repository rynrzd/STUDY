#!/usr/bin/env node
// =============================================================================
// Recette du site servi — AvecStudy
//
//   npm run build && npm run start
//   npm run verifier:site
//
// Ce script interroge le site réellement servi et contrôle ce qui se vérifie
// sans navigateur : codes de réponse, redirections, en-têtes de sécurité,
// structure des pages, et les règles de mise en page du cahier de finition qui
// se lisent dans le balisage — un seul H1, lien d'évitement en premier, aucun
// élément plus large que l'écran en dehors d'un conteneur à défilement.
//
// Ce qu'il ne remplace pas : un œil humain sur un vrai téléphone. Il repère les
// fautes structurelles, pas une hiérarchie visuelle ratée.
// =============================================================================

import { chargerEnv } from "./_commun.mjs";

// Les deux réglages peuvent venir de la ligne de commande ou de .env.local,
// comme le reste de la configuration : un secret se saisit dans un fichier,
// pas dans un historique de terminal.
chargerEnv();

const BASE = (process.env.SITE_BASE ?? "http://localhost:3100").replace(/\/+$/u, "");
const DOMAINE = "https://avecstudy.fr";

/**
 * Déploiement Vercel protégé : les URL de Preview passent par l'authentification
 * Vercel et répondent 302 vers `vercel.com/sso-api`. Un script ne peut donc pas
 * les recetter tel quel.
 *
 * Vercel prévoit pour cela un contournement dédié à l'automatisation :
 * Project Settings → Deployment Protection → Protection Bypass for Automation,
 * qui donne un secret à présenter en en-tête. On le lit ici, jamais on ne
 * l'affiche.
 *
 *   # dans .env.local
 *   SITE_BASE=https://…vercel.app
 *   VERCEL_AUTOMATION_BYPASS_SECRET=…
 */
const BYPASS = process.env.VERCEL_AUTOMATION_BYPASS_SECRET ?? "";

// Seulement l'en-tête de contournement. `x-vercel-set-bypass-cookie` ferait
// répondre 307 vers la même adresse — le temps que Vercel pose son cookie —
// et toutes les vérifications de code de réponse verraient cette redirection
// au lieu de la page.
const ENTETES = BYPASS === "" ? {} : { "x-vercel-protection-bypass": BYPASS };

/** Toutes les requêtes du script passent par ici, pour porter l'en-tête. */
async function demander(chemin, options = {}) {
  return fetch(BASE + chemin, {
    ...options,
    headers: { ...ENTETES, ...(options.headers ?? {}) },
  });
}

const PUBLIQUES = [
  "/", "/produit", "/etablissements", "/securite", "/offre",
  "/aide", "/contact", "/accessibilite",
  "/mentions-legales", "/confidentialite", "/conditions",
];

const PAGES_INDEXABLES = [...PUBLIQUES, "/exemple-pdf"];

// Pages ouvertes mais hors index : elles doivent repondre, sans etre referencees.
const OUVERTES_NON_INDEXEES = ["/connexion", "/acces-oublie"];

const RESSOURCES = ["/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/icon", "/opengraph-image"];
const REDIRECTIONS = [["/fonctionnalites", "/produit"], ["/demo", "/etablissements"],
  ["/mes-cours", "/app"], ["/etablissement", "/admin"], ["/etablissement/import", "/admin/import"],
  ["/apres-connexion", "/app"],
  // V6 : l'espace élève est /app ; les anciennes adresses y sont redirigées
  // définitivement, puis /app renvoie vers la connexion sans session.
  ["/eleve", "/app"], ["/eleve/cours", "/app/cours"], ["/eleve/devoirs", "/app/devoirs"],
  ["/mot-de-passe-oublie", "/acces-oublie"]];
const PRIVEES = ["/administration", "/administration/etablissements", "/administration/journal", "/administration/supervision",
  "/admin", "/admin/classes", "/admin/utilisateurs", "/admin/import",
  "/professeur", "/professeur/classes", "/professeur/devoirs",
  "/app/cours", "/app/devoirs", "/app/entraide",
  "/studio", "/professeur/studio", "/parametres", "/app", "/activation"];

/**
 * Termes qui ne doivent apparaître sur aucune page publique.
 *
 * L'ancienne marque est cherchée avec une limite de mot à gauche : sans cela,
 * le domaine « avecstudy.fr » déclencherait une alerte à chaque page.
 */
const INTERDITS = [
  { libelle: "study. (ancienne marque)", motif: /(^|[^a-z])study\.(?![a-z_])/i },
  { libelle: "Study AI", motif: /study\s*ai\b/i },
  { libelle: "en construction", motif: /en construction/i },
  { libelle: "non opérationnel", motif: /non op[ée]rationnel/i },
  { libelle: "prototype", motif: /prototype/i },
  { libelle: "lorem ipsum", motif: /lorem ipsum/i },
  { libelle: "pas encore raccordé", motif: /pas encore raccord/i },
];

let echecs = 0;

function verifier(condition, texte, detail) {
  if (condition) {
    console.log(`  ok   ${texte}`);
    return true;
  }
  echecs += 1;
  console.log(`  NON  ${texte}${detail ? ` — ${detail}` : ""}`);
  return false;
}

async function principal() {
  console.log(`Recette du site servi sur ${BASE}`);
  if (BYPASS !== "") console.log("Protection de deploiement contournee par secret d automatisation.");
  console.log("");

  // Un déploiement protégé renvoie 302 vers l'authentification Vercel. Le dire
  // tout de suite évite une page de résultats entièrement rouge dont la seule
  // cause est qu'on n'a jamais atteint le site.
  const sonde = await demander("/", { redirect: "manual" });
  if (sonde.status === 302 && (sonde.headers.get("location") ?? "").includes("vercel.com/sso")) {
    console.log(
      "Ce deploiement est protege par l'authentification Vercel : le site n'est\n" +
        "pas joignable par un script.\n\n" +
        "  Project Settings > Deployment Protection > Protection Bypass for\n" +
        "  Automation, puis mettre le secret dans .env.local :\n\n" +
        "    SITE_BASE=" + BASE + "\n" +
        "    VERCEL_AUTOMATION_BYPASS_SECRET=...\n",
    );
    process.exit(2);
  }

  await verifierRoutes();
  await verifierStructure();
  await verifierMiseEnPage();
  await verifierSecurite();

  console.log("\n" + "-".repeat(72));
  if (echecs === 0) {
    console.log("Aucun defaut detecte.");
    process.exit(0);
  }
  console.log(`${echecs} defaut(s) a corriger.`);
  process.exit(1);
}

/* -------------------------------------------------------------------------- */

async function verifierRoutes() {
  console.log("Routes");

  for (const route of [...PUBLIQUES, ...RESSOURCES]) {
    const reponse = await demander(route, { redirect: "manual" });
    verifier(reponse.status === 200, `${route} repond 200`, `HTTP ${reponse.status}`);
  }

  // Ouvertes, mais jamais indexees : elles doivent repondre 200 et porter
  // l en-tete de non-indexation. Une page de connexion referencee par un
  // moteur, c est une page de connexion qu on attaque.
  for (const route of OUVERTES_NON_INDEXEES) {
    const reponse = await demander(route, { redirect: "manual" });
    verifier(reponse.status === 200, `${route} repond 200`, `HTTP ${reponse.status}`);
    const corps = await reponse.text();
    verifier(
      corps.includes("noindex"),
      `${route} demande a ne pas etre indexee`,
      "aucune directive noindex",
    );
  }

  for (const [ancienne, nouvelle] of REDIRECTIONS) {
    const reponse = await demander(ancienne, { redirect: "manual" });
    const cible = reponse.headers.get("location") ?? "";
    verifier(
      reponse.status === 308 && cible.endsWith(nouvelle),
      `${ancienne} redirige definitivement vers ${nouvelle}`,
      `HTTP ${reponse.status} vers ${cible || "(rien)"}`,
    );
  }

  for (const route of PRIVEES) {
    const reponse = await demander(route, { redirect: "manual" });
    const cible = reponse.headers.get("location") ?? "";
    verifier(
      reponse.status === 307 && cible.includes("/connexion"),
      `${route} renvoie vers la connexion quand on n est pas connecte`,
      `HTTP ${reponse.status} vers ${cible || "(rien)"}`,
    );
  }

  const introuvable = await demander("/cette-page-n-existe-pas", { redirect: "manual" });
  verifier(introuvable.status === 404, "une adresse inconnue repond 404", `HTTP ${introuvable.status}`);

  const corps404 = await introuvable.text();
  verifier(
    corps404.includes("Cette page est introuvable") && corps404.includes("/connexion"),
    "la page 404 propose une sortie",
  );
}

async function verifierStructure() {
  console.log("\nStructure des pages publiques");

  for (const route of PUBLIQUES) {
    const html = await (await demander(route)).text();
    const etiquette = route === "/" ? "/ (accueil)" : route;

    const titres = html.match(/<h1[^>]*>/g) ?? [];
    verifier(titres.length === 1, `${etiquette} : un seul titre de niveau 1`, `${titres.length} trouve(s)`);

    const titre = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? "";
    verifier(titre.includes("AvecStudy"), `${etiquette} : le titre porte la marque`, titre);
    verifier(
      !/AvecStudy.*AvecStudy/.test(titre),
      `${etiquette} : la marque n apparait qu une fois dans le titre`,
      titre,
    );

    verifier(
      /<link rel="canonical"/.test(html),
      `${etiquette} : adresse canonique declaree`,
    );

    verifier(
      html.indexOf("lien-evitement") > 0 &&
        html.indexOf("lien-evitement") < html.indexOf("<header"),
      `${etiquette} : le lien d evitement precede l en-tete`,
    );

    const presents = INTERDITS.filter((terme) => terme.motif.test(html)).map((t) => t.libelle);
    verifier(presents.length === 0, `${etiquette} : aucun terme de chantier`, presents.join(", "));

    const liensVides = (html.match(/href="#"/g) ?? []).length;
    verifier(liensVides === 0, `${etiquette} : aucun lien vide`, `${liensVides} trouve(s)`);
  }
}

async function verifierMiseEnPage() {
  console.log("\nMise en page (regles verifiables dans le balisage)");

  for (const route of PUBLIQUES) {
    const html = await (await demander(route)).text();
    const etiquette = route === "/" ? "/ (accueil)" : route;

    // Une largeur minimale superieure a l ecran d un telephone ne doit exister
    // que dans un conteneur a defilement horizontal.
    const largeurs = [...html.matchAll(/min-w-\[(\d+(?:\.\d+)?)(rem|px)\]/g)].map((m) => ({
      valeur: m[2] === "rem" ? Number(m[1]) * 16 : Number(m[1]),
      brut: m[0],
    }));

    const trop = largeurs.filter((l) => l.valeur > 360);
    const conteneurs = (html.match(/overflow-x-auto/g) ?? []).length;

    verifier(
      trop.length === 0 || conteneurs >= trop.length,
      `${etiquette} : chaque element large est dans un conteneur a defilement`,
      `${trop.length} large(s), ${conteneurs} conteneur(s)`,
    );

    // Les tableaux debordent vite : chacun doit etre dans un conteneur.
    const tableaux = (html.match(/<table/g) ?? []).length;
    verifier(
      tableaux === 0 || conteneurs >= tableaux,
      `${etiquette} : chaque tableau est dans un conteneur a defilement`,
      `${tableaux} tableau(x), ${conteneurs} conteneur(s)`,
    );

    if (route === "/") {
      const recherche = html.match(/<form\b[^>]*role="search"[^>]*>[\s\S]*?<\/form>/)?.[0] ?? "";
      const action = /<button\b(?=[^>]*type="submit")(?=[^>]*aria-label="Rechercher")[^>]*>/.test(recherche);
      verifier(action, "accueil : formulaire de recherche avec action accessible");
    } else {
      const boutons = (html.match(/class="[^"]*(\bbouton\b|__button\b)/g) ?? []).length;
      verifier(boutons > 0 || route.startsWith("/mentions"), `${etiquette} : boutons du système de design`, String(boutons));
    }
  }

  // La feuille de style porte les valeurs imposees par le cahier.
  const css = await trouverFeuilleDeStyle();
  // La feuille est minifiée en production : aucun espace n'est garanti.
  const jeton = (nom, valeur) => new RegExp(`--${nom}:\\s*${valeur}`).test(css);

  // Valeurs du systeme de design V2 (ch. 03). Elles sont verifiees sur la page
  // servie, pas sur la feuille de style : ce qui compte est ce qui arrive au
  // navigateur d un lycee, apres compilation et minification.
  // Jetons R2 (dossier « refonte complète, sans 3D », 7 octobre 2026, §02-03).
  verifier(jeton("spacing-contenu", "1200px"), "conteneur de 1200 px");
  verifier(jeton("spacing-app", "1280px"), "cadre applicatif de 1280 px");
  verifier(jeton("spacing-cible", "44px"), "cible tactile de 44 px");
  verifier(jeton("text-h1", "4\.25rem"), "H1 desktop a 68 px");
  verifier(jeton("text-h1-mobile", "2\.5rem"), "H1 mobile a 40 px");
  // Teintes de la refonte V6 (a414378, src/styles/globals.css) : rose-ink.
  verifier(jeton("color-accent", "#81445b"), "rose AvecStudy comme couleur d accent");
  verifier(jeton("color-surlignage", "#f5dce5"), "rose doux de la palette");
  verifier(css.includes("prefers-reduced-motion"), "mouvement reduit respecte");
  verifier(/overflow-x:\s*clip/.test(css), "la regle anti-debordement est posee");

  // La regle ci-dessus dit que le debordement est coupe, pas qu il n y en a
  // pas. Un element plus large que l ecran deborde quand meme sur un telephone
  // — c est arrive, et le controle precedent ne l a pas vu, puisqu il ne
  // regardait que la feuille de style.
  //
  // Ce qui se mesure sans navigateur : les largeurs minimales declarees. Un
  // element qui exige plus que la largeur utile du plus petit ecran vise
  // (320 px moins 40 px de marges) pousse forcement la page.
  const UTILE_320 = 280;
  const coupables = new Set();

  for (const page of PUBLIQUES) {
    const html = await (await demander(page)).text();

    // Une largeur minimale n'est pas fautive en soi : dans un cadre a
    // defilement, c'est meme la bonne facon de presenter un tableau large.
    // Elle ne l'est que sans ce cadre — la page entiere se met alors a defiler.
    const dansUnCadre = (position) =>
      /overflow-x-auto|overflow-auto|overflow-x:\s*auto/.test(
        html.slice(Math.max(0, position - 400), position),
      );

    for (const trouve of html.matchAll(/min-w-\[([\d.]+)(rem|px)\]/g)) {
      const pixels = trouve[2] === "rem" ? Number(trouve[1]) * 16 : Number(trouve[1]);
      if (pixels > UTILE_320 && !dansUnCadre(trouve.index)) {
        coupables.add(`${page} : ${trouve[0]} hors cadre a defilement`);
      }
    }

    // Un tableau ne retrecit pas sous son contenu. Chacun doit vivre dans un
    // cadre a defilement, sans quoi c est lui qui fixe la largeur de la page.
    for (const tableau of html.matchAll(/<table/g)) {
      if (!dansUnCadre(tableau.index)) {
        coupables.add(`${page} : un tableau sans cadre a defilement`);
      }
    }
  }

  verifier(
    coupables.size === 0,
    "aucun element ne force la page au-dela d un ecran de 320 px",
    [...coupables].slice(0, 3).join(" | "),
  );
}

async function verifierSecurite() {
  console.log("\nEn-tetes de securite");

  const reponse = await demander("/");
  const attendus = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "strict-origin-when-cross-origin",
    "cross-origin-opener-policy": "same-origin",
  };

  for (const [nom, valeur] of Object.entries(attendus)) {
    verifier(reponse.headers.get(nom) === valeur, `${nom} : ${valeur}`, reponse.headers.get(nom) ?? "absent");
  }

  const csp = reponse.headers.get("content-security-policy") ?? "";
  verifier(csp.includes("frame-ancestors 'none'"), "CSP : page non encadrable");
  verifier(csp.includes("object-src 'none'"), "CSP : aucun objet externe");

  // ---------------------------------------------------------------------
  // Deux politiques de scripts, et chacune à sa place.
  //
  // Ce contrôle exigeait un nonce partout. C'était une exigence impossible à
  // tenir sur les pages prérendues — elles sont écrites une fois, au build, et
  // ne peuvent pas porter une valeur régénérée à chaque requête. Le résultat
  // en production a été exactement l'inverse du but recherché : un nonce
  // promis dans l'en-tête, absent des balises, et `'strict-dynamic'` qui fait
  // ignorer `'self'` — donc plus un seul script chargé, et aucune
  // interactivité.
  //
  // Ce qu'on vérifie désormais tient en deux phrases. Une page rendue à la
  // demande porte la politique stricte à nonce. Une page prérendue porte
  // `'self' 'unsafe-inline'` et **surtout pas** de nonce, puisqu'elle ne
  // pourrait pas l'honorer.
  // ---------------------------------------------------------------------
  const directiveScript = (valeur) =>
    (valeur.split(";").find((d) => d.trim().startsWith("script-src")) ?? "").trim();

  const scriptVitrine = directiveScript(csp);
  verifier(
    !/nonce-/.test(scriptVitrine) && scriptVitrine.includes("'unsafe-inline'"),
    "CSP : la vitrine prerendue ne promet pas de nonce",
    scriptVitrine,
  );

  const connexion = await demander("/connexion");
  const cspApplication = directiveScript(connexion.headers.get("content-security-policy") ?? "");
  verifier(
    /nonce-/.test(cspApplication) && cspApplication.includes("'strict-dynamic'"),
    "CSP : l application rendue a la demande garde le nonce strict",
    cspApplication,
  );
  verifier(
    !cspApplication.includes("'unsafe-inline'"),
    "CSP : la politique stricte n ouvre pas les scripts en ligne",
    cspApplication,
  );

  // Et la preuve par le HTML : quand un nonce est promis, les balises le
  // portent. C'est ce contrôle-là qui aurait vu la panne.
  const htmlApplication = await connexion.text();
  const nonceAnnonce = cspApplication.match(/'nonce-([^']+)'/)?.[1] ?? null;
  const scripts = htmlApplication.match(/<script\b[^>]*>/g) ?? [];
  const scriptsAvecNonce = scripts.filter((ouverture) => ouverture.includes(`nonce="${nonceAnnonce}"`)).length;
  const scriptsTotal = scripts.length;

  verifier(
    nonceAnnonce !== null && scriptsAvecNonce === scriptsTotal && scriptsTotal > 0,
    "CSP : chaque script de l application porte le nonce annonce",
    `${scriptsAvecNonce}/${scriptsTotal} balises`,
  );

  verifier(reponse.headers.get("x-powered-by") === null, "aucune signature de serveur");

  const canonique = new URL(BASE).host === new URL(DOMAINE).host;
  const robots = await (await demander("/robots.txt")).text();
  const interdits = [...robots.matchAll(/^Disallow:\s*(\S+)\s*$/gim)].map((ligne) => ligne[1]);
  if (interdits.includes("/")) {
    verifier(!canonique, "robots.txt bloque la prévisualisation entière");
  } else {
    verifier(!interdits.includes("/connexion"), "robots.txt laisse lire le noindex de la connexion");
    verifier(["/app/", "/api/", "/invitation/", "/documents/"].every((chemin) => interdits.includes(chemin)),
      "robots.txt écarte les espaces sensibles");
    verifier(robots.includes(`Sitemap: ${DOMAINE}/sitemap.xml`), "robots.txt annonce le sitemap canonique");
  }
  verifier(/noindex/.test(connexion.headers.get("x-robots-tag") ?? ""), "connexion : noindex HTTP");

  const sitemap = await (await demander("/sitemap.xml")).text();
  const adresses = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((correspondance) => correspondance[1]);
  const attendues = PAGES_INDEXABLES.map((chemin) => DOMAINE + chemin);
  verifier(adresses.length === attendues.length && attendues.every((adresse) => adresses.includes(adresse)),
    "sitemap : liste exacte des pages publiques canoniques");
  verifier(!sitemap.includes("<lastmod>"), "sitemap : aucune date artificielle");

  for (const chemin of PAGES_INDEXABLES) {
    const page = await demander(chemin, { redirect: "manual", headers: { "User-Agent": "Googlebot" } });
    verifier(page.status === 200, `sitemap : ${chemin} répond 200`, `HTTP ${page.status}`);
    const html = await page.text();
    const metaRobots = html.match(/<meta[^>]+name="robots"[^>]*>/i)?.[0] ?? "";
    verifier(metaRobots.includes("index") && !metaRobots.includes("noindex"), `sitemap : ${chemin} porte des métadonnées indexables`);
    const url = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i)?.[1];
    verifier(URL.canParse(url ?? "") && new URL(url).href === new URL(DOMAINE + chemin).href,
      `sitemap : ${chemin} porte son URL canonique`, url ?? "(absente)");
    verifier(/noindex/.test(page.headers.get("x-robots-tag") ?? "") === !canonique, `Googlebot : indexation HTTP de ${chemin} selon l’hôte`);
  }

  const accueil = await (await demander("/")).text();
  const donneesSite = accueil.match(/<script[^>]+type="application\/ld\+json"[^>]*>([^<]+)<\/script>/i)?.[1];
  try {
    const site = JSON.parse(donneesSite ?? "null");
    verifier(site?.["@type"] === "WebSite" && site.name === "AvecStudy" && site.url === DOMAINE + "/",
      "accueil : données structurées WebSite");
  } catch {
    verifier(false, "accueil : données structurées WebSite");
  }
  const icone = await demander("/icon");
  verifier(icone.ok && icone.headers.get("content-type")?.includes("image/png"), "favicon servi en PNG");
}

async function trouverFeuilleDeStyle() {
  const html = await (await demander("/")).text();
  // Depuis experimental.inlineCss (next.config.ts), la feuille est servie dans
  // des balises <style> de la page, plus par un <link> : on lit les deux.
  const enLigne = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
  const liens = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map((m) => m[1]);
  const externes = await Promise.all(liens.map(async (l) => (await fetch(new URL(l, BASE), { headers: ENTETES })).text()));
  return [enLigne, ...externes].join("\n");
}

principal().catch((erreur) => {
  console.error(`recette : ${erreur.message}`);
  process.exit(1);
});
