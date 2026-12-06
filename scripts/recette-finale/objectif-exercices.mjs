import { mkdir, writeFile } from "node:fs/promises";
import { RESSOURCES_BANQUE } from "../../src/lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../src/lib/banque-parcours.ts";

// Diagnostic explicite, sans créer ni prétendre relire des exercices manquants.
const chapitres = RESSOURCES_BANQUE.map((fiche) => {
  const parcours = PARCOURS_BANQUE.find((p) => p.ressourceId === fiche.id);
  const exercices = parcours?.exercices ?? [];
  const difficultes = Object.fromEntries(["Découvrir", "Appliquer", "Approfondir"].map((niveau) => [niveau, exercices.filter((e) => e.niveau === niveau).length]));
  return {
    id: fiche.id, matiere: fiche.matiere, niveau: fiche.niveau, voie: fiche.voie, serie: fiche.serie ?? null,
    exercices: exercices.length, manquePourDix: Math.max(0, 10 - exercices.length), difficultes,
    enoncesUniques: new Set(exercices.map((e) => e.enonce.normalize("NFC").toLocaleLowerCase("fr").replace(/\s+/gu, " ").trim())).size,
    partiesOrphelines: exercices.filter((e) => !parcours?.parties.some((p) => p.id === e.partieId)).map((e) => e.id),
  };
});
const matieres = [...new Set(chapitres.map((c) => c.matiere))].map((matiere) => {
  const selection = chapitres.filter((c) => c.matiere === matiere);
  return { matiere, chapitres: selection.length, exercices: selection.reduce((n, c) => n + c.exercices, 0), chapitresAvecDix: selection.filter((c) => c.exercices >= 10).length, manquePourDixPartout: selection.reduce((n, c) => n + c.manquePourDix, 0) };
});
const rapport = {
  date: new Date().toISOString(),
  note: "Les comptes et l'unicité textuelle ne certifient ni la différence pédagogique ni l'exhaustivité des programmes. Relecture disciplinaire requise.",
  chapitres: chapitres.length, exercices: chapitres.reduce((n, c) => n + c.exercices, 0),
  chapitresAvecDix: chapitres.filter((c) => c.exercices >= 10).length,
  chapitresSousDix: chapitres.filter((c) => c.exercices < 10).length,
  manquePourDixPartout: chapitres.reduce((n, c) => n + c.manquePourDix, 0),
  chapitresSansTroisDifficultes: chapitres.filter((c) => Object.values(c.difficultes).some((n) => n === 0)).map((c) => c.id),
  matieres, detail: chapitres,
};
const dossier = new URL("../../docs/recette-finale/preuves/", import.meta.url);
await mkdir(dossier, { recursive: true });
await writeFile(new URL("objectif-exercices.json", dossier), JSON.stringify(rapport, null, 2) + "\n");
const lignes = ["# Objectif de dix exercices par chapitre", "", `Inventaire exécuté le ${rapport.date}.`, "", rapport.note, "", "| Matière | Chapitres | Exercices | Chapitres ≥ 10 | Activités manquantes |", "|---|---:|---:|---:|---:|", ...matieres.map((m) => `| ${m.matiere} | ${m.chapitres} | ${m.exercices} | ${m.chapitresAvecDix} | ${m.manquePourDixPartout} |`), "", `Total : ${rapport.exercices} exercices ; ${rapport.chapitresAvecDix}/${rapport.chapitres} chapitres atteignent dix activités ; ${rapport.manquePourDixPartout} activités manquent encore au seuil quantitatif.`, ""];
await writeFile(new URL("objectif-exercices.md", dossier), lignes.join("\n"));
console.log(JSON.stringify({ chapitres: rapport.chapitres, exercices: rapport.exercices, chapitresAvecDix: rapport.chapitresAvecDix, chapitresSousDix: rapport.chapitresSousDix, manquePourDixPartout: rapport.manquePourDixPartout, chapitresSansTroisDifficultes: rapport.chapitresSansTroisDifficultes.length }));
