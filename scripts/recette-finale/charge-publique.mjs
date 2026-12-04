import assert from "node:assert/strict";
import { performance } from "node:perf_hooks";

const origine = process.env.SITE_BASE;
assert.match(origine ?? "", /^http:\/\/127\.0\.0\.1:\d+$/u, "Ce test de charge est réservé à la boucle locale.");
const concurrence = 4;
const parClient = 12;

function quantile(valeurs, rang) {
  return valeurs[Math.ceil(rang * valeurs.length) - 1];
}

for (const chemin of ["/", "/connexion", "/inscription/professeur"]) {
  const cible = origine + chemin;
  const echauffement = await fetch(cible);
  assert.equal(echauffement.status, 200);
  await echauffement.arrayBuffer();
  const debut = performance.now();
  const clients = await Promise.all(Array.from({ length: concurrence }, async () => {
    const durees = [];
    for (let indice = 0; indice < parClient; indice += 1) {
      const depart = performance.now();
      const reponse = await fetch(cible, { signal: AbortSignal.timeout(10_000) });
      assert.equal(reponse.status, 200, chemin);
      await reponse.arrayBuffer();
      durees.push(performance.now() - depart);
    }
    return durees;
  }));
  const durees = clients.flat().sort((a, b) => a - b);
  console.log(JSON.stringify({
    chemin,
    requetes: durees.length,
    concurrence,
    p50Ms: Math.round(quantile(durees, 0.5)),
    p95Ms: Math.round(quantile(durees, 0.95)),
    requetesSeconde: Math.round(durees.length * 1000 / (performance.now() - debut)),
  }));
}
