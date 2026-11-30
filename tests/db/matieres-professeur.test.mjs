import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { ACTEURS, OBJETS, baseDeTest, doitEchouer, enTantQue, lirePour } from "./harness.mjs";

test("professeur de maths : aucune publication ni affectation possible en français, même avec une ancienne affectation", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  // Prépare une ancienne affectation au français avant de rendre l'espace
  // autonome. La migration ne doit pas supprimer cette donnée historique.
  const { rows: [base] } = await db.query(
    "select organization_id,academic_year_id from study.teaching_spaces where id=$1", [OBJETS.espaceMathsA1],
  );
  const { rows: [sujet] } = await db.query(
    "select study.etab_creer_matiere($1,'Français') as id", [ACTEURS.adminA],
  );
  const espace = async (classe) => (await db.query(
    `insert into study.teaching_spaces(organization_id,academic_year_id,subject_id,class_id)
     values($1,$2,$3,$4) returning id`, [base.organization_id,base.academic_year_id,sujet.id,classe],
  )).rows[0].id;
  const francaisA1 = await espace(OBJETS.classeA1);
  await db.query(
    `insert into study.teacher_assignments(organization_id,teaching_space_id,profile_id,created_by)
     values($1,$2,$3,$3)`, [base.organization_id,francaisA1,ACTEURS.profMartin],
  );
  await db.query("update study.organizations set autonome=true where id=$1", [base.organization_id]);

  assert.deepEqual(await lirePour(db, ACTEURS.profMartin,
    "select study.teaches_space($1) v", [OBJETS.espaceMathsA1]), [{ v: false }],
    "avant le choix obligatoire, aucune matière autonome n'est autorisée");
  await enTantQue(db, ACTEURS.profMartin, () => db.query(
    "select study.professeur_declarer_matieres($1::text[])", [["Mathématiques", "Anglais"]],
  ));
  assert.deepEqual(await lirePour(db, ACTEURS.profMartin,
    "select study.teaches_space($1) v", [OBJETS.espaceMathsA1]), [{ v: true }]);
  assert.deepEqual(await lirePour(db, ACTEURS.profMartin,
    "select study.teaches_space($1) v", [francaisA1]), [{ v: false }]);
  assert.deepEqual(await lirePour(db, ACTEURS.profAutre,
    "select subject_key from study.teacher_subject_declarations where profile_id=$1", [ACTEURS.profMartin]), [],
    "un collègue ne lit pas la déclaration privée du compte");
  assert.equal((await lirePour(db, ACTEURS.profMartin,
    "select id from study.teaching_spaces where id=$1", [francaisA1])).length, 0);

  const francaisA2 = await espace(OBJETS.classeA2);
  const refusAffectation = await doitEchouer(() => db.query(
    `insert into study.teacher_assignments(organization_id,teaching_space_id,profile_id,created_by)
     values($1,$2,$3,$3)`, [base.organization_id,francaisA2,ACTEURS.profMartin],
  ));
  assert.match(refusAffectation.message, /MATIERE_NON_AUTORISEE/);

  const refusDevoir = await doitEchouer(() => enTantQue(db, ACTEURS.profMartin, () => db.query(
    `insert into study.assignments(organization_id,teaching_space_id,title,created_by)
     values($1,$2,'Devoir interdit', $3)`, [base.organization_id,francaisA1,ACTEURS.profMartin],
  )));
  assert.match(refusDevoir.message, /MATIERE_NON_AUTORISEE|row-level security/i);

  // Le Studio travaille via des fonctions privilégiées : son insertion de
  // séance est aussi bloquée, même avec une connexion technique service_role.
  const refusSeanceStudio = await doitEchouer(() => db.query(
    `insert into study.lessons(organization_id,teaching_space_id,title,created_by)
     values($1,$2,'Séance interdite', $3)`, [base.organization_id,francaisA1,ACTEURS.profMartin],
  ));
  assert.match(refusSeanceStudio.message, /MATIERE_NON_AUTORISEE/);

  // Ni un compte déjà configuré ni les métadonnées Auth ne peuvent ajouter
  // une matière après la première déclaration.
  const redefinition = await doitEchouer(() => enTantQue(db, ACTEURS.profMartin, () => db.query(
    "select study.professeur_declarer_matieres($1::text[])", [["Mathématiques", "Français"]],
  )));
  assert.match(redefinition.message, /MATIERES_DEJA_DEFINIES/);
  const injectionDirecte = await doitEchouer(() => enTantQue(db, ACTEURS.profMartin, () => db.query(
    `insert into study.teacher_subject_declarations(profile_id,subject_key,label)
     values($1,'francais','Français')`, [ACTEURS.profMartin],
  )));
  assert.match(injectionDirecte.message, /permission denied|row-level security/i);
});

test("confirmation : profil et matières sont créés ensemble, jamais avec une liste vide", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const profil = randomUUID();
  const adresse = `prof-${profil.slice(0, 8)}@example.test`;
  await assert.rejects(db.query(
    "select study.professeur_autonome_preparer($1,$2,$3,$4,$5::text[])",
    [profil,"Nadia","Martin",adresse,[]],
  ), /MATIERES_INVALIDES/);
  assert.equal((await db.query("select count(*)::int n from study.profiles where id=$1", [profil])).rows[0].n, 0);

  const { rows: [{ org }] } = await db.query("select study.professeur_autonome_preparer($1,$2,$3,$4,$5::text[]) as org",
    [profil,"Nadia","Martin",adresse,["Mathématiques","Anglais"]]);
  const { rows } = await db.query(
    "select subject_key from study.teacher_subject_declarations where profile_id=$1 order by subject_key", [profil],
  );
  assert.deepEqual(rows.map((r) => r.subject_key), ["anglais","mathematiques"]);
  const [maths] = await lirePour(db, profil,
    "select * from study.classe_autonome_creer($1,'STI2D','Mathématiques')", [org]);
  const [anglais] = await lirePour(db, profil,
    "select * from study.classe_autonome_creer($1,'Seconde générale','Anglais')", [org]);
  assert.ok(maths.espace && anglais.espace, "les deux matières déclarées sont enseignables");
  const nonDeclaree = await doitEchouer(() => lirePour(db, profil,
    "select * from study.classe_autonome_creer($1,'Terminale générale','Français')", [org]));
  assert.match(nonDeclaree.message, /MATIERE_NON_AUTORISEE/);
});

test("professeur d'histoire : créer 1STI2D2 et ajouter un élève lui attribue le cours sans code", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await db.query("update study.organizations set autonome=true where id=$1", [ACTEURS.lyceeA]);
  await enTantQue(db, ACTEURS.profMartin, () => db.query(
    "select study.professeur_declarer_matieres($1::text[])", [["Histoire-géographie"]],
  ));

  const [nouvelle] = await lirePour(db, ACTEURS.profMartin,
    "select * from study.classe_autonome_creer($1,'1STI2D2','Histoire-géographie')", [ACTEURS.lyceeA]);
  assert.ok(nouvelle.classe && nouvelle.espace);
  const coursProf = await lirePour(db, ACTEURS.profMartin, "select * from study.mes_cours()");
  const histoire = coursProf.find((cours) => cours.id === nouvelle.espace);
  assert.equal(histoire?.matiere, "Histoire-géographie");
  assert.equal(histoire?.classe, "1STI2D2");
  assert.equal(histoire?.enseigne, true);

  const refusFrancais = await doitEchouer(() => lirePour(db, ACTEURS.profMartin,
    "select * from study.classe_autonome_creer($1,'1STI2D3','Français')", [ACTEURS.lyceeA]));
  assert.match(refusFrancais.message, /MATIERE_NON_AUTORISEE/);

  // Parcours PRINCIPAL : le premier professeur ajoute lui-même son élève.
  // Le rattachement se fait avant l'activation du compte, sans code ni demande.
  const eleve = randomUUID();
  const externe = createHash("sha256").update("eleve-lea-histoire-sti2d").digest("hex");
  const alias = `${randomUUID().replace(/-/gu, "")}@example.test`;
  const [ajout] = await lirePour(db, ACTEURS.profMartin,
    "select * from study.classe_autonome_ajouter_eleve($1,$2,$3,$4,$5,$6,$7)",
    [nouvelle.classe, eleve, "Léa", "Benoît", "lea.benoit-histoire", alias, externe]);
  assert.equal(ajout.profile_id, eleve);
  assert.equal(ajout.deja, false);
  const { rows: [inscription] } = await db.query(
    "select class_id from study.class_enrollments where profile_id=$1", [eleve]);
  assert.equal(inscription.class_id, nouvelle.classe, "l'élève est inscrit par son professeur, sans code");

  // Une invitation personnelle sert à activer le compte, pas à choisir sa classe.
  assert.ok(!(await lirePour(db, eleve, "select * from study.mes_cours()"))
    .some((cours) => cours.id === nouvelle.espace), "le compte non activé ne lit pas les cours privés");
  await db.query(
    "update study.organization_memberships set account_state='actif', must_change_password=false where profile_id=$1",
    [eleve]);
  const banqueEleve = (await lirePour(db, eleve, "select * from study.mes_cours()"))
    .find((cours) => cours.id === nouvelle.espace);
  assert.equal(banqueEleve?.matiere, "Histoire-géographie");
  assert.equal(banqueEleve?.classe, "1STI2D2");
  assert.equal(banqueEleve?.enseigne, false);
});
