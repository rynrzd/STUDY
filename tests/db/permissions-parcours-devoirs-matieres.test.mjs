import assert from "node:assert/strict";
import test from "node:test";
import {
  ACTEURS, OBJETS, baseDeTest, doitEchouer, enTantQue, lirePour,
} from "./harness.mjs";

/**
 * Les étudiants ne voient pas un devoir parce que l'URL est connue, ni parce
 * qu'ils appartiennent au même lycée. Le destinataire réel et l'affectation
 * du professeur sont vérifiés par PostgreSQL / RLS.
 */
test("PARCOURS-RLS — deux matières dans une classe, même matière dans deux classes : accès exact", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());

  const [{ organization_id: organisation, academic_year_id: annee }] = (await db.query(
    "select organization_id,academic_year_id from study.teaching_spaces where id=$1",
    [OBJETS.espaceMathsA1],
  )).rows;
  const [{ id: histoire }] = (await db.query(
    "select study.etab_creer_matiere($1,'Histoire-géographie') id",
    [ACTEURS.adminA],
  )).rows;
  const [{ id: coursHistoire }] = (await db.query(
    `insert into study.teaching_spaces(organization_id,academic_year_id,subject_id,class_id)
     values($1,$2,$3,$4) returning id`,
    [organisation, annee, histoire, OBJETS.classeA1],
  )).rows;
  await db.query(
    `insert into study.teacher_assignments(organization_id,teaching_space_id,profile_id,created_by)
     values($1,$2,$3,$3)`, [organisation, coursHistoire, ACTEURS.profAutre],
  );

  const creer = async (cours, professeur, titre, destinataires) => {
    const [{ id }] = (await enTantQue(db, professeur, () => db.query(
      `insert into study.assignments(organization_id,teaching_space_id,title,created_by)
       values($1,$2,$3,$4) returning id`,
      [organisation, cours, titre, professeur],
    ))).rows;
    await enTantQue(db, professeur, () => db.query("select study.devoir_publier_revision($1)", [id]));
    // L'effectif réel, et non le tableau passé ici, est la source de vérité.
    const visibles = (await db.query(
      "select profile_id from study.assignment_recipients where assignment_id=$1 and status='concerne'",
      [id],
    )).rows.map((r) => r.profile_id);
    for (const attendu of destinataires) assert.ok(visibles.includes(attendu), `${titre} : destinataire ${attendu} oublié`);
    return id;
  };

  const histoireA1 = await creer(coursHistoire, ACTEURS.profAutre, "Rotterdam et la mondialisation", [ACTEURS.eleveA1Lina]);
  const mathsA1 = await creer(OBJETS.espaceMathsA1, ACTEURS.profMartin, "Trigonométrie 1", [ACTEURS.eleveA1Lina]);
  const mathsA2 = await creer(OBJETS.espaceMathsA2, ACTEURS.profMartin, "Trigonométrie 2", [ACTEURS.eleveA2Samir]);

  const lire = async (qui) => (await lirePour(db, qui,
    "select id,teaching_space_id from study.assignments where id=any($1::uuid[]) order by id",
    [[histoireA1, mathsA1, mathsA2]],
  )).map((r) => r.id).sort();

  assert.deepEqual(await lire(ACTEURS.eleveA1Lina), [histoireA1, mathsA1].sort(), "Lina : histoire et maths de sa classe, jamais maths de A2");
  assert.deepEqual(await lire(ACTEURS.eleveA2Samir), [mathsA2], "Samir : sa seconde, pas la première classe");
  assert.deepEqual(await lire(ACTEURS.eleveB), [], "Un autre lycée ne voit aucun devoir");
  assert.deepEqual(await lire(ACTEURS.profMartin), [mathsA1, mathsA2].sort(), "Le prof de maths ne lit pas le devoir de son collègue");
  assert.deepEqual(await lire(ACTEURS.profAutre), [histoireA1], "Le prof d'histoire ne lit pas le devoir de maths");

  assert.equal((await lirePour(db, ACTEURS.eleveA1Lina,
    "select id from study.mes_cours() where id=$1", [coursHistoire])).length, 1);
  assert.equal((await lirePour(db, ACTEURS.eleveA2Samir,
    "select id from study.mes_cours() where id=$1", [coursHistoire])).length, 0);

  // Le brouillon du second professeur ne sort jamais vers les élèves,
  // même s'ils suivent déjà son cours et connaissent l'UUID exact.
  const [{ id: brouillonHistoire }] = (await enTantQue(db, ACTEURS.profAutre, () => db.query(
    `insert into study.assignments(organization_id,teaching_space_id,title,created_by)
     values($1,$2,'Contrôle histoire encore privé',$3) returning id`,
    [organisation, coursHistoire, ACTEURS.profAutre],
  ))).rows;
  assert.equal((await lirePour(db, ACTEURS.eleveA1Lina,
    "select id from study.assignments where id=$1", [brouillonHistoire])).length, 0);
  assert.equal((await lirePour(db, ACTEURS.profMartin,
    "select id from study.assignments where id=$1", [brouillonHistoire])).length, 0);

  const attaque = await doitEchouer(() => enTantQue(db, ACTEURS.eleveA1Lina, () => db.query(
    `insert into study.assignments(organization_id,teaching_space_id,title,created_by)
     values($1,$2,'Devoir forgé',$3)`, [organisation, coursHistoire, ACTEURS.eleveA1Lina],
  )));
  assert.match(attaque.message, /row-level security|permission denied|professeur/i);

  const contreEcriture = await enTantQue(db, ACTEURS.profMartin, () => db.query(
    "update study.assignments set title='Pris de force' where id=$1 returning id", [histoireA1],
  ));
  assert.equal(contreEcriture.rows.length, 0, "Un prof ne modifie pas un devoir d'une autre matière");

  // Retirer une affectation en cours d'année ne laisse pas de droit fantôme
  // au professeur. Les élèves gardent le devoir déjà publié et reçu.
  await db.query(
    `update study.teacher_assignments set starts_on=current_date-10, ends_on=current_date-1
     where teaching_space_id=$1 and profile_id=$2`,
    [coursHistoire, ACTEURS.profAutre],
  );
  assert.equal((await lirePour(db, ACTEURS.profAutre,
    "select id from study.assignments where id=$1", [histoireA1])).length, 0,
  "Le collègue retiré du cours ne peut plus lire le devoir côté professeur");
  assert.equal((await lirePour(db, ACTEURS.profAutre,
    "update study.assignments set title='Après retrait' where id=$1 returning id", [histoireA1])).length, 0,
  "Une ancienne affectation ne permet pas de modifier le devoir");
  assert.equal((await lirePour(db, ACTEURS.eleveA1Lina,
    "select id from study.assignments where id=$1", [histoireA1])).length, 1,
  "La révocation du professeur ne retire pas rétroactivement les devoirs déjà reçus");
});
