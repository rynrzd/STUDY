import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { ACTEURS, OBJETS, baseDeTest, doitEchouer, lirePour, lirePourAdmin } from "./harness.mjs";

const inscrire = (db, profile, school, affectations, matieres = ["Mathématiques", "Anglais"]) => db.query(
  `select study.professeur_ecole_preparer($1,'Camille','Dupont',$2,$3::text[],$4,$5::jsonb) as organisation`,
  [profile, `camille-${profile.slice(0, 8)}@exemple.test`, matieres, school, JSON.stringify(affectations)],
);

test("inscription : un professeur sans lycée partagé peut créer son cours librement", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const profil = randomUUID();
  const { rows: [{ organisation }] } = await db.query(
    `select study.professeur_autonome_preparer($1,'Camille','Dupont',$2,ARRAY['Histoire-géographie']) as organisation`,
    [profil, `libre-${profil.slice(0, 8)}@exemple.test`],
  );
  const [cours] = await lirePour(db, profil,
    "select * from study.classe_autonome_creer($1,'Première STI2D','Histoire-géographie')", [organisation]);
  assert.ok(cours, "le professeur peut démarrer sans annuaire ni validation d'un lycée");
  assert.equal((await db.query("select count(*)::int n from study.teacher_school_choices where profile_id=$1", [profil])).rows[0].n, 0);
});

test("inscription : même lycée et même classe pour deux professeurs, avec validation des matières", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const profil = randomUUID();
  const affectations = [
    { classe: OBJETS.classeA1, matiere: "Mathématiques" },
    { classe: OBJETS.classeA1, matiere: "Anglais" },
  ];
  const classesAvant = (await db.query("select count(*)::int n from study.classes where organization_id=$1", [ACTEURS.lyceeA])).rows[0].n;
  const { rows: [{ organisation }] } = await inscrire(db, profil, ACTEURS.lyceeA, affectations);

  assert.notEqual(organisation, ACTEURS.lyceeA, "le professeur reste dans un espace privé avant accord");
  assert.equal((await db.query("select count(*)::int n from study.classes where organization_id=$1", [ACTEURS.lyceeA])).rows[0].n,
    classesAvant,
    "aucune nouvelle classe n'est créée à l'inscription");

  const demandes = await lirePour(db, profil, "select * from study.classe_mes_demandes()");
  assert.equal(demandes.length, 2, "maths et anglais peuvent être demandés pour la même classe");
  assert.ok(demandes.every((demande) => demande.etat === "en_attente"));
  assert.equal((await db.query("select state from study.organization_memberships where organization_id=$1 and profile_id=$2",
    [ACTEURS.lyceeA, profil])).rows[0].state, "suspendue");

  const creationInterdite = await doitEchouer(() => lirePour(db, profil,
    "select * from study.classe_autonome_creer($1,'STI2D2','Mathématiques')", [organisation]));
  assert.match(creationInterdite.message, /CLASSE_ETABLISSEMENT_REJOINDRE/);

  for (const demande of demandes) {
    await lirePourAdmin(db, ACTEURS.adminA, "select study.classe_decider_demande($1,true)", [demande.id]);
  }
  const collegue = randomUUID();
  await inscrire(db, collegue, ACTEURS.lyceeA,
    [{ classe: OBJETS.classeA1, matiere: "Mathématiques" }], ["Mathématiques"]);
  const [demandeCollegue] = await lirePour(db, collegue, "select * from study.classe_mes_demandes()");
  await lirePourAdmin(db, ACTEURS.adminA,
    "select study.classe_decider_demande($1,true)", [demandeCollegue.id]);
  assert.equal((await db.query("select count(*)::int n from study.classes where organization_id=$1", [ACTEURS.lyceeA])).rows[0].n,
    classesAvant, "les deux collègues partagent le même identifiant de classe");
  const { rows: [{ n }] } = await db.query(
    `select count(*)::int n from study.teacher_assignments a
      join study.teaching_spaces s on s.id=a.teaching_space_id
      where a.profile_id=$1 and s.class_id=$2`, [profil, OBJETS.classeA1],
  );
  assert.equal(n, 2, "les deux disciplines s'ajoutent à la classe existante");
  const { rows: [{ n: collegueAffecte }] } = await db.query(
    `select count(*)::int n from study.teacher_assignments a
      join study.teaching_spaces s on s.id=a.teaching_space_id
      where a.profile_id=$1 and s.class_id=$2`, [collegue, OBJETS.classeA1],
  );
  assert.equal(collegueAffecte, 1, "un deuxième professeur rejoint le cours de maths sans copier la classe");
  const { rows: [{ organization_id }] } = await db.query(
    "select organization_id from study.auth_resoudre_direct($1)", [`camille-${profil.slice(0, 8)}@exemple.test`],
  );
  assert.equal(organization_id, ACTEURS.lyceeA, "le lycée validé devient l'espace principal");
});

test("inscription : pas de doublon, pas de lycée étranger, pas de droit sur une autre matière", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const profil = randomUUID();
  const autreLycee = await doitEchouer(() => inscrire(db, profil, ACTEURS.lyceeA,
    [{ classe: OBJETS.classeB1, matiere: "Mathématiques" }]));
  assert.match(autreLycee.message, /ENSEIGNEMENT_INVALIDE/);
  assert.equal((await db.query("select count(*)::int n from study.profiles where id=$1", [profil])).rows[0].n, 0);

  const prof = randomUUID();
  const { rows: [{ organisation }] } = await inscrire(db, prof, ACTEURS.lyceeA,
    [{ classe: OBJETS.classeA1, matiere: "Mathématiques" }], ["Mathématiques"]);
  await inscrire(db, prof, ACTEURS.lyceeA,
    [{ classe: OBJETS.classeA1, matiere: "Mathématiques" }], ["Mathématiques"]);
  const { rows: [{ n }] } = await db.query(
    "select count(*)::int n from study.membership_requests where profile_id=$1", [prof]);
  assert.equal(n, 1, "rejouer la confirmation ne crée pas de demande supplémentaire");

  const tentative = await doitEchouer(() => inscrire(db, randomUUID(), ACTEURS.lyceeA,
    [{ classe: OBJETS.classeA1, matiere: "Français" }], ["Mathématiques"]));
  assert.match(tentative.message, /ENSEIGNEMENT_INVALIDE/);

  const demandeMatiereInterdite = await doitEchouer(() => db.query(
    `insert into study.membership_requests
     (organization_id,class_id,profile_id,requested_role,requested_subject)
     values($1,$2,$3,'professeur','Français')`,
    [ACTEURS.lyceeA, OBJETS.classeA1, prof],
  ));
  assert.match(demandeMatiereInterdite.message, /MATIERE_NON_AUTORISEE/);

  await db.query(
    `insert into study.membership_requests
     (organization_id,class_id,profile_id,requested_role)
     values($1,$2,$3,'eleve')`,
    [ACTEURS.lyceeA, OBJETS.classeA1, ACTEURS.eleveA2Samir],
  );
  const demandeEleveDouble = await doitEchouer(() => db.query(
    `insert into study.membership_requests
     (organization_id,class_id,profile_id,requested_role)
     values($1,$2,$3,'eleve')`,
    [ACTEURS.lyceeA, OBJETS.classeA1, ACTEURS.eleveA2Samir],
  ));
  assert.match(demandeEleveDouble.message, /membership_requests_une_active_eleves|duplicate|unique/i);

  const { rows: [{ academic_year_id, label }] } = await db.query(
    "select academic_year_id,label from study.classes where id=$1", [OBJETS.classeA1]);
  const doublon = await doitEchouer(() => db.query(
    `insert into study.classes(organization_id,academic_year_id,label,class_code)
     values($1,$2,$3,'INDEPENDANT')`, [ACTEURS.lyceeA, academic_year_id, label.toLowerCase().replaceAll(" ", "-")],
  ));
  assert.match(doublon.message, /classes_code_key|duplicate|unique/i,
    "le moteur refuse une autre orthographe du même nom dans la même année");

  const { rows: [{ n: classesPrivees }] } = await db.query(
    "select count(*)::int n from study.classes where organization_id=$1", [organisation]);
  assert.equal(classesPrivees, 0);
});
