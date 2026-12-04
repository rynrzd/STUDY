import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { indexationAutorisee } from "./lib/indexation.ts";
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

const METHODES_SANS_EFFET = new Set(["GET", "HEAD", "OPTIONS"]);

function nonce(): string {
  const octets = new Uint8Array(16);
  crypto.getRandomValues(octets);
  return btoa(String.fromCharCode(...octets));
}

/**
 * Les pages de vitrine rendues à l'avance.
 *
 * Une page prérendue est écrite une fois, au build : elle ne peut pas porter un
 * nonce régénéré à chaque requête, et Next l'a documenté — les nonces ne
 * s'appliquent qu'aux pages rendues à la demande. Pour ces pages-là, la
 * politique à nonce ne protège rien : elle empêche seulement le site de
 * fonctionner.
 *
 * D'où cette liste, et le raisonnement qui la justifie. Ce que la CSP arrête,
 * c'est l'exécution d'un script injecté. Pour qu'un script soit injecté, il
 * faut une entrée par laquelle l'injecter. Ces pages n'en ont aucune : elles
 * n'affichent que du texte écrit dans le dépôt, jamais une donnée venue d'un
 * élève, d'un professeur ou d'un fichier déposé. Tout ce qui rend du contenu
 * saisi par quelqu'un — le Studio, les séances, les questions d'entraide, les
 * noms importés, les noms de fichiers — vit dans l'application connectée, qui
 * est rendue à la demande et garde la politique stricte.
 *
 * La liste est **exacte**, jamais par préfixe : une future page privée sous un
 * chemin voisin ne doit pas hériter de la politique relâchée. Et une nouvelle
 * page de vitrine oubliée ici reçoit la politique stricte, donc casse
 * visiblement à la recette — c'est le bon sens de l'échec.
 */
const VITRINES_PRERENDUES = new Set([
  "/", "/accessibilite", "/aide", "/conditions", "/confidentialite",
  "/exemple-pdf", "/lien-expire", "/maintenance", "/mentions-legales",
  "/offre", "/produit", "/securite",
]);

function politiqueCsp(valeurNonce: string | null, developpement: boolean, forcerHttps: boolean): string {
  const directives: string[] = [
    "default-src 'self'",
    // Deux politiques, selon que la page peut porter un nonce ou non.
    //
    // Avec nonce : 'strict-dynamic' laisse les scripts chargés par un script à
    // nonce fonctionner, sans ouvrir une liste d'hôtes. C'est la politique
    // forte, et c'est celle de toute l'application connectée.
    //
    // Sans nonce : 'self' autorise les fichiers de l'application, et
    // 'unsafe-inline' l'amorce que Next écrit dans le HTML prérendu. Attention
    // au piège : dès qu'un nonce est présent, le navigateur **ignore**
    // 'unsafe-inline'. Les deux ne se combinent donc pas, il faut choisir.
    valeurNonce === null
      ? "script-src 'self' 'unsafe-inline'"
      : `script-src 'self' 'nonce-${valeurNonce}' 'strict-dynamic'`,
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
    directives[1] =
      valeurNonce === null
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : `script-src 'self' 'nonce-${valeurNonce}' 'strict-dynamic' 'unsafe-eval'`;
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

  // Une page prérendue ne peut pas porter de nonce : lui en promettre un dans
  // l'en-tête revient à bloquer tous ses scripts.
  const prerendue = VITRINES_PRERENDUES.has(requete.nextUrl.pathname);
  const valeurNonce = prerendue ? null : nonce();
  const hote = requete.headers.get("host");
  // WebKit applique aussi la mise à niveau HTTPS aux sous-ressources loopback.
  // Une recette HTTP locale peut l'omettre sans desserrer le reste de la CSP.
  const recetteHttpLocale = process.env.VERCEL_ENV === undefined
    && (process.env.APP_ENV === "recette" || process.env.APP_ENV === "developpement")
    && /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/u.test(hote ?? "");
  const politique = politiqueCsp(valeurNonce, developpement, !developpement && !recetteHttpLocale);

  const entetes = new Headers(requete.headers);
  if (valeurNonce !== null) entetes.set("x-study-nonce", valeurNonce);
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
  if (valeurNonce !== null) reponse.headers.set("x-study-nonce", valeurNonce);
  const chemin = requete.nextUrl.pathname;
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
