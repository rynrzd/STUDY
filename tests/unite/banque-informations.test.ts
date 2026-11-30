import assert from "node:assert/strict";
import test from "node:test";
import {
  affectationsDeLaBanque, cleMatiereBanque, contexteDeClasse, ressourcesPour,
} from "../../src/lib/banque-informations.ts";

test("inscription : histoire-géographie + première STI2D ouvre l'histoire technologique, jamais le français", () => {
  const [banque] = affectationsDeLaBanque(
    ["Histoire-géographie"], [], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }],
  );
  assert.ok(banque);
  assert.equal(banque.matiere, "Histoire-géographie");
  assert.equal(banque.serie, "STI2D");
  assert.equal(banque.voie, "technologique");
  assert.equal(banque.niveau, "premiere");
  const ressources = ressourcesPour(banque);
  assert.ok(ressources.length >= 3);
  assert.ok(ressources.every((r) => r.matiere === "Histoire-géographie"));
  assert.ok(ressources.every((r) => r.voie === "technologique"));
  assert.ok(ressources.every((r) => r.niveau === "premiere"));
  assert.equal(ressources.some((r) => r.titre.includes("Révolution")), true);
});

test("classes de première et terminale STI2D sont deux banques distinctes", () => {
  const banques = affectationsDeLaBanque(["Histoire-géographie"], [], [
    { classe: "1STI2D2", matiere: "Histoire-géographie" },
    { classe: "TSTI2D2", matiere: "Histoire-géographie" },
  ]);
  assert.equal(banques.length, 2);
  assert.equal(banques[0]?.niveau, "premiere");
  assert.equal(banques[1]?.niveau, "terminale");
  assert.ok(ressourcesPour(banques[0]!).some((r) => r.id.includes("revolution")));
  assert.ok(ressourcesPour(banques[1]!).some((r) => r.id.includes("guerre")));
  assert.equal(ressourcesPour(banques[1]!).some((r) => r.id.includes("revolution")), false);
});

test("une classe STI2D2 non datée n'est pas prise pour une classe de seconde", () => {
  assert.deepEqual(contexteDeClasse("STI2D2"), { niveau: "inconnu", voie: "technologique", serie: "STI2D" });
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "STI2D2", matiere: "Histoire-géographie" }]);
  assert.ok(banque);
  const ressources = ressourcesPour(banque);
  assert.ok(ressources.some((r) => r.niveau === "premiere"));
  assert.ok(ressources.some((r) => r.niveau === "terminale"));
  assert.ok(ressources.every((r) => r.voie === "technologique"));
});

test("un prof multimatères n'obtient que ses banques déclarées, jamais une matière forgée", () => {
  const banques = affectationsDeLaBanque(["Mathématiques", "Anglais"], [
    { id: "cours-1", matiere: "Français", classe: "Première STI2D", enseigne: true },
    { id: "cours-2", matiere: "Mathématiques", classe: "Première STI2D", enseigne: true },
    { id: "cours-3", matiere: "Anglais", classe: "Première STI2D", enseigne: true },
  ], [{ classe: "Première STI2D", matiere: "Français" }]);
  assert.deepEqual(banques.map((b) => b.matiere), ["Mathématiques", "Anglais"]);
  assert.equal(banques[0]?.coursId, "cours-2");
  assert.ok(banques.every((b) => ressourcesPour(b).every((r) => cleMatiereBanque(r.matiere) === cleMatiereBanque(b.matiere))));
});

test("les cours authentifiés priment sur les souhaits, sans révéler un cours non enseigné", () => {
  const banques = affectationsDeLaBanque(["Histoire-géographie"], [
    { id: "cours-vrai", matiere: "Histoire-géographie", classe: "Première STI2D", enseigne: true },
    { id: "cours-autrui", matiere: "Histoire-géographie", classe: "Terminale STI2D", enseigne: false },
  ], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }]);
  assert.equal(banques.length, 1);
  assert.equal(banques[0]?.origine, "cours");
  assert.equal(banques[0]?.coursId, "cours-vrai");
});

test("sans classe renseignée, aucune voie n'est inventée", () => {
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], []);
  assert.ok(banque);
  assert.equal(banque.voie, "inconnue");
  assert.deepEqual(ressourcesPour(banque), []);
});

test("la recherche reste confinée à la discipline et au programme sélectionnés", () => {
  const [banque] = affectationsDeLaBanque(["Histoire-géographie"], [], [{ classe: "Première STI2D", matiere: "Histoire-géographie" }]);
  assert.ok(banque);
  assert.deepEqual(ressourcesPour(banque, "ROTTERDAM").map((r) => r.id), ["geo-tech-1-production"]);
  assert.deepEqual(ressourcesPour(banque, "PWM"), []);
});

test("l'anglais en STI2D reçoit des méthodes d'anglais et d'ETLV, jamais de français", () => {
  const [banque] = affectationsDeLaBanque(["Anglais"], [], [{ classe: "Terminale STI2D", matiere: "Anglais" }]);
  assert.ok(banque);
  const ressources = ressourcesPour(banque);
  assert.ok(ressources.some((r) => r.id === "anglais-tech-systeme"));
  assert.ok(ressources.every((r) => r.matiere === "Anglais"));
});

test("le français en première générale ou technologique garde seulement les méthodes de français", () => {
  for (const classe of ["Première générale", "Première STI2D"]) {
    const [banque] = affectationsDeLaBanque(["Français"], [], [{ classe, matiere: "Français" }]);
    assert.ok(banque);
    assert.deepEqual(ressourcesPour(banque).map((r) => r.id), ["francais-1-argumenter", "francais-1-commentaire"]);
  }
});
