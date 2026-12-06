#!/usr/bin/env node
// Régression du harnais, avec un serveur et un navigateur réels, synthétiques.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import { chromium } from "playwright-core";
import { lireDepuisPage, soumettre } from "../recette/navigateur.mjs";

const serveur = createServer(async (requete, reponse) => {
  if (requete.url === "/prive") {
    if (!requete.headers.cookie?.includes("bff=synthetique")) {
      reponse.writeHead(307, { location: "/connexion" }); reponse.end();
    } else {
      reponse.writeHead(200, { "content-type": "application/octet-stream" }); reponse.end(Buffer.from([0, 1, 255]));
    }
    return;
  }
  if (requete.url === "/interdit") { reponse.writeHead(404); reponse.end("Introuvable"); return; }
  if (requete.method === "POST") {
    await new Promise((resolve) => setTimeout(resolve, 120));
    if (["/inachevee", "/abandon-navigation", "/abandon-sur-place", "/coupee"].includes(requete.url)) {
      reponse.writeHead(200, { "content-type": "text/plain" });
      reponse.write("réponse commencée mais jamais terminée");
      if (requete.url === "/coupee") setTimeout(() => reponse.destroy(), 150);
      return;
    }
    if (["/sans-corps", "/activite"].includes(requete.url)) {
      reponse.writeHead(204); reponse.end();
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
    <button id="sans-corps" onclick="fetch('/sans-corps',{method:'POST'}).then(r=>{if(r.status===204)document.querySelector('output').textContent='Action sans corps reçue'})">Action 204</button>
    <button id="bruitee" onclick="fetch('/activite',{method:'POST'}).then(()=>fetch('/action-bruitee',{method:'POST'})).then(r=>r.json()).then(r=>document.querySelector('output').textContent=r.texte)">Action avec activité de session</button>
    <button id="redirect-abort" onclick="const arret=new AbortController();fetch('/abandon-navigation',{method:'POST',signal:arret.signal}).then(()=>{arret.abort();location.href='/arrivee'})">Navigation interrompant le flux</button>
    <button id="sur-place-abort" onclick="this.disabled=true;const arret=new AbortController();fetch('/abandon-sur-place',{method:'POST',signal:arret.signal}).then(r=>{r.text().catch(()=>{});setTimeout(()=>{arret.abort();setTimeout(()=>{document.querySelector('output').textContent='Revalidation réellement reçue';this.disabled=false},200)},50)})">Revalidation interrompant le flux</button>
    <button id="abandon-sans-rendu" onclick="this.disabled=true;const arret=new AbortController();fetch('/abandon-sur-place',{method:'POST',signal:arret.signal}).then(r=>{r.text().catch(()=>{});setTimeout(()=>arret.abort(),50)})">Abandon sans rendu</button>
    <button class="doublon" hidden>Formulaire masqué</button>
    <button class="doublon" onclick="fetch('/action',{method:'POST'}).then(r=>r.json()).then(r=>document.querySelector('output').textContent=r.texte)">Formulaire visible</button>
    <button id="coupee" onclick="fetch('/coupee',{method:'POST'}).then(r=>r.text()).catch(()=>{})">Réponse coupée sans navigation</button>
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
  await page.goto(origine);
  const sansSession = await lireDepuisPage(page, origine + "/prive");
  assert.equal(sansSession.status(), 307, "la redirection vers la connexion ne devient pas un faux 200");
  assert.equal((await sansSession.body()).length, 0);
  console.log(JSON.stringify({ scenario: "téléchargement anonyme redirigé", reussi: true }));
  await page.context().addCookies([{ name: "bff", value: "synthetique", url: origine, secure: true, httpOnly: true, sameSite: "Lax" }]);
  const avecSession = await lireDepuisPage(page, origine + "/prive");
  assert.equal(avecSession.status(), 200);
  assert.deepEqual(await avecSession.body(), Buffer.from([0, 1, 255]), "les octets sont lus avec le cookie Secure par Chromium");
  console.log(JSON.stringify({ scenario: "téléchargement authentifié exact", reussi: true }));
  assert.equal((await lireDepuisPage(page, origine + "/interdit")).status(), 404);
  console.log(JSON.stringify({ scenario: "refus 404 conservé", reussi: true }));
  await assert.rejects(lireDepuisPage(page, "https://example.invalid/prive"), /origine/iu);
  console.log(JSON.stringify({ scenario: "lecture hors origine refusée", reussi: true }));
  for (const [selecteur, cheminAction, attendu] of [["#sur-place", "/action", "Action réellement reçue"], [".doublon", "/action", "Action réellement reçue"], ["#sans-corps", "/sans-corps", "Action sans corps reçue"], ["#bruitee", "/action-bruitee", "Action réellement reçue"], ["#navigation-fetch", "/navigation-fetch", "Navigation réellement reçue"], ["#navigation", "/navigation", "Navigation réellement reçue"], ["#redirect-abort", "/abandon-navigation", "Navigation réellement reçue"], ["#sur-place-abort", "/abandon-sur-place", "Revalidation réellement reçue"]]) {
    await page.goto(origine);
    const debut = performance.now();
    const reponseAction = await soumettre(page, selecteur, { delai: 5000, ...(selecteur === "#navigation" ? {} : { cheminAction }) });
    const dureeMs = Math.round(performance.now() - debut);
    const texte = await page.locator(["#navigation", "#redirect-abort"].includes(selecteur) ? "main" : "output").innerText();
    try {
      assert.equal(texte, attendu, "le résultat serveur est présent avant de poursuivre");
      if (selecteur === "#sur-place-abort") assert.equal(reponseAction.request().failure()?.errorText, "net::ERR_ABORTED");
      assert.equal(new URL(reponseAction.url()).pathname, cheminAction, "la réponse attendue appartient à l'action, pas au signal d'activité en arrière-plan");
      assert.ok(dureeMs < 4500, `une action réussie ne doit pas consommer le délai de navigation (5000 ms), observé ${dureeMs} ms`);
      console.log(JSON.stringify({ scenario: selecteur, reussi: true, dureeMs }));
    } catch (erreur) {
      echecs += 1;
      console.log(JSON.stringify({ scenario: selecteur, reussi: false, dureeMs, erreur: erreur.message }));
    }
  }
  await page.goto(origine);
  await assert.rejects(soumettre(page, "#coupee", { delai: 2000, cheminAction: "/coupee" }), /été interrompue/iu);
  assert.equal(new URL(page.url()).pathname, "/", "un transport cassé ne doit pas être accepté comme une navigation");
  console.log(JSON.stringify({ scenario: "#coupee", reussi: true }));
  await page.goto(origine);
  await assert.rejects(soumettre(page, "#abandon-sans-rendu", { delai: 800, cheminAction: "/abandon-sur-place" }), /Timeout/iu);
  assert.equal(await page.locator("output").innerText(), "En attente");
  console.log(JSON.stringify({ scenario: "#abandon-sans-rendu", reussi: true }));
  await page.goto(origine);
  await page.locator(".doublon[hidden]").evaluate((element) => element.removeAttribute("hidden"));
  await assert.rejects(soumettre(page, ".doublon"), /strict mode violation/iu);
  console.log(JSON.stringify({ scenario: "deux formulaires visibles refusés", reussi: true }));
  await page.goto(origine);
  let gardeFou;
  try {
    await assert.rejects(Promise.race([
      soumettre(page, "#inachevee", { delai: 800, cheminAction: "/inachevee" }),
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
