import assert from "node:assert/strict";
import test from "node:test";
import { choisirVueBanque, lienVueBanque } from "../../src/lib/banque-rubriques.ts";
import { choisirBanqueAutorisee, lienBanque, lienFicheBanque } from "../../src/lib/banque-navigation.ts";

const banque = { cle: "mathematiques|1sti2d2", coursId: "cours-maths" };

test("la banque propose d'abord les cours du professeur, sinon les devoirs, sinon les révisions", () => {
  assert.equal(choisirVueBanque(undefined, { lecons: 3, devoirs: 2, ressources: 12 }), "cours");
  assert.equal(choisirVueBanque(undefined, { lecons: 0, devoirs: 2, ressources: 12 }), "devoirs");
  assert.equal(choisirVueBanque(undefined, { lecons: 0, devoirs: 0, ressources: 12 }), "revisions");
  assert.equal(choisirVueBanque(undefined, { lecons: 0, devoirs: 0, ressources: 0 }), "revisions");
});

test("une recherche choisit l'onglet qui possède une réponse, et une vue demandée reste prioritaire", () => {
  assert.equal(choisirVueBanque(undefined, { lecons: 0, devoirs: 1, ressources: 2 }, "trigonométrie"), "devoirs");
  assert.equal(choisirVueBanque(undefined, { lecons: 0, devoirs: 0, ressources: 2 }, "trigonométrie"), "revisions");
  assert.equal(choisirVueBanque("cours", { lecons: 0, devoirs: 0, ressources: 2 }, "trigonométrie"), "cours");
  assert.equal(choisirVueBanque(["cours", "revisions"], { lecons: 1, devoirs: 1, ressources: 1 }), "cours");
  assert.equal(choisirVueBanque("<script>", { lecons: 0, devoirs: 0, ressources: 1 }), "revisions");
});

test("changer de vue conserve l'ID exact du cours, pas la matière libre ni un autre groupe", () => {
  const liens = ["cours", "devoirs", "revisions"] as const;
  for (const vue of liens) {
    const url = new URL(lienVueBanque(banque, vue, "loi d'Ohm"), "https://avecstudy.fr");
    assert.equal(url.pathname, "/app/banque");
    assert.equal(url.searchParams.get("cours"), "cours-maths");
    assert.equal(url.searchParams.get("selection"), null);
    assert.equal(url.searchParams.get("vue"), vue);
    assert.equal(url.searchParams.get("q"), "loi d'Ohm");
  }
  assert.equal(lienBanque(banque), "/app/banque?cours=cours-maths");
  assert.equal(choisirBanqueAutorisee([banque], { cours: "cours-autre" }), null);
});

test("la recherche reste bornée et un vieux lien sans cours utilise la sélection autorisée", () => {
  const lien = new URL(lienVueBanque({ cle: "francais|1sti2d2", coursId: null }, "revisions", "x".repeat(500)), "https://avecstudy.fr");
  assert.equal(lien.searchParams.get("q")?.length, 100);
  assert.equal(lien.searchParams.get("selection"), "francais|1sti2d2");
  assert.equal(lien.searchParams.get("cours"), null);
});

test("l'aller-retour fiche → révisions conserve le bon cours et la recherche sans donner accès à un autre", () => {
  const fiche = new URL(lienFicheBanque(banque, "maths-second-degre", true, "second degré"), "https://avecstudy.fr");
  assert.equal(fiche.searchParams.get("cours"), "cours-maths");
  assert.equal(fiche.searchParams.get("onglet"), "exercices");
  assert.equal(fiche.searchParams.get("q"), "second degré");
  const retour = new URL(lienVueBanque(banque, "revisions", fiche.searchParams.get("q") ?? ""), "https://avecstudy.fr");
  assert.equal(retour.searchParams.get("cours"), "cours-maths");
  assert.equal(retour.searchParams.get("vue"), "revisions");
  assert.equal(retour.searchParams.get("q"), "second degré");
  assert.equal(choisirBanqueAutorisee([banque], { cours: "cours-anglais" }), null);
});
