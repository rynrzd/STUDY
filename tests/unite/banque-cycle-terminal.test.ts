import test from "node:test";
import assert from "node:assert/strict";
import { ENRICHISSEMENT_CYCLE_TERMINAL } from "../../src/lib/banque-enrichissement-cycle-terminal.ts";
import { RESSOURCES_BANQUE, affectationsDeLaBanque, banquesDesCoursSuivis, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE, parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { chapitreValidePourDevoir, trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";
import { contientRepereBanque } from "../../src/lib/banque-recherche.ts";

test("quatre chapitres approfondis, 24 activités et cohérence professeur / élève", () => {
  assert.equal(ENRICHISSEMENT_CYCLE_TERMINAL.length, 4);
  assert.equal(ENRICHISSEMENT_CYCLE_TERMINAL.flatMap((c) => c.parcours.exercices).length, 24);
  assert.ok(RESSOURCES_BANQUE.length >= 133);
  assert.ok(PARCOURS_BANQUE.flatMap((p) => p.exercices).length >= 414);
  const titres = ["démocratie représentative et contre-pouvoirs", "chômage structurel et conjoncturel", "graphes et parcours en largeur", "presente de subjuntivo"];
  for (const [index, {fiche, parcours}] of ENRICHISSEMENT_CYCLE_TERMINAL.entries()) {
    const classe = fiche.niveau === "terminale" ? "Terminale générale" : "Première générale";
    const cours = {id: fiche.id, matiere: fiche.matiere, classe};
    const [prof] = affectationsDeLaBanque([fiche.matiere], [{...cours, enseigne:true}], []);
    const [eleve] = banquesDesCoursSuivis([{...cours, enseigne:false}]);
    assert.ok(prof && eleve);
    assert.ok(ressourcesPour(prof).some((f) => f.id === fiche.id));
    assert.ok(ressourcesPour(eleve).some((f) => f.id === fiche.id));
    assert.equal(trouverChapitreDeBanque(cours, {titre:titres[index]!, chapitre:"", consigne:""}), fiche.id);
    assert.equal(chapitreValidePourDevoir(cours, fiche.id), true);
    assert.equal(chapitreValidePourDevoir({...cours, matiere:"Mathématiques"}, fiche.id), false);
    const enrichi = parcoursPourRessource(fiche.id);
    assert.ok(enrichi);
    assert.deepEqual({ ...enrichi, exercices: parcours.exercices }, parcours);
    assert.deepEqual(enrichi.exercices.slice(0, parcours.exercices.length), parcours.exercices);
    if (fiche.id === "nsi-t-graphes-parcours") assert.ok(enrichi.exercices.length >= 10);
    assert.equal(parcours.parties.length, 3);
    assert.equal(new Set(parcours.exercices.map((e) => e.enonce)).size, 6);
    for (const exercice of parcours.exercices) assert.ok(parcours.parties.some((p) => p.id === exercice.partieId));
  }
});

test("les sigles exacts ne sont pas des préfixes et le pluriel conserve la notion", () => {
  assert.equal(contientRepereBanque("panneaux photovoltaïques", "photovoltaïque"), true);
  assert.equal(contientRepereBanque("probabilités conditionnelles", "probabilité conditionnelle"), true);
  assert.equal(contientRepereBanque("HTTPS", "HTTP"), false);
  assert.equal(contientRepereBanque("SQL", "SQL"), true);
  assert.equal(contientRepereBanque("MySQL", "SQL"), false);
});
