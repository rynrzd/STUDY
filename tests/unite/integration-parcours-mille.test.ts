import assert from "node:assert/strict";
import test from "node:test";
import { banquesDesCoursSuivis, cleMatiereBanque, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { chapitresDuCoursPourDevoir, trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";
import { proposerExercicesDepuisCours } from "../../src/lib/revision/propositions-depuis-cours.ts";
import { lireExercice } from "../../src/lib/revision/validation-exercice.ts";

/**
 * Tests transversaux réels : croisement des matières, des niveaux/classes et
 * des formes de support. Ils exercent les fonctions de production (pas des
 * doubles de fonctions métier), sans prétendre remplacer une recette SQL/RLS.
 */
const MATIERES = [
  "Mathématiques", "Français", "Anglais", "Histoire-géographie", "Physique-chimie",
  "SVT", "STI2D", "Innovation technologique", "Ingénierie et développement durable",
  "ETLV", "NSI", "SES", "Philosophie", "Espagnol", "Allemand", "EPS",
  "Arts plastiques", "Éducation musicale", "Droit et économie", "Enseignement scientifique",
] as const;

const CLASSES = [
  "1STI2D2", "TSTI2D", "1ère générale", "Terminale générale", "2nde 3",
  "1STMG", "1STL", null,
] as const;

const SUPPORTS = [
  { nom: "aucun cours", titre: "Sans support", texte: "" },
  { nom: "consigne trop courte", titre: "Page du manuel", texte: "Voir le manuel." },
  { nom: "histoire descriptive", titre: "Rotterdam", texte: "Le port de Rotterdam concentre de nombreux terminaux portuaires et reste relié à de grands axes ferroviaires et fluviaux du continent européen." },
  { nom: "notion mathématique", titre: "Trigonométrie", texte: "La trigonométrie associe sinus, cosinus et tangente aux côtés et aux angles aigus d'un triangle rectangle." },
  { nom: "définitions structurées", titre: "Lexique", texte: "Énergie : capacité d'un système à effectuer un travail utile.\nPuissance : énergie transférée par unité de temps.\nRendement : rapport entre l'énergie utile et l'énergie reçue." },
  { nom: "méthode rédigée", titre: "Analyser une source", texte: "Pour analyser correctement un document, il faut identifier sa nature, son auteur et sa date de publication. Les informations sont ensuite confrontées à leur contexte historique." },
  { nom: "langue étrangère", titre: "Compréhension", texte: "The harbour connects large industrial areas with European railway networks and river transport routes. Students must identify the main causes and consequences in the text." },
  { nom: "balises et caractères spéciaux", titre: "Texte numérique", texte: "Le document présente la balise <script>, les opérateurs > et & ainsi que les caractères accentués. Ces exemples sont étudiés comme du texte et jamais comme des instructions à exécuter." },
] as const;

for (const [matiereIndex, matiere] of MATIERES.entries()) {
  for (const [classeIndex, classe] of CLASSES.entries()) {
    for (const [supportIndex, support] of SUPPORTS.entries()) {
      test(`Parcours croisé ${matiere} / ${classe ?? "groupe libre"} / ${support.nom}`, () => {
        const base = `matiere-${matiereIndex}-classe-${classeIndex}-support-${supportIndex}`;
        const coursSuivis = [
          { id: `${base}-A`, matiere, classe, enseigne: false },
          { id: `${base}-B`, matiere, classe, enseigne: false },
          { id: `${base}-C`, matiere: "Français", classe: "2nde témoin", enseigne: false },
        ];
        const affectations = banquesDesCoursSuivis(coursSuivis);
        assert.equal(affectations.length, 3, "Deux groupes homonymes ne doivent pas être fusionnés");
        assert.deepEqual(affectations.map((a) => a.coursId), coursSuivis.map((c) => c.id));
        assert.equal(new Set(affectations.map((a) => a.cle)).size, 3);

        const banque = affectations[0]!;
        for (const ressource of ressourcesPour(banque)) {
          assert.equal(cleMatiereBanque(ressource.matiere), cleMatiereBanque(matiere));
          if (banque.niveau !== "inconnu" && ressource.niveau !== "tous") {
            assert.equal(ressource.niveau, banque.niveau);
          }
          if (banque.voie !== "inconnue" && ressource.voie !== "toutes") {
            assert.equal(ressource.voie, banque.voie);
          }
          if (banque.serie && ressource.serie) assert.equal(ressource.serie, banque.serie);
        }

        const cours = { id: coursSuivis[0]!.id, matiere, classe };
        const idsPermis = new Set(chapitresDuCoursPourDevoir(cours).map((r) => r.id));
        const trouve = trouverChapitreDeBanque(cours, {
          titre: support.titre, consigne: support.texte, chapitre: support.titre,
        });
        assert.ok(trouve === null || idsPermis.has(trouve), "Un chapitre hors matière/classe est interdit");

        const source = [{ titre: `${matiere} · ${support.titre}`, origine: `Cours ${cours.id}`, texte: support.texte }];
        const lot = proposerExercicesDepuisCours(source, { matiere, limite: 6 });
        assert.deepEqual(lot, proposerExercicesDepuisCours(source, { matiere, limite: 6 }), "Génération déterministe");
        if (support.texte.length < 20) {
          assert.equal(lot.capacite, 0, "Aucun exercice inventé sans texte exploitable");
          assert.equal(lot.propositions.length, 0);
        } else {
          assert.ok(lot.capacite > 0);
          for (const exercice of lot.propositions) {
            assert.ok(exercice.source.includes(matiere));
            assert.ok(exercice.source.includes(cours.id));
            if (exercice.kind === "texte") assert.equal(exercice.bonne, "", "Pas de correction automatique fictive");
            const formulaire = new FormData();
            formulaire.set("kind", exercice.kind);
            formulaire.set("enonce", exercice.enonce);
            formulaire.set("bonne", exercice.bonne);
            formulaire.set("tolerance", exercice.tolerance);
            formulaire.set("explication", exercice.explication);
            formulaire.set("indice", exercice.indice);
            for (const choix of exercice.choix) formulaire.append("choix", choix);
            assert.equal(lireExercice(formulaire).valide, true, "Chaque proposition est enregistrable par le formulaire existant");
          }
        }
      });
    }
  }
}
