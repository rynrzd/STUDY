import assert from "node:assert/strict";
import test from "node:test";
import { dateDeRemiseRapide, selectionInitialeDevoir } from "../../src/lib/parcours-devoir.ts";
import { echeanceDevoirVersIso } from "../../src/lib/echeances-devoirs.ts";

/**
 * Matrice de parcours de devoirs : les identifiants sont volontairement
 * distincts du libellé, de la matière et du niveau. L'interface n'autorise
 * qu'un cours réellement fourni par le serveur ; cette fonction n'attribue
 * jamais un droit et les contrôles RLS restent indispensables côté serveur.
 */
const MATIERES = [
  "Mathématiques", "Français", "Anglais", "Histoire-géographie", "Physique-chimie", "SVT",
  "STI2D", "Innovation technologique", "Ingénierie et développement durable", "ETLV",
  "NSI", "SES", "Philosophie", "Espagnol", "Allemand", "EPS", "Arts plastiques",
  "Éducation musicale", "Droit et économie", "Enseignement scientifique",
] as const;

const CLASSES = [
  "2nde 1", "2nde 9", "1ère générale A", "1ère générale B", "1STI2D1", "1STI2D2",
  "TSTI2D1", "TSTI2D2", "1STMG", "TSTMG", "1STL", "TSTL",
  "1ST2S", "TST2S", "Groupe optionnel A", "Groupe optionnel B",
] as const;

for (const matiere of MATIERES) {
  for (const classe of CLASSES) {
    const demande = `cours:${classe}:${matiere}`;
    const voisin = `cours:${classe}:autre-matiere`;
    const liste = [voisin, demande, `cours:${classe}:groupe-2`];

    test(`prof · ${matiere} · ${classe} : la destination de l'URL est dans ses cours`, () => {
      assert.deepEqual(selectionInitialeDevoir(liste, demande), { cours: demande, passerChoixClasse: true });
    });

    test(`prof · ${matiere} · ${classe} : une matière interdite n'est jamais préselectionnée`, () => {
      assert.deepEqual(selectionInitialeDevoir([demande, voisin], `cours:${classe}:Français-non-attribué`), {
        cours: demande, passerChoixClasse: false,
      });
    });

    test(`prof · ${matiere} · ${classe} : une URL sans cours impose le choix visible`, () => {
      assert.deepEqual(selectionInitialeDevoir(liste), { cours: voisin, passerChoixClasse: false });
    });

    test(`prof · ${matiere} · ${classe} : cours unique, aucun choix supplémentaire`, () => {
      assert.deepEqual(selectionInitialeDevoir([demande]), { cours: demande, passerChoixClasse: true });
    });
  }
}

test("sans enseignement, le formulaire ne déduit aucune classe", () => {
  assert.deepEqual(selectionInitialeDevoir([], "cours-inconnu"), { cours: "", passerChoixClasse: false });
});

// Teste un calendrier annuel comprenant la période de changement d'heure, les
// fins de mois et l'année bissextile précédente : les raccourcis sont calculés
// dans le fuseau du lycée, et non à partir du jour UTC arbitraire du serveur.
for (let jour = 0; jour < 366; jour++) {
  const date = new Date(Date.UTC(2026, 0, 1 + jour, 11));
  const attendu = new Date(Date.UTC(2026, 0, 2 + jour)).toISOString().slice(0, 10);
  test(`échéance rapide · jour ${jour + 1} : « demain » respecte Paris`, () => {
    assert.equal(dateDeRemiseRapide(1, date), attendu);
    const finDeJour = echeanceDevoirVersIso(attendu, "");
    assert.ok(finDeJour !== null, "Une date valide doit offrir une échéance");
    assert.equal(new Date(finDeJour!).getTime() > date.getTime(), true);
  });
}

test("une heure sans date ne crée pas une fausse échéance", () => {
  assert.equal(echeanceDevoirVersIso("", "13:45"), null);
});

test("l'heure inexistante du passage à l'été n'est pas silencieusement décalée", () => {
  assert.equal(echeanceDevoirVersIso("2026-03-29", "02:30"), null);
});
