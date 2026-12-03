import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, firefox, webkit } from "playwright-core";

const origine = process.env.SITE_BASE;
assert.match(origine ?? "", /^http:\/\/127\.0\.0\.1:\d+$/u, "Build de production local requis.");
const dossier = new URL("../../tests/.tmp/pwa/", import.meta.url);
await mkdir(dossier, { recursive: true });

const manifeste = await (await fetch(origine + "/manifest.webmanifest")).json();
assert.equal(manifeste.name, "AvecStudy");
assert.equal(manifeste.display, "standalone");
assert.equal(manifeste.scope, "/");
assert.equal(manifeste.start_url, "/");
for (const pixels of [192, 512]) {
  const icone = manifeste.icons.find((entree) => entree.sizes === `${pixels}x${pixels}`);
  const image = await fetch(new URL(icone.src, origine));
  assert.equal(image.status, 200);
  assert.match(image.headers.get("content-type"), /^image\/png/);
  const buffer = Buffer.from(await image.arrayBuffer());
  assert.equal(buffer.toString("ascii", 12, 16), "IHDR");
  assert.equal(buffer.readUInt32BE(16), pixels);
  assert.equal(buffer.readUInt32BE(20), pixels);
}

for (const [moteur, type] of Object.entries({ chromium, firefox, webkit })) {
  if (process.env.PWA_MOTEUR && process.env.PWA_MOTEUR !== moteur) continue;
  const navigateur = await type.launch();
  try {
    const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
    const page = await contexte.newPage();

    // Enregistrer un cache du worker v2, puis vérifier sa purge à l'activation.
    const reponse = await page.goto(origine + "/robots.txt");
    assert.equal(reponse.status(), 200);
    await page.evaluate(async () => {
      const cache = await caches.open("study-statique-v2");
      await cache.put("/ressource-fictive", new Response("ancienne version"));
    });

    await page.goto(origine + "/connexion");
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), { timeout: 15_000 });
    assert.ok(!(await page.evaluate(() => caches.keys())).includes("study-statique-v2"));
    if (moteur === "chromium") {
      const cdp = await contexte.newCDPSession(page);
      const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
      assert.deepEqual(installabilityErrors, [], "Chromium valide les critères d’installation");
    }

    const sante = await page.evaluate(async () => {
      const reponse = await fetch("/api/v1/etat");
      return { corps: await reponse.json(), cache: reponse.headers.get("cache-control") };
    });
    assert.deepEqual(Object.keys(sante.corps), ["etat"]);
    assert.equal(sante.cache, "no-store");

    await contexte.setOffline(true);
    const horsLigne = await page.goto(origine + "/app");
    assert.equal(horsLigne.status(), 503);
    assert.ok(await page.getByRole("heading", { name: "Connexion indisponible" }).isVisible());
    assert.match(horsLigne.headers()["cache-control"], /no-store/);
    const apiCachee = await page.evaluate(() => fetch("/api/v1/etat").then(() => true, () => false));
    assert.equal(apiCachee, false);
    await page.screenshot({ path: new URL(`${moteur}-hors-ligne.png`, dossier).pathname });
    assert.deepEqual(await page.evaluate(() => caches.keys()), []);

    await contexte.setOffline(false);
    await page.getByRole("link", { name: "Revenir à l’accueil" }).click();
    await page.waitForURL(origine + "/");
    assert.ok(await page.locator("h1:visible").count());
    assert.deepEqual(await page.evaluate(() => caches.keys()), []);
    console.log(`${moteur} ${navigateur.version()} — manifeste, purge v2, hors ligne 503, API non cachée et reprise vérifiés`);
  } finally {
    await navigateur.close();
  }
}
