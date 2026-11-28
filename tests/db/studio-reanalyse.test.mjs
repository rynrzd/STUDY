import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { ACTEURS, baseDeTest, enTantQue } from "./harness.mjs";

test("relancer trois fois le même original réinitialise le bail et les essais du job", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  const organisation = ACTEURS.lyceeA;
  const proprietaire = ACTEURS.profMartin;
  const doc = (await db.query(
    "insert into study.studio_documents (organization_id, owner_id, title, state) values ($1, $2, 'Ancien PDF', 'a_verifier') returning id",
    [organisation, proprietaire],
  )).rows[0].id;
  const fichier = (await db.query(
    "insert into study.files (organization_id, owner_id, display_name, storage_key, bucket, byte_size, taille_annoncee, state, reserved_by, reserved_at, attached_kind, attached_id) " +
      "values ($1, $2, 'cours.pdf', $3, 'course-materials', 0, 1024, 'reserve', $2, now(), 'support_seance', $4) returning id",
    [organisation, proprietaire, `${organisation}/${doc}/${randomUUID()}`, doc],
  )).rows[0].id;

  await db.exec("set role service_role;");
  const appeler = () => db.query("select study.programmer_import_cours($1, $2, $3) as job", [organisation, doc, fichier]);
  try {
    const premier = (await appeler()).rows[0].job;
    await db.query("update study_prive.jobs set attempts = 3, state = 'abandonne', locked_until = now(), finished_at = now() where id = $1", [premier]);
    const second = (await appeler()).rows[0].job;
    assert.equal(second, premier, "le travail est idempotent : pas de doublon");
    const { rows } = await db.query("select attempts, state, locked_until, finished_at from study_prive.jobs where id = $1", [premier]);
    assert.equal(rows[0].attempts, 0, "une nouvelle conversion dispose de trois vrais essais");
    assert.equal(rows[0].state, "en_attente");
    assert.equal(rows[0].locked_until, null);
    assert.equal(rows[0].finished_at, null);
  } finally {
    await db.exec("reset role;");
  }

  await assert.rejects(
    () => enTantQue(db, proprietaire, () => db.query("select study.programmer_import_cours($1, $2, $3)", [organisation, doc, fichier])),
    /permission denied/i,
    "un professeur ne peut pas programmer directement des travaux privilégiés",
  );
});
