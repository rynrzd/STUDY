import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { ACTEURS, baseDeTest } from "./harness.mjs";

async function fournisseurFictif(db) {
  await db.exec(`create schema if not exists auth;
    create table auth.sessions(id uuid primary key, user_id uuid not null, not_after timestamptz)`);
}
async function ouvrirSession(db, sujet) {
  const id = randomUUID();
  await db.query("insert into auth.sessions (id, user_id) values ($1,$2)", [id, sujet]);
  return id;
}
function lireSousJeton(db, sujet, session, aal = "aal1", sql = "select study.current_user_id() as id") {
  return db.transaction(async tx => {
    await tx.exec("set local role authenticated");
    const claims = { role: "authenticated", sub: sujet, aal, session_id: session };
    await tx.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    return (await tx.query(sql)).rows;
  });
}

test("le sujet du jeton doit avoir un compte utilisable et l'assurance requise", async t => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await fournisseurFictif(db);
  await db.query("insert into study_prive.optional_mfa_enrolments(profile_id) values ($1)", [ACTEURS.profMartin]);
  const eleve = await ouvrirSession(db, ACTEURS.eleveA1Lina);
  const prof = await ouvrirSession(db, ACTEURS.profMartin);
  const attente = await ouvrirSession(db, ACTEURS.eleveA2Homonyme2);
  assert.equal((await lireSousJeton(db, ACTEURS.eleveA1Lina, eleve))[0].id, ACTEURS.eleveA1Lina);
  await assert.rejects(lireSousJeton(db, ACTEURS.profMartin, prof), { code: "42501" });
  assert.equal((await lireSousJeton(db, ACTEURS.profMartin, prof, "aal2"))[0].id, ACTEURS.profMartin);
  await assert.rejects(lireSousJeton(db, ACTEURS.eleveA2Homonyme2, attente), { code: "42501" });
  await db.query("update study.organization_memberships set account_state='suspendu' where profile_id=$1", [ACTEURS.eleveA1Lina]);
  await assert.rejects(lireSousJeton(db, ACTEURS.eleveA1Lina, eleve, "aal2"), { code: "42501" });
});

test("la lecture d'identification reste limitée au service et à l'adhésion courante", async t => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const empreinte = Buffer.alloc(32, 7);
  const lecture = () => db.query("select profile_id, mfa_obligatoire from study.auth_lire_session_v2($1)", [empreinte]);
  await db.query(
    `select study.auth_creer_session($1,$2,$3,'etablissement','personnel','aal1',
       now()+interval '10 minutes',now()+interval '1 hour',null,null)`,
    [ACTEURS.adminA, ACTEURS.lyceeA, empreinte],
  );
  assert.deepEqual((await lecture()).rows, [{ profile_id: ACTEURS.adminA, mfa_obligatoire: true }]);
  for (const role of ["authenticated", "anon"]) {
    const droits = await db.query("select has_function_privilege($1,'study.auth_lire_session_v2(bytea)','execute') as permis", [role]);
    assert.equal(droits.rows[0].permis, false);
  }
  await db.query("update study.organizations set state='suspendu' where id=$1", [ACTEURS.lyceeA]);
  assert.equal((await lecture()).rows.length, 0);
  const alias = await db.query("select relrowsecurity from pg_class where oid='study_prive.auth_aliases'::regclass");
  assert.equal(alias.rows[0].relrowsecurity, true);
});

test("une session fournisseur est obligatoire, en cours et révocable", async t => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await fournisseurFictif(db);
  const sujet = ACTEURS.eleveA1Lina;
  const session = await ouvrirSession(db, sujet);
  assert.equal((await lireSousJeton(db, sujet, session))[0].id, sujet);
  await assert.rejects(lireSousJeton(db, sujet, undefined), { code: "42501" });
  await db.query("update auth.sessions set not_after=now() where id=$1", [session]);
  await assert.rejects(lireSousJeton(db, sujet, session), { code: "42501" });
  await db.query("delete from auth.sessions where id=$1", [session]);
  await assert.rejects(lireSousJeton(db, sujet, session), { code: "42501" });
});

test("un compte multi-établissements ne conserve que les notes de son adhésion active", async t => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await fournisseurFictif(db);
  const auteur = ACTEURS.eleveA1Lina;
  const session = await ouvrirSession(db, auteur);
  await db.query(
    `insert into study.organization_memberships
       (profile_id, organization_id, roles, local_login, account_state, must_change_password)
     values ($1,$2,'{eleve}','lina.recette','actif',false)`,
    [auteur, ACTEURS.lyceeB],
  );
  for (const org of [ACTEURS.lyceeA, ACTEURS.lyceeB]) {
    await db.query("insert into study.personal_notes (organization_id, owner_id, body) values ($1,$2,'note fictive')", [org, auteur]);
  }
  const lire = async () => (await lireSousJeton(db, auteur, session, "aal1",
    "select distinct organization_id from study.personal_notes order by 1")).map(note => note.organization_id);
  assert.deepEqual(await lire(), [ACTEURS.lyceeA, ACTEURS.lyceeB]);
  await db.query("update study.organizations set state='suspendu' where id=$1", [ACTEURS.lyceeB]);
  assert.deepEqual(await lire(), [ACTEURS.lyceeA]);
});
