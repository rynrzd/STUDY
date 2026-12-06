import pg from 'pg';import{randomBytes}from'node:crypto';import{readFile,readdir,writeFile,mkdir}from'node:fs/promises';
if(process.env.STUDY_ENV_ISOLE!=='1'||process.env.APP_ENV!=='recette'||new URL(process.env.WORKER_DATABASE_URL).hostname!=='127.0.0.1')throw Error('Base locale jetable obligatoire');
const admin=new pg.Client({connectionString:process.env.WORKER_DATABASE_URL});await admin.connect();
const nom=`study105_perf_${randomBytes(4).toString('hex')}`;await admin.query(`create database ${nom}`);
const url=new URL(process.env.WORKER_DATABASE_URL);url.pathname=`/${nom}`;const db=new pg.Client({connectionString:url.href});await db.connect();
try {
 for(const f of(await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort())await db.query(await readFile(`supabase/migrations/${f}`,'utf8'));
 await db.query(await readFile('supabase/seed/seed_recette.sql','utf8'));
 const org='aaaaaaaa-0000-4000-8000-000000000001',prof='aaaaaaaa-1111-4000-8000-000000000002',eleve='aaaaaaaa-2222-4000-8000-000000000002';
 const espaces=(await db.query('select id from study.teaching_spaces where organization_id=$1 limit 1',[org])).rows;
 const e=(await db.query('insert into study.exercices(organization_id,teaching_space_id,created_by) values($1,$2,$3) returning id',[org,espaces[0].id,prof])).rows[0].id;
 const v=(await db.query("insert into study.exercice_versions(organization_id,exercice_id,kind,enonce,choix,created_by,published_at) values($1,$2,'qcm','Question fictive',$4::jsonb,$3,now()) returning id",[org,e,prof,JSON.stringify(['a','b'])])).rows[0].id;
 await db.query(`insert into study.tentatives(organization_id,profile_id,exercice_version_id,session_id,reponse,correct,client_attempt_id,created_at)
 select $1,$2,$3,md5((n%1000)::text)::uuid,'{"index":0}',true,gen_random_uuid(),now()-n*interval '1 minute' from generate_series(1,50000)n`,[org,eleve,v]);
 await db.query('drop index if exists study.tentatives_session_version_idx');
 await db.query('analyze study.tentatives');
 const requete='select id,client_attempt_id from study.tentatives where profile_id=$1 and session_id=md5(\'1\')::uuid and exercice_version_id=$2 limit 1';
 const mesurer=async()=>{const cas=[];for(const [nom,q] of [['existante',requete],['nouvelle',requete.replace("md5('1')","md5('nouvelle-seance-absente')")]]){for(let i=0;i<3;i++)await db.query(q,[eleve,v]);const plans=[];for(let i=0;i<40;i++)plans.push((await db.query('explain(analyze,buffers,format json) '+q,[eleve,v])).rows[0]['QUERY PLAN'][0]);cas.push({nom,plans,p95Ms:plans.map(p=>p['Execution Time']).sort((a,b)=>a-b)[37]})}return cas};
 const avant=await mesurer();
 await db.query('create index tentatives_session_version_idx on study.tentatives(profile_id,session_id,exercice_version_id) where session_id is not null');
 await db.query('analyze study.tentatives');const apres=await mesurer();
 // Le second index sert au compteur exact et au dernier essai par version.
 await db.query('drop index study.tentatives_version_recente_idx');
 const metadata='select count(*),max(created_at) from study.tentatives where profile_id=$1 and exercice_version_id=$2 and created_at<=now()';
 const mesurerMetadata=async()=>{
  const cas=[];for(const [nom,id]of [['presente',v],['absente','ffffffff-ffff-4fff-8fff-ffffffffffff']]){
   for(let i=0;i<3;i++)await db.query(metadata,[eleve,id]);
   const plans=[];for(let i=0;i<40;i++)plans.push((await db.query('explain(analyze,buffers,format json) '+metadata,[eleve,id])).rows[0]['QUERY PLAN'][0]);
   cas.push({nom,plans,p95Ms:plans.map(p=>p['Execution Time']).sort((a,b)=>a-b)[37]});
  }return cas;
 };
 const metaAvant=await mesurerMetadata();
 await db.query('create index tentatives_version_recente_idx on study.tentatives(profile_id,exercice_version_id,created_at desc)');
 await db.query('analyze study.tentatives');const metaApres=await mesurerMetadata();
 await writeFile('docs/pedagogie-adaptative/preuves/explain-pagination.json',JSON.stringify({date:new Date().toISOString(),lignes:50000,requete:metadata,role:'proprietaire du banc, plans de la requête ; les autorisations sont testées séparément',avant:metaAvant,apres:metaApres},null,2)+'\n');
 console.log(JSON.stringify({pagination:{avant:metaAvant.map(({nom,p95Ms})=>({nom,p95Ms})),apres:metaApres.map(({nom,p95Ms})=>({nom,p95Ms}))}}));
 await mkdir('docs/pedagogie-adaptative/preuves',{recursive:true});
 await writeFile('docs/pedagogie-adaptative/preuves/explain.json',JSON.stringify({date:new Date().toISOString(),postgres:(await db.query('show server_version')).rows[0].server_version,lignes:50000,requete,avant,apres},null,2)+'\n');
 console.log(JSON.stringify({lignes:50000,avant:avant.map(({nom,p95Ms})=>({nom,p95Ms})),apres:apres.map(({nom,p95Ms})=>({nom,p95Ms}))}));
} finally {await db.end();await admin.query(`drop database ${nom}`);await admin.end()}
