import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import pg from "pg";

const url = new URL(process.env.BANC_POSTGRES ?? "");
assert.equal(process.env.STUDY_ENV_ISOLE, "1");
assert.equal(url.protocol, "postgresql:");
assert.equal(url.hostname, "127.0.0.1");
assert.equal(url.pathname, "/study_multi");
const pool = new pg.Pool({ connectionString: url.href, max: 20, statement_timeout: 15_000 });

const ecole = "aaaaaaaa-0000-4000-8000-000000000001";
const cours = "aaaaaaaa-4444-4000-8000-000000000001";
const prof = "aaaaaaaa-1111-4000-8000-000000000002";
const eleve = "aaaaaaaa-2222-4000-8000-000000000001";

async function agir(role, acteur, instruction, paramètres) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    await client.query(role === "professeur" ? "set local role authenticated" : "set local role service_role");
    if (acteur) {
      await client.query("select set_config('request.jwt.claims', $1, true)",
        [JSON.stringify({ sub: acteur, role: "authenticated", aal: "aal2" })]);
    }
    const résultat = await client.query(instruction, paramètres);
    await client.query("commit");
    return résultat.rows[0];
  } catch (erreur) {
    await client.query("rollback");
    throw erreur;
  } finally {
    client.release();
  }
}

async function mesurer(nom, nombre, tâche) {
  const départ = performance.now();
  const résultats = await Promise.all(Array.from({ length: nombre }, async (_, rang) => {
    const début = performance.now();
    const valeur = await tâche(rang);
    return { valeur, ms: performance.now() - début };
  }));
  const temps = résultats.map(r => r.ms).sort((a, b) => a - b);
  console.log(JSON.stringify({ nom, requêtes: nombre, succès: résultats.length,
    p95Ms: Number(temps[Math.ceil(nombre * .95) - 1].toFixed(2)),
    totalMs: Number((performance.now() - départ).toFixed(2)) }));
  return résultats.map(r => r.valeur);
}

try {
  const organisations = await pool.query("select slug from study.organizations where slug not like 'banc-multi-%' order by slug");
  if (organisations.rowCount === 0) {
    await pool.query(await readFile(new URL("../../supabase/seed/seed_recette.sql", import.meta.url), "utf8"));
  } else {
    assert.deepEqual(organisations.rows.map(r => r.slug), ["lycee-des-tests-a", "lycee-des-tests-b"]);
  }

  const { rows: [devoir] } = await pool.query(`
    insert into study.assignments (organization_id, teaching_space_id, title, state,
      due_at, created_by, submission_mode, allow_replacement)
    values ($1,$2,'Devoir concurrent fictif','brouillon',now()+interval '1 day',$3,'numerique',true)
    returning id`, [ecole, cours, prof]);

  const publier = () => agir("professeur", prof, "select study.devoir_publier_revision($1) as titre", [devoir.id]);
  const publications = await mesurer("publications de la même version", 40, publier);
  assert.ok(publications.every(r => r.titre === "Devoir concurrent fictif"));
  const { rows: [publication] } = await pool.query(`
    select a.state, count(r.profile_id)::int as destinataires
    from study.assignments a join study.assignment_recipients r on r.assignment_id=a.id
    where a.id=$1 group by a.id`, [devoir.id]);
  assert.deepEqual(publication, { state: "publiee", destinataires: 3 });

  const fichier = async () => (await pool.query(`
    insert into study.files (organization_id,owner_id,display_name,storage_key,
      mime_detected,byte_size,state,attached_kind,attached_id)
    values ($1,$2,'Copie fictive.pdf',$3,'application/pdf',11,'disponible','copie',$4)
    returning id`, [ecole, eleve, `${ecole}/${devoir.id}/${randomUUID()}`, devoir.id])).rows[0].id;
  const remise = (id, clé) => agir("service", null,
    "select * from study.devoir_remettre($1,$2,$3,$4)", [eleve, devoir.id, id, clé]);

  const premierFichier = await fichier();
  const clé = randomUUID();
  const rejeux = await mesurer("même remise et même clé", 40, () => remise(premierFichier, clé));
  assert.equal(new Set(rejeux.map(r => r.version_id)).size, 1);
  assert.ok(rejeux.every(r => r.numero === 1));

  const fichiers = await Promise.all(Array.from({ length: 40 }, fichier));
  const versions = await mesurer("remises distinctes pour le même élève", fichiers.length,
    rang => remise(fichiers[rang], randomUUID()));
  assert.deepEqual(versions.map(r => r.numero).sort((a, b) => a - b),
    fichiers.map((_, rang) => rang + 2));
  const { rows: [final] } = await pool.query(`
    select count(distinct s.id)::int as copies, max(s.submitted_count) as remises,
      count(v.id)::int as versions
    from study.submissions s join study.submission_versions v on v.submission_id=s.id
    where s.assignment_id=$1`, [devoir.id]);
  assert.deepEqual(final, { copies: 1, remises: 41, versions: 41 });

  await assert.rejects(agir("professeur", prof,
    "update study.assignments set state='brouillon', published_at=null where id=$1", [devoir.id]),
  { code: "23514", message: "DEVOIR_DEJA_REMIS" });
  console.log(JSON.stringify({ ...final, destinataires: publication.destinataires, dépublicationRefusée: true }));
} finally {
  await pool.end();
}
