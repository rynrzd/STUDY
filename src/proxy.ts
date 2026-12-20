import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { DOMAINE } from "./lib/identite-legale.ts";
import { indexationAutorisee, PAGES_INDEXABLES } from "./lib/indexation.ts";
import { originesAutorisees, verifierMutation } from "./lib/csrf.ts";
import { estEchangeChatGPT, cspRetourChatGPT } from "./lib/chatgpt-frontiere.ts";

/**
 * Proxy (ex-middleware) — WEB-02 et WEB-03.
 *
 * Trois contrôles transverses :
 *
 *  1. Poser une CSP à nonce, regénéré à chaque réponse.
 *  2. Refuser au plus tôt une mutation qui vient manifestement d'un autre site.
 *
 * Ce quil ne fait PAS, volontairement : autoriser. Ce filtre ne lit aucune
 * session et n'accorde aucun droit. Toute autorisation est décidée côté serveur,
 * au plus près de la donnée, par les politiques RLS et les contrôles d'objet
 * (ch. 02 : cacher un menu ne protège pas une ressource).
 */

const pagesPubliques = new Set<string>(PAGES_INDEXABLES);
const METHODES_SANS_EFFET = new Set(["GET", "HEAD", "OPTIONS"]);

function nonce(): string {
  const octets = new Uint8Array(16);
  crypto.getRandomValues(octets);
  return btoa(String.fromCharCode(...octets));
}

function politiqueCsp(valeurNonce: string, developpement: boolean, forcerHttps: boolean): string {
  const directives: string[] = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${valeurNonce}' 'strict-dynamic'`,
    // Next injecte des styles en ligne ; 'unsafe-inline' reste nécessaire ici.
    // C'est une limite connue, à réévaluer, pas un choix de confort : elle est
    // notée dans docs/02-modele-de-menace.md.
    "style-src 'self' 'unsafe-inline'",
    // Polices auto-hébergées uniquement (ch. 03).
    "font-src 'self'",
    "img-src 'self' data: blob:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "manifest-src 'self'",
    "worker-src 'self' blob:",
  ];

  if (forcerHttps) directives.push("upgrade-insecure-requests");
  if (developpement) {
    // Le rechargement à chaud a besoin d'eval et d'un websocket local.
    directives[1] += " 'unsafe-eval'";
    directives[directives.indexOf("connect-src 'self'")] = "connect-src 'self' ws: wss:";
  }

  return directives.join("; ");
}

/**
 * Le verdict d'origine, rendu par `src/lib/csrf.ts`.
 *
 * Il l'était autrefois ici, par une copie plus indulgente de la même règle :
 * `verifierMutation` était couverte de tests verts et n'était appelée par
 * personne (audit du 23 septembre 2026, constat F-06). La règle vit maintenant
 * à un seul endroit, celui qui est éprouvé.
 */
function origineAcceptable(requete: NextRequest): boolean {
  const acceptees = originesAutorisees(requete.nextUrl.origin);

  // Aucune origine déclarée : développement local, où APP_ORIGIN peut manquer.
  // En production elle est exigée au démarrage, ce cas n'y survient pas.
  const reference = acceptees.length === 0 ? [requete.nextUrl.origin] : acceptees;

  return verifierMutation(
    {
      methode: requete.method,
      origine: requete.headers.get("origin"),
      referer: requete.headers.get("referer"),
      fetchSite: requete.headers.get("sec-fetch-site"),
      fetchMode: requete.headers.get("sec-fetch-mode"),
    },
    reference,
  ).accepte;
}

export default function proxy(requete: NextRequest) {
  const developpement = process.env.NODE_ENV !== "production";

  // Les webhooks sont authentifiés par signature : la logique CSRF navigateur
  // ne s'y applique pas (ch. 25).
  const estWebhook = requete.nextUrl.pathname.startsWith("/api/v1/webhooks/");

  // La file de travaux s'authentifie par CRON_SECRET, pas par cookie : elle
  // n'est jamais appelee depuis une page, et la verification d'origine n'a rien
  // a y verifier. Le controle du secret, lui, reste dans la route.
  const estFileDeTravaux = requete.nextUrl.pathname === "/api/v1/travaux";

  if (
    !estWebhook &&
    !estFileDeTravaux &&
    !estEchangeChatGPT(requete.nextUrl.pathname, requete.method, requete.headers) &&
    !METHODES_SANS_EFFET.has(requete.method) &&
    !origineAcceptable(requete)
  ) {
    // Réponse volontairement muette : pas de détail sur ce qui a échoué.
    return new NextResponse(
      JSON.stringify({ erreur: "requete_refusee" }),
      { status: 403, headers: { "content-type": "application/json; charset=utf-8" } },
    );
  }

  const valeurNonce = nonce();
  const hote = requete.headers.get("host");
  // WebKit applique aussi la mise à niveau HTTPS aux sous-ressources loopback.
  // Une recette HTTP locale peut l'omettre sans desserrer le reste de la CSP.
  const recetteHttpLocale = process.env.VERCEL_ENV === undefined
    && (process.env.APP_ENV === "recette" || process.env.APP_ENV === "developpement")
    && /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/u.test(hote ?? "");
  const politique = politiqueCsp(valeurNonce, developpement, !developpement && !recetteHttpLocale);

  const entetes = new Headers(requete.headers);
  entetes.set("x-study-nonce", valeurNonce);
  // Le chemin demandé, pour qu'une reconnexion ramène au même endroit
  // (dossier V6, §6.1). C'est une indication de navigation, jamais un droit :
  // il est revalidé par suiteSure() avant tout usage.
  entetes.set("x-study-chemin", `${requete.nextUrl.pathname}${requete.nextUrl.search}`);

  // C'est **cette ligne** qui fait que le site fonctionne.
  //
  // Next ne lit pas d'en-tête maison pour connaître le nonce : il relit la
  // directive `script-src` de l'en-tête `Content-Security-Policy` **de la
  // requête**, et y cherche `'nonce-…'`. C'est ce nonce qu'il recopie ensuite
  // sur chacune de ses balises `<script>`.
  //
  // Sans elle, aucun script ne portait de nonce. Avec `'strict-dynamic'`, le
  // mot-clé `'self'` est ignoré par le navigateur : plus un seul script de
  // l'application ne se chargeait en production. React ne s'hydratait jamais,
  // et tout ce qui demande du JavaScript — les onglets, le menu du téléphone,
  // la validation du formulaire de connexion, les boutons d'impression —
  // restait inerte, sans la moindre erreur visible côté serveur.
  entetes.set("Content-Security-Policy", cspRetourChatGPT(politique, requete.nextUrl.pathname));

  const reponse = NextResponse.next({ request: { headers: entetes } });
  reponse.headers.set("Content-Security-Policy", cspRetourChatGPT(politique, requete.nextUrl.pathname));
  reponse.headers.set("x-study-nonce", valeurNonce);
  const chemin = requete.nextUrl.pathname;
  if (pagesPubliques.has(chemin)) {
    reponse.headers.set("Access-Control-Allow-Origin", DOMAINE);
  }
  if (chemin !== "/robots.txt" && chemin !== "/sitemap.xml"
    && !indexationAutorisee(chemin, hote, process.env.VERCEL_ENV)) {
    // Les robots peuvent utiliser ces images pour les résultats et le partage.
    const imagePublique = chemin === "/icon" || chemin === "/apple-icon" || chemin === "/opengraph-image";
    if (!imagePublique) reponse.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return reponse;
}

export const config = {
  // Les fichiers statiques ne passent pas par ce filtre.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|fonts/).*)"],
};
