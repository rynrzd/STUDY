/** Démontage du seul terrain synthétique #105, sur la pile locale jetable.
 * Les exercices publiés sont immuables dans l'application. Pour détruire le
 * terrain entier, le garde de suppression est suspendu dans une transaction,
 * puis rétabli. Aucun changement de RLS ni du journal d'audit.
 */
export async function retirerExercicesSynthetiques(sql, organisation) {
  if(process.env.STUDY_ENV_ISOLE!=='1'||process.env.APP_ENV!=='recette'||!['localhost','127.0.0.1'].includes(new URL(process.env.WORKER_DATABASE_URL).hostname))throw Error('Nettoyage réservé à la pile jetable locale');
  await sql.query('begin');
  try {
    await sql.query('alter table study.exercice_versions disable trigger exercice_versions_figee');
    await sql.query('delete from study.carnet_erreurs where organization_id=$1',[organisation]);
    await sql.query('delete from study.tentatives where organization_id=$1',[organisation]);
    await sql.query('delete from study.exercices where organization_id=$1',[organisation]);
    await sql.query('alter table study.exercice_versions enable trigger exercice_versions_figee');
    await sql.query('commit');
  }catch(e){await sql.query('rollback');throw e}
}
