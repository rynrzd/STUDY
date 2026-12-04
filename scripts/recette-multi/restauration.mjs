import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { createClient } from "@supabase/supabase-js";
import pg from "pg";
import { capturerTable, empreinte, restaurer, tablesACapturer } from "../sauvegarde-donnees.mjs";

const phase = process.argv[2];
assert.ok(["capturer", "restaurer"].includes(phase), "Indiquer la phase capturer ou restaurer.");
assert.equal(process.env.STUDY_ENV_ISOLE, "1");
assert.equal(process.env.APP_ENV, "recette");
for (const [valeur, protocoles] of [
  [process.env.SUPABASE_URL, ["http:"]],
  [process.env.WORKER_DATABASE_URL, ["postgresql:", "postgres:"]],
]) {
  const url = new URL(valeur);
  assert.ok(protocoles.includes(url.protocol) && ["127.0.0.1", "localhost"].includes(url.hostname), "Pile locale obligatoire");
}

const dossier = "tests/.tmp/coffre-etablissement";
const temoignage = "tests/.tmp/rapports/restauration-etablissement.json";
const authOptions = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
const client = (cle, global = {}) => createClient(process.env.SUPABASE_URL, cle, { auth: authOptions, db: { schema: "study" }, global });
const service = client(process.env.SUPABASE_SECRET_KEY);
const sql = new pg.Client({ connectionString: process.env.WORKER_DATABASE_URL, statement_timeout: 30_000 });
const debut = performance.now();
const sha = (octets) => createHash("sha256").update(octets).digest("hex");
const duree = (t) => Math.round(performance.now() - t);

async function ligne(requete, parametres) {
  return (await sql.query(requete, parametres)).rows[0];
}

async function compte(role, organisation, suffixe) {
  const email = `recette-${role}-${suffixe}@exemple.invalid`;
  const password = `Recette!${randomBytes(22).toString("base64url")}`;
  const creation = await service.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ok(!creation.error && creation.data.user, `Création du compte synthétique ${role}`);
  const id = creation.data.user.id;
  await sql.query("insert into study.profiles(id,first_name,last_name) values ($1,'Restauration',$2)", [id, role]);
  await sql.query(`insert into study.organization_memberships(organization_id,profile_id,roles,local_login,account_state,activated_at,must_change_password)
    values ($1,$2,array[$3]::study.role_type[],$4,'actif',now(),false)`, [organisation, id, role.split("-")[0], role]);
  return { id, email, password };
}

async function etablirTerrain() {
  const marque = randomBytes(6).toString("hex");
  const ecole = async (label, suffixe) => {
    const { id } = await ligne(`insert into study.organizations(slug,public_code,name,legal_kind,state)
      values ($1,$2,$3,'public','actif') returning id`, [`restauration-${suffixe.toLowerCase()}-${marque}`, `RES${suffixe}${marque.toUpperCase()}`, label]);
    return id;
  };
  const id = await ecole("Lycée fictif à restaurer", "A");
  const autre = await ecole("Lycée fictif témoin", "B");
  const admin = await compte("admin_etablissement", id, marque);
  const prof = await compte("professeur", id, marque);
  const eleve = await compte("eleve", id, marque);
  const temoin = await compte("eleve-temoin", autre, marque);
  const annee = await ligne(`insert into study.academic_years(organization_id,label,starts_on,ends_on,is_current)
    values ($1,'Recette',current_date-30,current_date+300,true) returning id`, [id]);
  const classes = [];
  for (const nom of ["Seconde 1", "Seconde 2"]) {
    classes.push((await ligne("insert into study.classes(organization_id,academic_year_id,label,class_code) values ($1,$2,$3,'R') returning id",
      [id, annee.id, nom])).id);
  }
  await sql.query("insert into study.class_enrollments(organization_id,class_id,profile_id,starts_on,is_principal) values ($1,$2,$3,current_date-1,true)", [id, classes[0], eleve.id]);
  const matiere = await ligne("insert into study.subjects(organization_id,label,subject_code) values ($1,'Mathématiques','REC') returning id", [id]);
  const cours = await ligne("insert into study.teaching_spaces(organization_id,academic_year_id,subject_id,class_id) values ($1,$2,$3,$4) returning id", [id, annee.id, matiere.id, classes[0]]);
  await sql.query("insert into study.teacher_assignments(organization_id,teaching_space_id,profile_id,role_in_space,starts_on) values ($1,$2,$3,'titulaire',current_date-1)", [id, cours.id, prof.id]);
  const contenu = await ligne(`insert into study.content_versions(organization_id,body,version_number,sealed_at,created_by)
    values ($1,'{"blocs":[{"type":"texte","texte":"Contenu synthétique restauré"}]}'::jsonb,1,now(),$2) returning id`, [id, prof.id]);
  const seance = await ligne(`insert into study.lessons(organization_id,teaching_space_id,title,state,content_version_id,published_at,created_by)
    values ($1,$2,'Séance de restauration','publiee',$3,now(),$4) returning id`, [id, cours.id, contenu.id, prof.id]);
  await sql.query(`insert into study.lesson_publications(organization_id,lesson_id,content_version_id,teaching_space_id,recipients_count,published_by)
    values ($1,$2,$3,$4,1,$5)`, [id, seance.id, contenu.id, cours.id, prof.id]);
  const devoir = await ligne(`insert into study.assignments(organization_id,teaching_space_id,lesson_id,title,state,due_at,published_at,created_by)
    values ($1,$2,$3,'Devoir de restauration','publiee',now()+interval '2 days',now(),$4) returning id`, [id, cours.id, seance.id, prof.id]);
  await sql.query("insert into study.assignment_recipients(organization_id,assignment_id,profile_id,status) values ($1,$2,$3,'concerne')", [id, devoir.id, eleve.id]);
  const objets = [];
  for (const [rang, proprietaire, nature, rattachement] of [
    [1, prof.id, "support_seance", seance.id],
    [2, prof.id, "support_seance", seance.id],
    [3, eleve.id, "copie", devoir.id],
  ]) {
    const bucket = "course-materials";
    const cle = `${id}/${rattachement}/${randomUUID()}`;
    const octets = Buffer.from(`%PDF-1.4\n% Fichier synthétique ${marque}/${rang}\n%%EOF\n`);
    const empreinteObjet = sha(octets);
    const resultat = await service.storage.from(bucket).upload(cle, octets, { contentType: "application/pdf" });
    assert.ifError(resultat.error);
    const fichier = await ligne(`insert into study.files(organization_id,owner_id,display_name,storage_key,bucket,mime_detected,byte_size,sha256,state,attached_kind,attached_id)
      values ($1,$2,$3,$4,$5,'application/pdf',$6,$7,'disponible',$8,$9) returning id`,
    [id, proprietaire, `Fichier ${rang}.pdf`, cle, bucket, octets.length, Buffer.from(empreinteObjet, "hex"), nature, rattachement]);
    objets.push({ bucket, cle, id: fichier.id, sha256: empreinteObjet, nom: `objet-${rang}.pdf` });
  }
  const copie = objets[2].id;
  const remise = await service.rpc("devoir_remettre_avec_fichier", {
    p_eleve: eleve.id, p_assignment: devoir.id, p_file: copie, p_idempotence: randomUUID(),
  });
  assert.ifError(remise.error);
  assert.equal(remise.data[0]?.fichier_id, copie);
  return { id, autre, comptes: { admin, prof, eleve, temoin }, classes, cours: cours.id, seance: seance.id,
    devoir: devoir.id, preuve: remise.data[0].reference, objets };
}

async function seConnecter(compte, succes = true) {
  const resultat = await client(process.env.SUPABASE_PUBLISHABLE_KEY).auth.signInWithPassword({ email: compte.email, password: compte.password });
  if (!succes) {
    assert.ok(resultat.error && !resultat.data.session, "Compte absent avant la restauration");
    return null;
  }
  assert.ok(!resultat.error && resultat.data.user?.id === compte.id && resultat.data.session, "Connexion réelle et identifiant conservé");
  return client(process.env.SUPABASE_PUBLISHABLE_KEY, { headers: { Authorization: `Bearer ${resultat.data.session.access_token}` } });
}

async function comparerDroits(t) {
  const eleve = await seConnecter(t.comptes.eleve);
  const temoin = await seConnecter(t.comptes.temoin);
  for (const [table, id] of [["lessons", t.seance], ["assignments", t.devoir], ...t.objets.map((o) => ["files", o.id])]) {
    const [oui, non] = await Promise.all([
      eleve.from(table).select("id").eq("id", id),
      temoin.from(table).select("id").eq("id", id),
    ]);
    assert.ifError(oui.error); assert.ifError(non.error);
    assert.deepEqual(oui.data, [{ id }], `L’élève retrouve ${table}`);
    assert.deepEqual(non.data, [], `L’établissement témoin ne lit pas ${table}`);
  }
  const preuves = await Promise.all([eleve, temoin].map(usager => usager.rpc("preuve_de_remise", { p_devoir: t.devoir })));
  assert.ifError(preuves[0].error);
  assert.ifError(preuves[1].error);
  assert.equal(preuves[0].data[0]?.reference, t.preuve);
  assert.deepEqual(preuves[1].data, []);

}

async function capturer() {
  await mkdir(join(dossier, "donnees"), { recursive: false, mode: 0o700 }).catch(async (err) => {
    if (err.code !== "ENOENT") throw err;
    await mkdir(dossier, { mode: 0o700 });
    await mkdir(join(dossier, "donnees"), { mode: 0o700 });
  });
  const terrain = await etablirTerrain();
  await comparerDroits(terrain);
  const fichiers = [];
  await sql.query("begin isolation level repeatable read read only");
  try {
    for (const { schema, table } of await tablesACapturer(sql, { avecComptes: true })) {
      const texte = await capturerTable(sql, schema, table);
      const fichier = `donnees/${schema}.${table}.json`;
      await writeFile(join(dossier, fichier), texte, { mode: 0o600 });
      fichiers.push({ fichier, lignes: JSON.parse(texte).length, sha256: empreinte(texte) });
    }
    await sql.query("commit");
  } catch (error) { await sql.query("rollback"); throw error; }
  for (const objet of terrain.objets) {
    const sauvegarde = await service.storage.from(objet.bucket).download(objet.cle);
    assert.ifError(sauvegarde.error);
    const octets = Buffer.from(await sauvegarde.data.arrayBuffer());
    assert.equal(sha(octets), objet.sha256);
    await writeFile(join(dossier, objet.nom), octets, { mode: 0o600 });
  }
  await writeFile(join(dossier, "manifeste.json"), JSON.stringify({ format: 2, fichiers }), { mode: 0o600 });
  await writeFile(join(dossier, "terrain.json"), JSON.stringify({ ...terrain, captureMs: duree(debut) }), { mode: 0o600 });
  console.log("Comptes, données scolaires, reçu et trois fichiers privés capturés. Vérification croisée passée à la source.");
}

async function reprendre() {
  const t = JSON.parse(await readFile(join(dossier, "terrain.json"), "utf8"));
  const fichiers = await Promise.all(t.objets.map((o) => readFile(join(dossier, o.nom))));
  for (const [i, objet] of t.objets.entries()) {
    assert.equal(sha(fichiers[i]), objet.sha256, "Empreinte du fichier avant toute écriture");
    const manque = await service.storage.from(objet.bucket).download(objet.cle);
    assert.ok(manque.error && !manque.data, "L’objet source est absent dans la nouvelle pile");
  }
  await seConnecter(t.comptes.eleve, false);
  const r = await restaurer(sql, dossier);
  for (const [i, objet] of t.objets.entries()) {
    const bucket = service.storage.from(objet.bucket);
    assert.ifError((await bucket.upload(objet.cle, fichiers[i], { contentType: "application/pdf" })).error);
    const retour = await bucket.download(objet.cle);
    assert.ifError(retour.error);
    assert.equal(sha(Buffer.from(await retour.data.arrayBuffer())), objet.sha256);
  }
  await comparerDroits(t);
  await Promise.all([seConnecter(t.comptes.admin), seConnecter(t.comptes.prof)]);
  const nbClasses = await ligne("select count(*)::int as n from study.classes where organization_id = $1", [t.id]);
  assert.equal(nbClasses.n, 2);
  const resultat = {
    cibleNeuve: true, tablesVerifiees: r.tables.length,
    lignesRestaurees: r.tables.reduce((somme, table) => somme + table.restaure, 0),
    comptesConnectes: 4, classes: nbClasses.n, espacesMatiere: 1, seances: 1, devoirs: 1, fichiersPrives: fichiers.length,
    controlesCroises: true, octetsIdentiques: true, preuveRemiseConservee: true, captureMs: t.captureMs, repriseMs: duree(debut),
  };
  await mkdir("tests/.tmp/rapports", { recursive: true });
  await writeFile(temoignage, JSON.stringify(resultat, null, 2) + "\n");
  console.log(JSON.stringify(resultat));
}

await sql.connect();
try {
  assert.equal((await ligne("select count(*)::int n from study.organizations")).n, 0, "La pile doit être dédiée et vide");
  assert.equal((await ligne("select count(*)::int n from auth.users")).n, 0, "Aucun compte préexistant");
  if (phase === "capturer") await capturer();
  else await reprendre();
} finally {
  await sql.end();
}
