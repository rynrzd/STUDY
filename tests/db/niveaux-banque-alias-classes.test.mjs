import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { ACTEURS, OBJETS, baseDeTest, doitEchouer, enTantQue, lirePour, lirePourAdmin } from "./harness.mjs";

test("préférence de niveau : écriture du professeur, invisible à un autre compte", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await enTantQue(db, ACTEURS.profMartin, () => db.query(
    `insert into study.teacher_bank_levels(profile_id,selection_key,level)
     values($1,'mathematiques|2sti2d','premiere')`, [ACTEURS.profMartin],
  ));
  const propres = await lirePour(db, ACTEURS.profMartin,
    "select level from study.teacher_bank_levels where selection_key='mathematiques|2sti2d'");
  assert.deepEqual(propres.map((p) => p.level), ["premiere"]);
  assert.deepEqual(await lirePour(db, ACTEURS.profAutre,
    "select level from study.teacher_bank_levels where selection_key='mathematiques|2sti2d'"), []);
  const usurpation = await enTantQue(db, ACTEURS.profAutre, () => db.query(
    `update study.teacher_bank_levels set level='terminale' where profile_id=$1`, [ACTEURS.profMartin],
  ));
  assert.equal(usurpation.affectedRows ?? usurpation.rowCount ?? 0, 0,
    "l'UPDATE n'accède à aucune préférence étrangère sous RLS");
});

test("les variantes Première STI2D 2 et 1STI2D2 empêchent un doublon de création libre", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const { rows: [{ academic_year_id }] } = await db.query(
    "select academic_year_id from study.classes where id=$1", [OBJETS.classeA1],
  );
  assert.deepEqual((await db.query(`select study.cle_libelle_classe('Première STI2D 2') a,
    study.cle_libelle_classe('1STI2D2') b,
    study.cle_libelle_classe('Terminale STI2D2') t,
    study.cle_libelle_classe('STI2D2') u`)).rows.map(({a,b,t,u}) => [a,b,t,u]),
  [["1STI2D2", "1STI2D2", "TSTI2D2", "STI2D2"]]);
  // Les imports administratifs des lycées conservent leurs anciens contrats.
  await db.query(`insert into study.classes(organization_id,academic_year_id,label,class_code)
    values($1,$2,'Première STI2D 2','tmp')`, [ACTEURS.lyceeA, academic_year_id]);
  await db.query(`insert into study.classes(organization_id,academic_year_id,label,class_code)
    values($1,$2,'1STI2D2','tmp2')`, [ACTEURS.lyceeA, academic_year_id]);
  const professeur = randomUUID();
  const { rows: [{ organisation }] } = await db.query(
    `select study.professeur_autonome_preparer($1,'Inès','Martin',$2,ARRAY['Mathématiques']) as organisation`,
    [professeur, `ines-${professeur.slice(0, 8)}@exemple.test`],
  );
  const [premiere] = await lirePour(db, professeur,
    "select * from study.classe_autonome_creer($1,'Première STI2D 2','Mathématiques')", [organisation]);
  assert.ok(premiere.classe);
  const doublon = await doitEchouer(() => db.query(`insert into study.classes
    (organization_id,academic_year_id,label,class_code)
    values($1,(select id from study.academic_years where organization_id=$1 and is_current limit 1),'1STI2D2','tmp2')`, [organisation]));
  assert.match(doublon.message, /CLASSE_EXISTANTE_REJOINDRE/i);
  await db.query(`insert into study.classes(organization_id,academic_year_id,label,class_code)
    values($1,$2,'Terminale STI2D2','tmp3')`, [ACTEURS.lyceeA, academic_year_id]);
  const autreAnnee = (await db.query(`select count(*)::int n from study.classes
    where organization_id=$1 and academic_year_id=$2 and study.cle_libelle_classe(label)='TSTI2D2'`,
    [ACTEURS.lyceeA, academic_year_id])).rows[0].n;
  assert.equal(autreAnnee, 1, "première et terminale ne sont pas confondues");
});

test("niveau commun : admin le fixe, élèves et équipe le lisent, autre lycée isolé", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await enTantQue(db, ACTEURS.adminA, () => db.query(
    `insert into study.class_level_settings(class_id,level,updated_by)
     values($1,'premiere',$2)`, [OBJETS.classeA1, ACTEURS.adminA],
  ), { mfa: true });
  for (const acteur of [ACTEURS.adminA, ACTEURS.profMartin, ACTEURS.eleveA1Rayan]) {
    const lire = acteur === ACTEURS.adminA ? lirePourAdmin : lirePour;
    const lignes = await lire(db, acteur,
      "select level from study.class_level_settings where class_id=$1", [OBJETS.classeA1]);
    assert.deepEqual(lignes.map((r) => r.level), ["premiere"], `${acteur} doit voir le niveau de sa classe`);
    const espaces = await lire(db, acteur,
      "select class_id from study.teaching_spaces where id=$1", [OBJETS.espaceMathsA1]);
    assert.equal(espaces[0]?.class_id, OBJETS.classeA1,
      `${acteur} doit retrouver la classe du cours pour appliquer son niveau à la banque`);
  }
  assert.deepEqual(await lirePour(db, ACTEURS.eleveB,
    "select level from study.class_level_settings where class_id=$1", [OBJETS.classeA1]), []);
  const ecritureInterdite = await doitEchouer(() => enTantQue(db, ACTEURS.eleveA1Rayan, () => db.query(
    `insert into study.class_level_settings(class_id,level,updated_by)
     values($1,'terminale',$2) on conflict(class_id) do update set level='terminale'`,
    [OBJETS.classeA1, ACTEURS.eleveA1Rayan],
  )));
  assert.match(ecritureInterdite.message, /row-level security|permission denied/i);
});

test("création libre : le professeur propriétaire fixe le niveau dès l'ouverture de sa classe", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const professeur = randomUUID();
  const { rows: [{ organisation }] } = await db.query(
    `select study.professeur_autonome_preparer($1,'Nadia','Durand',$2,ARRAY['Mathématiques']) as organisation`,
    [professeur, `nadia-${professeur.slice(0, 8)}@exemple.test`],
  );
  const [classe] = await lirePour(db, professeur,
    "select * from study.classe_autonome_creer($1,'2sti2d','Mathématiques')", [organisation]);
  await enTantQue(db, professeur, () => db.query(
    `insert into study.class_level_settings(class_id,level,updated_by)
     values($1,'premiere',$2)`, [classe.classe, professeur],
  ));
  const [niveau] = await lirePour(db, professeur,
    "select level from study.class_level_settings where class_id=$1", [classe.classe]);
  assert.equal(niveau.level, "premiere");
});
