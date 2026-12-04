import { test } from "node:test";
import assert from "node:assert/strict";
import { ACTEURS, OBJETS, baseDeTest, doitEchouer, enTantQue } from "./harness.mjs";

test("la lecture groupée de navigation conserve les résultats et le cloisonnement", async (t) => {
  const db = await baseDeTest();
  t.after(() => db.close());
  await db.query("insert into study.preferences_notifications (profile_id,copies_locales) values ($1,true)", [ACTEURS.eleveA1Rayan]);
  await db.query(`insert into study.nouveautes (organization_id, profile_id, genre, objet)
    values ($1,$2,'devoir_publie',gen_random_uuid())`, [ACTEURS.lyceeA, ACTEURS.eleveA1Rayan]);

  const resultats = [];
  for (const id of [ACTEURS.eleveA1Rayan, ACTEURS.eleveB, ACTEURS.profMartin]) {
    const groupe = await enTantQue(db, id, async () => {
      const { rows: [resume] } = await db.query("select * from study.contexte_navigation()");
      const { rows: contextes } = await db.query("select * from study.mes_contextes() order by libelle, classe, role");
      const { rows: [{ n }] } = await db.query("select count(*) as n from study.nouveautes where lu_le is null");
      const { rows: salons } = await db.query("select non_lus from study.mes_salons()");
      const { rows: [prefs] } = await db.query("select copies_locales from study.preferences_notifications");
      assert.deepEqual(resume.contextes, contextes);
      assert.equal(Number(resume.notifications), Number(n));
      assert.equal(Number(resume.messages), salons.reduce((total, salon) => total + salon.non_lus, 0));
      assert.equal(resume.copies_locales, prefs?.copies_locales ?? false);
      return resume;
    });
    resultats.push(groupe);
  }
  assert.equal(resultats[0].copies_locales, true);
  assert.equal(resultats[1].copies_locales, false);
  assert.equal(Number(resultats[0].notifications), 1);
  assert.equal(Number(resultats[1].notifications), 0);
  assert.ok(resultats[0].contextes.some((c) => c.classe === OBJETS.classeA1));
  assert.ok(resultats[1].contextes.every((c) => c.organisation === ACTEURS.lyceeB));
  await db.exec("set role anon");
  try { assert.equal((await doitEchouer(() => db.query("select * from study.contexte_navigation()"))).code, "42501"); }
  finally { await db.exec("reset role"); }
});
