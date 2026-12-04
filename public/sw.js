/* Le secours hors ligne est embarqué dans ce script. Le worker ne crée aucun cache. */
const HORS_LIGNE = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Connexion indisponible — AvecStudy</title>
<style>
  body { margin: 0; background: #f8f7f9; color: #29282e; font: 1rem/1.6 system-ui, sans-serif }
  main { max-width: 35rem; margin: 10vh auto; padding: 1.5rem }
  a { display: inline-flex; min-height: 44px; align-items: center; color: #81445b; font-weight: 700 }
</style></head><body><main>
<h1>Connexion indisponible</h1>
<p>Rétablis le réseau puis rouvre AvecStudy. Tes devoirs et tes remises nécessitent une connexion.</p>
<p>Sur un appareil partagé, reconnecte-le au réseau pour terminer ta déconnexion.</p>
<a href="/">Revenir à l’accueil</a>
</main></body></html>`;

self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const cles = await caches.keys();
    await Promise.all(cles.filter((cle) => cle.startsWith("study-")).map((cle) => caches.delete(cle)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const requete = event.request;
  if (requete.method !== "GET" || requete.mode !== "navigate") return;
  const url = new URL(requete.url);
  if (url.origin !== self.location.origin) return;
  if (["/api/", "/documents/", "/images-studio/"].some((prefixe) => url.pathname.startsWith(prefixe))) return;

  event.respondWith(fetch(requete).catch(() => new Response(HORS_LIGNE, {
    status: 503,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      "X-Robots-Tag": "noindex, nofollow",
    },
  })));
});
