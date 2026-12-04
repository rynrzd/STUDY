import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer, request } from "node:http";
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

// setOffline ne coupe pas de manière identique les requêtes des workers
// selon les moteurs. Interrompre la vraie connexion HTTP locale coupe le
// transport pour la page et son worker sans remplacer les réponses.
let reseauCoupe = false;
const relais = createServer((entree, sortie) => {
  if (reseauCoupe) {
    entree.socket.destroy();
    return;
  }
  const cible = new URL(origine);
  const amont = request({
    hostname: cible.hostname,
    port: cible.port,
    path: entree.url,
    method: entree.method,
    headers: entree.headers,
  }, (reponse) => {
    sortie.writeHead(reponse.statusCode, reponse.headers);
    reponse.pipe(sortie);
  });
  amont.on("error", () => sortie.destroy());
  sortie.on("close", () => amont.destroy());
  entree.pipe(amont);
});
relais.listen(0, "127.0.0.1");
await once(relais, "listening");
const origineTest = `http://127.0.0.1:${relais.address().port}`;
const erreurs = [];
try {
  for (const [moteur, type] of Object.entries({ chromium, firefox, webkit })) {
    if (process.env.PWA_MOTEUR && process.env.PWA_MOTEUR !== moteur) continue;
    let navigateur;
    try {
      navigateur = await type.launch();
      const contexte = await navigateur.newContext({ viewport: { width: 390, height: 844 } });
      const page = await contexte.newPage();

      // Enregistrer un cache du worker v2, puis vérifier sa purge à l'activation.
      const reponse = await page.goto(origineTest + "/robots.txt");
      assert.equal(reponse.status(), 200);
      await page.evaluate(async () => {
        const cache = await caches.open("study-statique-v2");
        await cache.put("/ressource-fictive", new Response("ancienne version"));
      });

      await page.goto(origineTest + "/connexion");
      await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller), undefined, { timeout: 15_000 });
      assert.ok(!(await page.evaluate(() => caches.keys())).includes("study-statique-v2"));
      if (moteur === "chromium") {
        const cdp = await contexte.newCDPSession(page);
        const { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
        assert.deepEqual(installabilityErrors, [], "Chromium valide les critères d’installation");
      }

      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "Connexion ajustée à 390 px");
      await page.getByRole("button", { name: "Afficher le mot de passe", exact: true }).press("Enter");
      assert.equal(await page.locator("#motDePasse").getAttribute("type"), "text");

      await page.goto(origineTest + "/inscription/professeur");
      await page.locator("#prenom").fill("Camille");
      await page.locator("#nom").fill("Recette");
      await page.locator("#email").fill("camille@example.test");
      await page.locator("#motDePasse").fill("Une phrase de recette locale !");
      await page.locator("#confirmation").fill("Une phrase de recette locale !");
      await page.getByRole("button", { name: "Continuer", exact: true }).press("Enter");
      await page.getByRole("checkbox", { name: "Mathématiques", exact: true }).waitFor({ state: "visible" });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "Inscription ajustée à 390 px");

      const sante = await page.evaluate(async () => {
        const reponse = await fetch("/api/v1/etat");
        return { corps: await reponse.json(), cache: reponse.headers.get("cache-control") };
      });
      assert.deepEqual(Object.keys(sante.corps), ["etat"]);
      assert.equal(sante.cache, "no-store");

      reseauCoupe = true;
      const horsLigne = await page.goto(origineTest + "/app");
      assert.equal(horsLigne.status(), 503);
      assert.ok(await page.getByRole("heading", { name: "Connexion indisponible" }).isVisible());
      assert.match(horsLigne.headers()["cache-control"], /no-store/);
      const apiCachee = await page.evaluate(() => fetch("/api/v1/etat").then(() => true, () => false));
      assert.equal(apiCachee, false);
      await page.screenshot({ path: new URL(`${moteur}-hors-ligne.png`, dossier).pathname });
      assert.deepEqual(await page.evaluate(() => caches.keys()), []);

      reseauCoupe = false;
      await page.getByRole("link", { name: "Revenir à l’accueil" }).click();
      await page.waitForURL(origineTest + "/");
      assert.ok(await page.locator("h1:visible").count());
      assert.deepEqual(await page.evaluate(() => caches.keys()), []);
      console.log(`${moteur} ${navigateur.version()} — connexion et inscription à 390 px, manifeste, purge v2, hors ligne 503 et reprise vérifiés`);
    } catch (erreur) {
      console.error(`${moteur}: ${erreur.message}`);
      erreurs.push(moteur);
    } finally {
      reseauCoupe = false;
      await navigateur?.close();
    }
  }
} finally {
  relais.closeAllConnections();
  await new Promise((resolve) => relais.close(resolve));
}
assert.deepEqual(erreurs, [], "Tous les moteurs demandés doivent réussir.");
