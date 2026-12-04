import assert from "node:assert/strict";
import { once } from "node:events";
import { createServer } from "node:http";
import { randomBytes } from "node:crypto";

let panne = true;
const serveur = createServer((requete, reponse) => {
  assert.match(requete.url, /^\/storage\/v1\/object\//u);
  reponse.writeHead(200, { "content-type": "application/pdf" });
  if (panne) reponse.flushHeaders();
  else reponse.end("%PDF-1.4\n% Fichier fictif\n");
});
serveur.listen(0, "127.0.0.1");
await once(serveur, "listening");

process.env.SUPABASE_URL = `http://127.0.0.1:${serveur.address().port}`;
process.env.SUPABASE_PUBLISHABLE_KEY = randomBytes(32).toString("base64url");
process.env.SUPABASE_SECRET_KEY = randomBytes(32).toString("base64url");

try {
  const { clientExploitation, telechargerObjetPrive } = await import("../../src/lib/supabase-serveur.ts");
  const client = clientExploitation("stockage_des_supports");
  const lire = () => telechargerObjetPrive(client, "course-materials", "recette.pdf");
  const debut = performance.now();
  const perdu = await lire();
  const panneMs = Math.round(performance.now() - debut);
  assert.equal(perdu, null);
  assert.ok(panneMs < 12_000, "Le corps bloqué doit être interrompu");
  panne = false;
  const reprise = await lire();
  assert.ok(reprise);
  assert.equal(await reprise.text(), "%PDF-1.4\n% Fichier fictif\n");
  console.log(JSON.stringify({ panneMs, reprise: true, octets: reprise.size }));
} finally {
  serveur.closeAllConnections();
  serveur.close();
}
