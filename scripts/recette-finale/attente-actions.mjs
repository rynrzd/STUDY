#!/usr/bin/env node
// Régression du harnais, avec un serveur et un navigateur réels, synthétiques.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import { chromium } from "playwright-core";
import { soumettre } from "../recette/navigateur.mjs";

const serveur = createServer(async (requete, reponse) => {
  if (requete.method === "POST") {
    await new Promise((resolve) => setTimeout(resolve, 120));
    if (requete.url === "/inachevee") {
      reponse.writeHead(200, { "content-type": "text/plain" });
      reponse.write("réponse commencée mais jamais terminée");
      return;
    }
    if (["/navigation", "/navigation-fetch"].includes(requete.url)) {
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
    <output>En attente</output>
    <button id="navigation-fetch" onclick="fetch('/navigation-fetch',{method:'POST'}).then(r=>r.text()).then(html=>document.querySelector('output').textContent=new DOMParser().parseFromString(html,'text/html').body.innerText)">Naviguer par fetch</button>
    <button id="inachevee" onclick="fetch('/inachevee',{method:'POST'})">Action interrompue</button>
    <form method="post" action="/navigation"><button id="navigation">Continuer</button></form>`);
});
let navigateur;
let echecs = 0;
try {
  serveur.listen(0, "127.0.0.1"); await once(serveur, "listening");
  const origine = `http://127.0.0.1:${serveur.address().port}`;
  navigateur = await chromium.launch(process.platform === "win32" ? { channel: "msedge" } : {});
  const page = await navigateur.newPage();
  for (const [selecteur, attendu] of [["#sur-place", "Action réellement reçue"], ["#navigation-fetch", "Navigation réellement reçue"], ["#navigation", "Navigation réellement reçue"]]) {
    await page.goto(origine);
    const debut = performance.now();
    await soumettre(page, selecteur, { delai: 5000 });
    const dureeMs = Math.round(performance.now() - debut);
    const texte = await page.locator(selecteur === "#navigation" ? "main" : "output").innerText();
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
  let gardeFou;
  try {
    await assert.rejects(Promise.race([
      soumettre(page, "#inachevee", { delai: 800 }),
      new Promise((_, reject) => { gardeFou = setTimeout(() => reject(new Error("Garde-fou du test atteint sans délai du harnais")), 3000); }),
    ]), /réponse.*délai/iu);
    console.log(JSON.stringify({ scenario: "#inachevee", reussi: true }));
  } catch (erreur) {
    echecs += 1;
    console.log(JSON.stringify({ scenario: "#inachevee", reussi: false, erreur: erreur.message }));
  } finally {
    clearTimeout(gardeFou);
  }
} finally {
  await navigateur?.close();
  serveur.closeAllConnections();
  await new Promise((resolve) => serveur.close(resolve));
}
process.exitCode = echecs ? 1 : 0;
