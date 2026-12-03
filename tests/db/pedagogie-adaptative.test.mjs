import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { ACTEURS, OBJETS, baseDeTest, lirePour, doitEchouer } from "./harness.mjs";
import { preparerRevisionLina } from "./fixtures-reviser.mjs";

test("#105 — préférences privées, bornes et absence d'usurpation", async t => {
  const db = await baseDeTest(); t.after(() => db.close());
  await lirePour(db, ACTEURS.eleveA1Lina, "insert into study.pedagogie_preferences(owner_id,suggestions,duree) values ($1,false,5)", [ACTEURS.eleveA1Lina]);
  assert.equal((await lirePour(db, ACTEURS.eleveA1Rayan, "select * from study.pedagogie_preferences")).length, 0);
  assert.equal((await lirePour(db, ACTEURS.profMartin, "select * from study.pedagogie_preferences")).length, 0);
  await doitEchouer(() => lirePour(db, ACTEURS.eleveA1Rayan, "insert into study.pedagogie_preferences(owner_id) values ($1)", [ACTEURS.eleveA1Lina]));
  await doitEchouer(() => lirePour(db, ACTEURS.eleveA1Lina, "update study.pedagogie_preferences set duree=60"));
  await lirePour(db, ACTEURS.eleveA1Lina, "delete from study.pedagogie_preferences where owner_id=$1", [ACTEURS.eleveA1Lina]);
  assert.equal((await lirePour(db, ACTEURS.eleveA1Lina, "select * from study.pedagogie_preferences")).length, 0);
});

test("#105 — ouverture rejouable, tentative unique par session même avec une autre clé", async t => {
  const db = await baseDeTest(); t.after(() => db.close());
  const { versions, notion } = await preparerRevisionLina(db);
  const cle = randomUUID();
  const ouvrir = () => lirePour(db, ACTEURS.eleveA1Lina, "select study.pedagogie_ouvrir('Objectif', $1::uuid[], $2, 5::smallint) id", [versions.slice(0, 2), cle]);
  const session = (await ouvrir())[0].id;
  assert.equal((await ouvrir())[0].id, session);
  const tenter = client => lirePour(db, ACTEURS.eleveA1Lina, "select * from study.revision_tenter($1, '{\"index\":1}', $2, $3)", [versions[0], client, session]);
  const premiere = (await tenter(randomUUID()))[0];
  const seconde = (await tenter(randomUUID()))[0];
  assert.equal(premiere.correct, true); assert.equal(seconde.rejouee, true);
  assert.equal(premiere.tentative_id, seconde.tentative_id);
  const etat = (await lirePour(db, ACTEURS.eleveA1Lina, "select stade from study.etats_revision where notion_id=$1", [notion]))[0];
  assert.equal(etat.stade, 1);
  await doitEchouer(() => lirePour(db, ACTEURS.eleveA1Rayan, "select * from study.revision_tenter($1,'{\"index\":1}',$2,$3)", [versions[0], randomUUID(), session]));
  await doitEchouer(() => lirePour(db, ACTEURS.eleveA1Lina, "select * from study.revision_tenter($1,'{\"texte\":\"exclue\"}',$2,$3)", [versions[2], randomUUID(), session]));
  await lirePour(db, ACTEURS.profMartin, "update study.exercices set archived_at=now() where id=(select exercice_id from study.exercice_versions where id=$1)", [versions[0]]);
  await doitEchouer(ouvrir);
});

test("#105 — tailles, durée, doublons, texte non évalué et changement de classe", async t => {
  const db = await baseDeTest(); t.after(() => db.close());
  const { versions } = await preparerRevisionLina(db);
  const ouvrir = (liste, duree) => lirePour(db, ACTEURS.eleveA1Lina, "select study.pedagogie_ouvrir('Test',$1::uuid[],$2,$3::smallint) id", [liste,randomUUID(),duree]);
  await doitEchouer(() => ouvrir(versions, 5));
  await doitEchouer(() => ouvrir([versions[0],versions[0]], 10));
  await doitEchouer(() => ouvrir([], 10));
  await doitEchouer(() => ouvrir([versions[0]], 30));
  const session = (await ouvrir([versions[2]], 5))[0].id;
  const resultat = (await lirePour(db, ACTEURS.eleveA1Lina, "select * from study.revision_tenter($1,'{\"texte\":\"Mon explication\"}',$2,$3)", [versions[2],randomUUID(),session]))[0];
  assert.equal(resultat.correct, null);
  assert.equal((await lirePour(db, ACTEURS.eleveA1Lina, "select * from study.etats_revision")).length, 0);
  await doitEchouer(() => lirePour(db, ACTEURS.eleveA1Lina, "select * from study.revision_tenter($1,$2::jsonb,$3)", [versions[0],JSON.stringify({texte:"x".repeat(16001)}),randomUUID()]));
  await db.query("update study.class_enrollments set ends_on=current_date-1 where profile_id=$1 and class_id=$2", [ACTEURS.eleveA1Lina,OBJETS.classeA1]);
  await doitEchouer(() => ouvrir([versions[0]], 5));
  await doitEchouer(() => lirePour(db, ACTEURS.eleveA1Lina, "select * from study.revision_tenter($1,'{\"index\":1}',$2)", [versions[0],randomUUID()]));
});

test("#105 — support dérivé privé, atomique, rejouable, original inchangé", async t => {
  const db = await baseDeTest(); t.after(() => db.close());
  const doc = (await lirePour(db,ACTEURS.profMartin,"insert into study.studio_documents(organization_id,owner_id,title,state) values($1,$2,'Original','a_verifier') returning id",[ACTEURS.lyceeA,ACTEURS.profMartin]))[0].id;
  const corps = {document:{version:1,format:"pdf",titre:"Original",blocs:[{type:"paragraphe",texte:"U = R × I, avec R = 10 Ω et I = 0,35 A."}],rapport:{pagesLues:1,blocsExtraits:1,imagesConservees:0,alertes:[]}},reglages:{modele:"fiche"}};
  const rev=(await lirePour(db,ACTEURS.profMartin,"insert into study.content_versions(organization_id,created_by,studio_document_id,version_number,body) values($1,$2,$3,1,$4::jsonb) returning id",[ACTEURS.lyceeA,ACTEURS.profMartin,doc,JSON.stringify(corps)]))[0].id;
  await lirePour(db,ACTEURS.profMartin,"update study.studio_documents set current_revision_id=$1 where id=$2",[rev,doc]);
  const cle=randomUUID();
  const deriver=qui=>lirePour(db,qui,"select study.pedagogie_deriver($1,$2,$3,$4::jsonb) id",[doc,rev,cle,JSON.stringify(corps)]);
  const derive=(await deriver(ACTEURS.profMartin))[0].id;
  assert.notEqual(derive,doc); assert.equal((await deriver(ACTEURS.profMartin))[0].id,derive);
  const original=(await lirePour(db,ACTEURS.profMartin,"select current_revision_id from study.studio_documents where id=$1",[doc]))[0];
  assert.equal(original.current_revision_id,rev);
  const nouveau=(await lirePour(db,ACTEURS.profMartin,"select state,source_file_id from study.studio_documents where id=$1",[derive]))[0];
  assert.equal(nouveau.state,"a_verifier"); assert.equal(nouveau.source_file_id,null);
  await doitEchouer(()=>deriver(ACTEURS.profAutre));
  await doitEchouer(()=>deriver(ACTEURS.eleveA1Lina));
  assert.equal((await lirePour(db,ACTEURS.profAutre,"select id from study.studio_documents where id=$1",[derive])).length,0);
  const contenu=(await lirePour(db,ACTEURS.profMartin,"select body from study.content_versions where id=$1",[rev]))[0].body;
  assert.deepEqual(contenu,corps);
});

test("#105 — agrégats : pas de faux échec, cinq participants requis, refus inter-classe", async t => {
  const db=await baseDeTest(); t.after(()=>db.close());
  const {notion,versions}=await preparerRevisionLina(db);
  const mesurer=qui=>lirePour(db,qui,"select * from study.pedagogie_classe($1)",[OBJETS.espaceMathsA1]);
  let mesure=(await mesurer(ACTEURS.profMartin)).find(m=>m.notion_id===notion);
  assert.ok(mesure.masque); assert.equal(mesure.evaluees,null); assert.equal(mesure.non_evaluees,null);
  const profils=[];
  for(let i=0;i<5;i++) {
    const id=randomUUID(); profils.push(id);
    await db.query("insert into study.profiles(id,first_name,last_name) values($1,'Élève','Fictif')",[id]);
    await db.query("insert into study.organization_memberships(organization_id,profile_id,roles,local_login,account_state,activated_at,must_change_password) values($1,$2,array['eleve']::study.role_type[],$3,'actif',now(),false)",[ACTEURS.lyceeA,id,`synthetique.${i}`]);
    await db.query("insert into study.class_enrollments(organization_id,class_id,profile_id,starts_on) values($1,$2,$3,current_date-1)",[ACTEURS.lyceeA,OBJETS.classeA1,id]);
    await lirePour(db,id,"select * from study.revision_tenter($1,'{\"texte\":\"réponse personnelle\"}',$2)",[versions[2],randomUUID()]);
  }
  mesure=(await mesurer(ACTEURS.profMartin)).find(m=>m.notion_id===notion);
  assert.equal(mesure.masque,false); assert.equal(mesure.participants,5);
  assert.equal(mesure.evaluees,0); assert.equal(mesure.non_evaluees,5); assert.equal(mesure.reussies,0);
  await doitEchouer(()=>mesurer(ACTEURS.profAutre));
  await doitEchouer(()=>mesurer(ACTEURS.eleveA1Lina));
  await db.query("update study.class_enrollments set ends_on=current_date-1 where profile_id=$1",[profils[0]]);
  mesure=(await mesurer(ACTEURS.profMartin)).find(m=>m.notion_id===notion);
  assert.equal(mesure.masque,true); assert.equal(mesure.participants,null);
});
