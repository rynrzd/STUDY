import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const base = process.env.SITE_BASE ?? "";
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/u, "Mesure réservée au serveur de test local.");
const navigateur = await chromium.launch();
const resultats = [];
const budgets = { lcpMs: 2500, fcpMs: 1800, cls: 0.1, ttfbMs: 800, jsOctets: 450 * 1024 };
try {
  for (const mobile of [false, true]) {
    for (const chemin of ["/", "/connexion", "/inscription/professeur"]) {
      const mesures = [];
      for (let repetition = 0; repetition < 3; repetition++) {
        const contexte = await navigateur.newContext({ viewport: { width: mobile ? 390 : 1280, height: 900 } });
        try {
          const page = await contexte.newPage();
          if (mobile) {
            const cdp = await contexte.newCDPSession(page);
            await cdp.send("Network.emulateNetworkConditions", {
              offline: false, downloadThroughput: 200 * 1024, uploadThroughput: 90 * 1024, latency: 150,
            });
            await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
          }
          await page.addInitScript(() => {
            window.__mesuresRecette = { lcp: 0, cls: 0 };
            new PerformanceObserver((liste) => {
              for (const entree of liste.getEntries()) window.__mesuresRecette.lcp = entree.startTime;
            }).observe({ type: "largest-contentful-paint", buffered: true });
            new PerformanceObserver((liste) => {
              for (const entree of liste.getEntries()) if (!entree.hadRecentInput) window.__mesuresRecette.cls += entree.value;
            }).observe({ type: "layout-shift", buffered: true });
          });
          const reponse = await page.goto(`${base}${chemin}`, { waitUntil: "networkidle", timeout: 60_000 });
          assert.equal(reponse.status(), 200, "Vraie page de test servie");
          assert.ok(await page.locator("h1:visible").count(), "Contenu attendu rendu");
          await page.waitForTimeout(1000);
          mesures.push(await page.evaluate(() => {
            const navigation = performance.getEntriesByType("navigation")[0];
            return {
              lcpMs: window.__mesuresRecette.lcp,
              fcpMs: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
              cls: window.__mesuresRecette.cls,
              ttfbMs: navigation.responseStart - navigation.requestStart,
              jsOctets: performance.getEntriesByType("resource")
                .filter((r) => /\.js(?:\?|$)/u.test(r.name)).reduce((somme, r) => somme + r.encodedBodySize, 0),
            };
          }));
        } finally { await contexte.close(); }
      }
      const medianes = Object.fromEntries(Object.keys(budgets).map((nom) => [nom, mesures.map((m) => m[nom]).sort((a, b) => a - b)[1]]));
      const valides = medianes.lcpMs > 0 && medianes.fcpMs > 0 && medianes.jsOctets > 0;
      const ecarts = Object.entries(budgets).filter(([nom, limite]) => medianes[nom] > limite).map(([nom]) => nom);
      resultats.push({ chemin, profil: mobile ? "390px, réseau bridé et CPU /4" : "1280px", mesures, medianes, ecarts, reussi: valides && ecarts.length === 0 });
      console.log(`${chemin} ${mobile ? "mobile" : "bureau"} : ${JSON.stringify(medianes)} ; écarts ${ecarts.join(", ") || "aucun"}`);
    }
  }
} finally {
  await navigateur.close();
  const dossier = new URL("../../tests/.tmp/performance/", import.meta.url);
  await mkdir(dossier, { recursive: true });
  await writeFile(new URL("rapport.json", dossier), JSON.stringify({
    date: new Date().toISOString(), budgets, resultats,
    limites: ["Build de production sur runner, serveur local sans TLS ni latence hébergeur.", "Cache navigateur froid, serveur préchauffé ; médiane de trois passages.", "Données de laboratoire : aucun score Lighthouse, INP terrain ou Safari revendiqué."],
  }, null, 2));
}
assert.equal(resultats.length, 6, "Les six cas doivent être mesurés");
assert.ok(resultats.every((r) => r.reussi), "Budget de performance dépassé ou mesure manquante (rapport conservé).");
