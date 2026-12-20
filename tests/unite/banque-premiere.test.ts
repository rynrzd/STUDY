import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../../src/app/api/revision/route.ts";
import { PREMIERE } from "../../src/lib/banque-premiere.ts";
import type { ExerciceBanque } from "../../src/lib/banque-parcours.ts";

const requetes = [
  ["tableau croisé", "maths-1-tableaux"],
  ["exercice sur les inéquations", "maths-1-inequations"],
  ["transistor LED", "sti2d-1-transistor"],
  ["chaîne d’information première STI2D", "sti2d-1-chaine-information"],
  ["sujet B", "fr-tech-1-contraction-essai"],
] as const;

for (const [q, id] of requetes) {
  test("Banque publique de Première — " + q, async () => {
    const chapitre = PREMIERE.find(c => c.fiche.id === id);
    assert.ok(chapitre);
    const lire = (params: Record<string, string>) =>
      GET(new Request("http://localhost/api/revision?" + new URLSearchParams(params))).json();
    const resultat = await lire({ q });
    assert.equal(resultat.id, id);
    assert.equal(resultat.exercices.length, 10);
    assert.equal(new Set(resultat.exercices.map((e: { id: string }) => e.id)).size, 10);
    const questions = chapitre.parcours.exercices.filter(e => e.type === "qcm");
    assert.equal(questions.length, 4);
    assert.equal(new Set(questions.map(e => e.bonneReponse)).size, 3);
    for (const e of resultat.exercices) {
      assert.ok(!("correction" in e || "bonneReponse" in e));
      const original: ExerciceBanque | undefined = chapitre.parcours.exercices.find(x => id + "/" + x.id === e.id);
      assert.ok(original);
      const corrige = await lire({ activite: e.id });
      assert.equal(corrige.correction, original.correction);
      assert.equal(corrige.bonneReponse, original.bonneReponse);
    }
  });
}
