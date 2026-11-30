import assert from "node:assert/strict";
import test from "node:test";
import { isoVersParis, parisVersIso } from "../../src/lib/evaluations/dates.ts";
import { nomNormalise } from "../../src/lib/projet-professeur.ts";

/**
 * Même convertisseur que la création de leçon : la date est saisie selon
 * l'horaire de Paris, y compris si Next.js s'exécute dans le fuseau UTC.
 * Tous les jours de 2026 et d'une année bissextile sont exercés à deux heures.
 */
for (const [annee, nombreJours] of [[2026, 365], [2028, 366]] as const) {
  for (let jour = 0; jour < nombreJours; jour++) {
    const date = new Date(Date.UTC(annee, 0, jour + 1)).toISOString().slice(0, 10);
    for (const heure of ["08:00", "18:00"] as const) {
      test(`leçon programmée · ${date} ${heure} Paris — réversible`, () => {
        const locale = `${date}T${heure}`;
        const instant = parisVersIso(locale);
        assert.ok(instant !== null);
        assert.equal(isoVersParis(instant), locale);
      });
    }
  }
}

for (const date of ["2026-02-29", "2026-02-30", "2028-02-30", "2026-13-01", "2026-00-01", "2026-03-32"] as const) {
  test(`leçon programmée · ${date} refusée au lieu d'être normalisée`, () => {
    const locale = `${date}T08:00`;
    const instant = parisVersIso(locale);
    assert.ok(instant === null || isoVersParis(instant) !== locale);
  });
}

const CHAPITRES = [
  "Trigonométrie", "Rotterdam et la mondialisation", "Pythagore", "Électricité",
  "La Révolution française", "Géographie des espaces productifs", "Fonctions affines",
  "Algorithmes", "L’argumentation", "Le théâtre", "Les réactions chimiques",
  "La photosynthèse", "La citoyenneté", "Méthode de dissertation", "La poésie",
  "Énergies renouvelables", "Rendement énergétique", "Droits et devoirs", "Grammaire anglaise",
  "La dynamique du mouvement", "Analyse de document", "Les territoires ultramarins",
] as const;

for (const titre of CHAPITRES) {
  const formes = [titre, `  ${titre}  `, titre.toUpperCase(), titre.toLowerCase(), titre.normalize("NFD").replace(/[\u0300-\u036f]/gu, "")];
  for (const [numero, variante] of formes.entries()) {
    test(`chapitre ${titre} variante ${numero} — les accents/casses/espaces ne le dupliquent pas`, () => {
      assert.equal(nomNormalise(variante), nomNormalise(titre));
    });
  }
}
