import test from "node:test";
import assert from "node:assert/strict";
import { GET } from "../../src/app/api/revision/route.ts";

const lire = (params: Record<string, string>) => GET(new Request("http://localhost/api/revision?" + new URLSearchParams(params)));
test("Recherche publique et exercices sans corrigé anticipé", async () => {
  for (const [q, id] of Object.entries({
    "MCC": "atelier-mcc", "moteur à courant continu": "atelier-mcc",
    "QCM de proba": "maths-1-probas-conditionnelles", "Rotterdam": "geo-tech-1-rotterdam",
    "PWM": "sti2d-pwm", "énergie interne": "pc-tech-1-energie-interne",
  })) {
    const fiche = await lire({ q }).json();
    assert.equal(fiche.id, id, q);
    assert.ok(fiche.exercices.length);
    assert.doesNotMatch(JSON.stringify(fiche), /"bonneReponse"|"correction"/);
    if (q.startsWith("QCM")) for (const e of fiche.exercices) assert.ok(e.choix.length);
    const solution = await lire({ activite: fiche.exercices[0].id }).json();
    assert.ok(solution.correction);
  }
  assert.equal(lire({ q: "x".repeat(121) }).status, 400);
  assert.equal(lire({ activite: "inconnue" }).status, 404);
  assert.equal(await lire({ q: "questionintrouvablexyz" }).json(), null);
});
