// Recette intégrée sur PostgreSQL embarqué : vrais contrôles SQL/RLS, mais
// personnes fictives et aucune écriture sur la base Supabase hébergée.
// Limite : ces profils ne sont pas des connexions email/mot de passe Supabase Auth.
import test from "node:test";
import assert from "node:assert/strict";
import { ACTEURS, OBJETS, baseDeTest, lirePour } from "./harness.mjs";
import { affectationsDeLaBanque, ressourcesPour } from "../../src/lib/banque-informations.ts";
import { parcoursPourRessource } from "../../src/lib/banque-parcours.ts";
import { trouverChapitreDeBanque } from "../../src/lib/banque-devoir.ts";

test("REC-BANQUE-01 : prof et élèves fictifs, cours réel, exercices reliés, classes cloisonnées", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());

  // Les profils utilisés existent dans la base isolée et ont leurs propres
  // rôles, établissements et classes ; ils ne sont pas des mocks d'interface.
  const prof = (await db.query("select first_name from study.profiles where id = $1", [ACTEURS.profMartin])).rows[0];
  const eleve = (await db.query("select first_name from study.profiles where id = $1", [ACTEURS.eleveA1Lina])).rows[0];
  assert.equal(prof.first_name, "Helene");
  assert.equal(eleve.first_name, "Lina");

  // Nommage libre de classe d'un lycée, comme « Première STI2D2 ».
  await db.query("update study.classes set label = 'Première STI2D2' where id = $1", [OBJETS.classeA1]);
  const matiere = "Mathématiques";
  const classe = "Première STI2D2";
  const titre = "Probabilités conditionnelles : arbre pondéré et intersection";
  const [lecon] = await lirePour(db, ACTEURS.profMartin,
    "insert into study.lessons (organization_id, teaching_space_id, title, created_by) values ($1, $2, $3, $4) returning id",
    [ACTEURS.lyceeA, OBJETS.espaceMathsA1, titre, ACTEURS.profMartin]);

  assert.equal((await lirePour(db, ACTEURS.eleveA1Lina,
    "select id from study.lessons where id = $1", [lecon.id])).length, 0,
  "l'élève ne doit pas voir un brouillon du professeur");

  const [bloc] = await lirePour(db, ACTEURS.profMartin,
    "insert into study.lesson_blocks (organization_id, lesson_id, kind, position, contenu, created_by) values ($1, $2, 'texte', 1, $3, $4) returning id",
    [ACTEURS.lyceeA, lecon.id, JSON.stringify({ texte: "On calcule une probabilité conditionnelle à partir du groupe de référence." }), ACTEURS.profMartin]);
  const [version] = await lirePour(db, ACTEURS.profMartin,
    "insert into study.content_versions (organization_id, body, version_number, sealed_at, created_by) values ($1, $2, 1, now(), $3) returning id",
    [ACTEURS.lyceeA, JSON.stringify({ blocs: [{ id: bloc.id, kind: "texte", position: 1, contenu: { texte: "On calcule une probabilité conditionnelle à partir du groupe de référence." }, file_id: null, assignment_id: null }] }), ACTEURS.profMartin]);
  await lirePour(db, ACTEURS.profMartin,
    "update study.lessons set state = 'publiee', published_at = now(), content_version_id = $2 where id = $1",
    [lecon.id, version.id]);

  const vuesLina = await lirePour(db, ACTEURS.eleveA1Lina,
    "select title from study.lessons where id = $1", [lecon.id]);
  assert.equal(vuesLina[0].title, titre);
  assert.equal((await lirePour(db, ACTEURS.eleveA2Samir,
    "select id from study.lessons where id = $1", [lecon.id])).length, 0);
  assert.equal((await lirePour(db, ACTEURS.eleveB,
    "select id from study.lessons where id = $1", [lecon.id])).length, 0);

  // Les exercices viennent du même chapitre que la séance publiée.
  const cours = { id: OBJETS.espaceMathsA1, matiere, classe };
  const chapitre = trouverChapitreDeBanque(cours, {
    titre, chapitre: "", consigne: "S'entraîner après la leçon du professeur",
  });
  assert.equal(chapitre, "maths-1-probas-conditionnelles");
  const [affectation] = affectationsDeLaBanque([matiere], [
    { ...cours, enseigne: true },
  ], []);
  assert.ok(affectation);
  assert.ok(ressourcesPour(affectation).some((f) => f.id === chapitre));
  const compagnon = parcoursPourRessource(chapitre);
  assert.ok(compagnon);
  assert.deepEqual([...new Set(compagnon.exercices.map((e) => e.niveau))], ["Découvrir", "Appliquer", "Approfondir"]);
  assert.ok(compagnon.exercices.length >= 10, "le chapitre enrichi conserve au moins dix exercices");
  assert.ok(compagnon.exercices.every((e) => compagnon.parties.some((p) => p.id === e.partieId)));
});
