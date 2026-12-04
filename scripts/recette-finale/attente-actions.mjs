#!/usr/bin/env node
// Régression du harnais, avec un serveur et un navigateur réels, synthétiques.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import { chromium } from "playwright-core";
import { lireDepuisPage, soumettre } from "../recette/navigateur.mjs";

const serveur = createServer(async (requete, reponse) => {
  if (requete.url === "/session") {
    reponse.writeHead(200, { "set-cookie": "__Host-test=synthetique; Path=/; Secure; HttpOnly; SameSite=Lax" });
    reponse.end("Session de recette");
    return;
  }
  if (requete.url === "/prive") {
    if (!requete.headers.cookie?.includes("__Host-test=synthetique")) {
      reponse.writeHead(307, { location: "/session" }).end();
      return;
    }
    reponse.writeHead(200, { "content-type": "application/pdf" });
    reponse.write("%PDF-");
    await new Promise((resolve) => setTimeout(resolve, 100));
    reponse.end("recette");
    return;
  }
  if (requete.method === "POST") {
    await new Promise((resolve) => setTimeout(resolve, 120));
    if (requete.url === "/interrompue" || requete.url === "/transition" || requete.url === "/rendu" || requete.url === "/rendu-bouton" || requete.url === "/fermeture") {
      reponse.writeHead(200, { "content-type": "application/json" });
      reponse.write("{");
    } else if (requete.url === "/navigation") {
      reponse.writeHead(303, { location: "/arrivee" }); reponse.end();
    } else {
      reponse.writeHead(200, { "content-type": "application/json" });
      reponse.end(JSON.stringify({ texte: "Action réellement reçue" }));
    }
    return;
  }
  reponse.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  reponse.end(requete.url === "/arrivee" ? "<main>Navigation réellement reçue</main>" : `<!doctype html>
    <button id="sur-place" onclick="fetch('/action',{method:'POST'}).then(r=>r.json()).then(r=>document.querySelector('output').textContent=r.texte)">Enregistrer</button>
    <button id="transition" onclick="fetch('/transition',{method:'POST'}).then(()=>location.assign('/arrivee'))">Changer d’écran</button>
    <button id="interrompue" onclick="fetch('/interrompue',{method:'POST'})">Patiente</button>
    <button id="rendu" onclick="fetch('/rendu',{method:'POST'}).then(()=>document.querySelector('#succes').hidden=false)">Vérifier</button>
    <button id="rendu-bouton" onclick="this.disabled=true;fetch('/rendu-bouton',{method:'POST'}).then(()=>{document.querySelector('#succes').hidden=false;this.disabled=false})">Confirmer</button>
    <form onsubmit="event.preventDefault();fetch('/fermeture',{method:'POST'}).then(()=>{document.querySelector('#succes').hidden=false;this.remove()})">
      <button id="fermeture">Enregistrer et fermer</button>
    </form>
    <h2 id="succes" hidden>Action vérifiée</h2>
    <output>En attente</output>
    <form method="post" action="/navigation"><button id="navigation">Continuer</button></form>`);
});
let navigateur;
let echecs = 0;
try {
  serveur.listen(0, "127.0.0.1"); await once(serveur, "listening");
  const origine = `http://127.0.0.1:${serveur.address().port}`;
  navigateur = await chromium.launch(process.platform === "win32" ? { channel: "msedge" } : {});
  const page = await navigateur.newPage();
  for (const [selecteur, attendu] of [["#sur-place", "Action réellement reçue"], ["#navigation", "Navigation réellement reçue"], ["#transition", "Navigation réellement reçue"]]) {
    await page.goto(origine);
    const debut = performance.now();
    await soumettre(page, selecteur, { delai: 5000 });
    const dureeMs = Math.round(performance.now() - debut);
    const texte = await page.locator(selecteur === "#sur-place" ? "output" : "main").innerText();
    try {
      assert.equal(texte, attendu, "le résultat serveur est présent avant de poursuivre");
      assert.ok(dureeMs < 4500, `une action réussie ne doit pas consommer le délai de navigation (5000 ms), observé ${dureeMs} ms`);
      console.log(JSON.stringify({ scenario: selecteur, reussi: true, dureeMs }));
    } catch (erreur) {
      echecs += 1;
      console.log(JSON.stringify({ scenario: selecteur, reussi: false, dureeMs, erreur: erreur.message }));
    }
  }
  await page.goto(origine);
  const resultat = page.getByRole("heading", { name: "Action vérifiée" });
  await soumettre(page, "#rendu", { resultat, delai: 2000 });
  assert.equal(await resultat.isVisible(), true);
  console.log("Confirmation rendue sur place avant la fin du flux.");
  await page.goto(origine);
  await soumettre(page, "#rendu-bouton", { delai: 2000 });
  assert.equal(await resultat.isVisible(), true);
  console.log("Bouton réactivé après traitement malgré un flux HTTP encore ouvert.");
  await page.goto(origine);
  await soumettre(page, "#fermeture", { delai: 2000 });
  assert.equal(await resultat.isVisible(), true);
  assert.equal(await page.locator("#fermeture").count(), 0);
  await page.goto(origine);
  await assert.rejects(soumettre(page, "#interrompue", { delai: 2000 }), /corps de la réponse.+ne se termine pas/u);
  console.log("Réponse HTTP incomplète : délai borné et échec explicite.");
  assert.equal((await lireDepuisPage(page, "/prive")).status(), 307);
  await page.goto(`${origine}/session`);
  const fichier = await lireDepuisPage(page, "/prive");
  assert.equal(fichier.status(), 200);
  assert.equal((await fichier.body()).toString(), "%PDF-recette");
  console.log("Téléchargement avec cookie Secure dans Chromium, redirection anonyme observée avant suivi.");
} finally {
  await navigateur?.close();
  serveur.closeAllConnections();
  await new Promise((resolve) => serveur.close(resolve));
}
process.exitCode = echecs ? 1 : 0;
