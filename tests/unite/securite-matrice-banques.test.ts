import assert from "node:assert/strict";
import test from "node:test";
import {
  affectationsDeLaBanque,
  banquesDesCoursSuivis,
  cleMatiereBanque,
  ressourcesPour,
} from "../../src/lib/banque-informations.ts";

/**
 * Matrice front-end de cloisonnement. Il ne s'agit PAS de tests RLS :
 * `mes_cours()` doit déjà avoir filtré les affectations en base. Ces cas
 * vérifient qu'aucune donnée de cette liste vérifiée n'est étendue par
 * la projection en banques, par des doublons ou par la déclaration professeur.
 */
const MATIERES = [
  "Mathématiques", "Français", "Anglais", "Histoire-géographie", "Physique-chimie",
  "SVT", "STI2D", "ETLV", "NSI", "SES", "Philosophie", "Espagnol",
  "Allemand", "EPS", "Arts plastiques", "Éducation musicale", "Droit et économie",
  "Enseignement scientifique", "Informatique", "Géopolitique", "LLCER",
  "Latin", "Grec", "Management", "Sciences de l'ingénieur",
] as const;

const CLASSES = [
  "1STI2D2", "TSTI2D2", "2nde 1", "1ère générale A", "Terminale générale B",
  "STI2D2", "Première STMG 1", "Terminale STL 2", "2de A", "TST2S",
  "1STL", "TSTMG", "1STD2A", "TSTD2A", "Terminale STHR 1",
  "Première STAV", "2nde professionnelle", "1STI2D3", "TSTI2D3", "Groupe interclasses A",
] as const;

for (const [indice, matiere] of MATIERES.entries()) {
  const etrangere = MATIERES[(indice + 1) % MATIERES.length]!;
  for (const [numero, classe] of CLASSES.entries()) {
    const contexte = `${matiere} · ${classe}`;
    const idSuivi = `eleve-${indice}-${numero}`;
    const idEnseigne = `prof-${indice}-${numero}`;

    test(`BANQ-ELEVE ${contexte} — matières enseignées ailleurs non ajoutées`, () => {
      const cours = [
        { id: idSuivi, matiere, classe, enseigne: false },
        { id: idEnseigne, matiere: etrangere, classe, enseigne: true },
      ];
      const banques = banquesDesCoursSuivis(cours);
      assert.equal(banques.length, 1);
      assert.equal(banques[0]?.coursId, idSuivi);
      assert.equal(cleMatiereBanque(banques[0]!.matiere), cleMatiereBanque(matiere));
      assert.equal(banques.some((b) => b.coursId === idEnseigne), false);
      assert.ok(ressourcesPour(banques[0]!).every((r) => cleMatiereBanque(r.matiere) === cleMatiereBanque(matiere)));
      assert.deepEqual(banquesDesCoursSuivis([]), [], "Sans affectation vérifiée : aucune banque élève");
    });

    test(`BANQ-PROF ${contexte} — ancienne affectation interdite après déclaration`, () => {
      const banques = affectationsDeLaBanque([matiere], [
        { id: idSuivi, matiere, classe, enseigne: true },
        { id: idEnseigne, matiere: etrangere, classe, enseigne: true },
      ], [{ matiere: etrangere, classe }]);
      assert.equal(banques.length, 1);
      assert.equal(banques[0]?.coursId, idSuivi);
      assert.equal(cleMatiereBanque(banques[0]!.matiere), cleMatiereBanque(matiere));
      assert.ok(ressourcesPour(banques[0]!).every((r) => cleMatiereBanque(r.matiere) === cleMatiereBanque(matiere)));
    });

    test(`BANQ-GROUPES ${contexte} — deux cours homonymes ne fusionnent jamais`, () => {
      const cours = [
        { id: `${idSuivi}-a`, matiere, classe, enseigne: false },
        { id: `${idSuivi}-b`, matiere, classe, enseigne: false },
        { id: `${idSuivi}-c`, matiere, classe: null, enseigne: false },
      ];
      const banques = banquesDesCoursSuivis(cours);
      assert.equal(banques.length, 3);
      assert.deepEqual(banques.map((b) => b.coursId), cours.map((c) => c.id));
      assert.equal(new Set(banques.map((b) => b.cle)).size, 3);
      assert.ok(banques.every((b) => cleMatiereBanque(b.matiere) === cleMatiereBanque(matiere)));
    });
  }
}
