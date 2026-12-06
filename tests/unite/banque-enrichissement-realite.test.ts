import assert from "node:assert/strict";
import test from "node:test";
import { ENRICHISSEMENT_SCIENCES } from "../../src/lib/banque-enrichissement-sciences.ts";
import { ENRICHISSEMENT_HUMANITES } from "../../src/lib/banque-enrichissement-humanites.ts";
import { ENRICHISSEMENT_TECHNOLOGIES } from "../../src/lib/banque-enrichissement-technologies.ts";
import { ENRICHISSEMENT_TRANSVERSAUX } from "../../src/lib/banque-enrichissement-transversaux.ts";
import { affectationsDeLaBanque, ressourcesPour, RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { trouverChapitreDeBanque, chapitreValidePourDevoir } from "../../src/lib/banque-devoir.ts";
import { idParcoursAssocie, parcoursPourRessource, PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

const enrichis = [
  ...ENRICHISSEMENT_SCIENCES,
  ...ENRICHISSEMENT_HUMANITES,
  ...ENRICHISSEMENT_TECHNOLOGIES,
  ...ENRICHISSEMENT_TRANSVERSAUX,
];

test("24 chapitres éditoriaux supplémentaires et 72 exercices indépendants réellement écrits", () => {
  assert.equal(enrichis.length, 24);
  assert.equal(enrichis.reduce((total, c) => total + c.parcours.exercices.length, 0), 72);
  assert.ok(RESSOURCES_BANQUE.length >= 129);
  assert.ok(PARCOURS_BANQUE.flatMap((p) => p.exercices).length >= 390);
  const sujets = new Set<string>();
  const enonces = new Set<string>();
  for (const { fiche, parcours } of enrichis) {
    const sujet = `${fiche.matiere} / ${fiche.titre.toLocaleLowerCase("fr")}`;
    assert.equal(sujets.has(sujet), false, `chapitre dupliqué : ${sujet}`);
    sujets.add(sujet);
    const disponible = parcoursPourRessource(fiche.id);
    assert.ok(disponible, `parcours non relié : ${fiche.id}`);
    assert.deepEqual({ ...disponible, exercices: parcours.exercices }, parcours, fiche.id);
    assert.deepEqual(disponible.exercices.slice(0, parcours.exercices.length), parcours.exercices, fiche.id);
    assert.equal(RESSOURCES_BANQUE.find((f) => f.id === fiche.id), fiche);
    assert.deepEqual(fiche.points, parcours.objectifs, `objectifs désynchronisés : ${fiche.id}`);
    const premierExercice = parcours.exercices[0];
    assert.ok(premierExercice, fiche.id);
    assert.equal(fiche.question, premierExercice.enonce);
    assert.equal(fiche.reponse, premierExercice.correction);
    assert.equal(parcours.parties.length, 2, fiche.id);
    assert.deepEqual(parcours.exercices.map((exo) => exo.niveau), ["Découvrir", "Appliquer", "Approfondir"], fiche.id);
    assert.ok(parcours.exercices.some((e) => e.type !== "qcm"), `${fiche.id} : uniquement du QCM`);
    for (const e of parcours.exercices) {
      const signature = e.enonce.toLocaleLowerCase("fr").replace(/\s+/gu, " ").trim();
      assert.equal(enonces.has(signature), false, `même question reproduite : ${e.id}`);
      enonces.add(signature);
      assert.ok(e.correction.length > e.indice.length, `correction trop sommaire : ${e.id}`);
      assert.ok(e.partieId && parcours.parties.some((p) => p.id === e.partieId), e.id);
    }
  }
});

const situations = [
  ["Physique-chimie", "Première STI2D", "loi des nœuds", "pc-tech-1-loi-noeuds"],
  ["Physique-chimie", "Première STI2D", "tension sinusoïdale", "pc-tech-1-tension-sinusoidale"],
  ["NSI", "Terminale générale", "requête SQL", "nsi-t-sql-relations"],
  ["SVT", "Première générale", "réplication et mitose", "svt-1-mitose-replication"],
  ["Mathématiques", "Première STI2D", "probabilités conditionnelles", "maths-1-probas-conditionnelles"],
  ["Enseignement scientifique", "Première générale", "structure cristalline", "ens-scient-1-cristaux"],
  ["Arts plastiques", "Première générale", "perspective et point de fuite", "arts-plastiques-1-perspective"],
  ["HLP", "Terminale générale", "mémoire et identité", "hlp-t-memoire-identite"],
  ["LLCER", "Première générale", "narrative voices and identity", "llcer-1-voices-identity"],
  ["Italien", "Première générale", "futuro semplice", "italien-1-futuro"],
  ["Chinois", "Première générale", "比较 比", "chinois-1-comparaison-bi"],
  ["Latin", "Première générale", "ablatif latin", "latin-1-ablatif"],
  ["Management", "Terminale STMG", "diagnostic SWOT", "management-t-diagnostic-swot"],
  ["Économie-gestion", "Première STMG", "taux de marge", "eco-gestion-1-marge"],
  ["Architecture et construction", "Terminale STI2D", "flexion d'une poutre", "ac-sti2d-efforts-structures"],
  ["Énergies et environnement", "Terminale STI2D", "panneaux photovoltaïques", "ee-sti2d-solaire-energie"],
  ["Systèmes d'information et numérique", "Terminale STI2D", "JSON HTTPS", "sin-sti2d-reseau-securise"],
  ["Innovation technologique et éco-conception", "Terminale STI2D", "analyse du cycle de vie", "itec-sti2d-cycle-vie"],
  ["ETLV", "Première STI2D", "compare measurements", "etlv-1-measurements-comparison"],
  ["Grec ancien", "Première générale", "le génitif", "grec-ancien-genitif"],
  ["Technologie", "Première STI2D", "algorithme seuil", "technologie-algorithme-seuil"],
  ["SES", "Première générale", "élasticité-prix", "ses-1-elasticite-prix"],
  ["SNT", "Seconde générale", "cookies de session", "snt-2-cookies-sessions"],
  ["Allemand", "Première générale", "weil dass", "allemand-1-weil-dass"],
] as const;

test("24 recherches de professeurs conduisent au bon nouveau chapitre, dans la bonne classe", () => {
  for (const [matiere, classe, titre, attendu] of situations) {
    const [affectation] = affectationsDeLaBanque([matiere], [{ id: `espace-${attendu}`, matiere, classe, enseigne: true }], []);
    assert.ok(affectation, `${matiere} / ${classe}`);
    const ids = ressourcesPour(affectation).map((r) => r.id);
    assert.ok(ids.includes(attendu), `inaccessible : ${matiere}, ${classe}, ${attendu}`);
    assert.equal(idParcoursAssocie(ids, titre, null), attendu, `${matiere} / ${titre}`);
    const cours = { id: `espace-${attendu}`, matiere, classe };
    assert.equal(trouverChapitreDeBanque(cours, { titre, chapitre: "", consigne: "" }), attendu, `création libre : ${matiere} / ${titre}`);
    assert.equal(chapitreValidePourDevoir(cours, attendu), true);
  }
});

test("aucun chapitre enrichi n'est proposé à un enseignant d'une autre matière", () => {
  for (const { fiche } of enrichis) {
    const autre = fiche.matiere === "Mathématiques" ? "Histoire-géographie" : "Mathématiques";
    const [affectation] = affectationsDeLaBanque([autre], [
      { id: `autre-${fiche.id}`, matiere: autre, classe: "Première STI2D", enseigne: true },
    ], []);
    assert.ok(affectation);
    assert.equal(ressourcesPour(affectation).some((r) => r.id === fiche.id), false, fiche.id);
  }
});

test("la recherche ne promet pas d'exercices pour une notion absente de la banque", () => {
  const maths = RESSOURCES_BANQUE.filter((fiche) => fiche.matiere === "Mathématiques").map((f) => f.id);
  assert.equal(idParcoursAssocie(maths, "la traduction d'un texte grec de l'Antiquité", null), null);
  assert.equal(idParcoursAssocie(maths, "critiquer un tableau impressionniste", null), null);
});
