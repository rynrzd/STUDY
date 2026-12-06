// Real local Supabase + first-party OAuth + actual MCP transport. No mocked API.
import {verifierConsentementEcriture} from './consentement-ecriture.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,openSync,closeSync,rmSync} from 'node:fs';
import {randomBytes,randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {request as httpRequest} from 'node:http';
import {createServer as httpsServer} from 'node:https';
import {once} from 'node:events';
import pg from 'pg';
import {createClient} from '@supabase/supabase-js';
import {chromium} from '../../../../node_modules/playwright-core/index.mjs';
import {Client} from '@modelcontextprotocol/sdk/client/index.js';
import {StreamableHTTPClientTransport} from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import {ouvrirSessionVerifiee} from '../../../../src/lib/authentification.ts';
import {DepotSupabase} from '../../../../src/lib/depot-authentification.ts';
import {chiffrer,lireCles} from '../../../../src/lib/chiffrement.ts';
import {NOM_COOKIE_SESSION} from '../../../../src/lib/session.ts';
import {aleaOAuth,challengePKCE,empreinteOAuth} from '../../../../src/lib/chatgpt-oauth.ts';
import {maProgression} from '../../../../src/lib/v6/progression.ts';
import {ACTEURS,OBJETS} from '../../../../tests/db/harness.mjs';
const root=new URL('../../../../',import.meta.url),tmp=new URL('tests/.tmp/',root);
const out=new URL('docs/chatgpt-plugin/preuves/recette-connectee/',root);mkdirSync(out,{recursive:true});
const origin=process.env.APP_ORIGIN,resource=process.env.CHATGPT_OAUTH_RESOURCE;
assert.equal(process.env.APP_ENV,'recette');
for(const key of ['SUPABASE_URL','WORKER_DATABASE_URL','CHATGPT_OAUTH_DATABASE_URL','APP_ORIGIN','CHATGPT_OAUTH_RESOURCE'])assert.equal(new URL(process.env[key]).hostname,'127.0.0.1',key+' must stay local');
const checks=[],children=[],servers=[],clients=[];
const ok=(name,condition)=>{assert.ok(condition,name);checks.push({controle:name,statut:'reussi'});process.stdout.write('OK '+name+'\n');};
const sql=new pg.Client({connectionString:process.env.WORKER_DATABASE_URL});await sql.connect();
const admin=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const cert={key:readFileSync(process.env.RECETTE_TLS_KEY),cert:readFileSync(process.env.RECETTE_TLS_CERT)};
function launch(file,args,env,name){const fd=openSync(new URL(name+'.log',tmp),'w',0o600);const child=spawn(process.execPath,[file,...args],{cwd:root,env,stdio:['ignore',fd,fd]});closeSync(fd);children.push(child);return child;}
async function proxy(port,target){const s=httpsServer(cert,(req,res)=>{const u=httpRequest({hostname:'127.0.0.1',port:target,path:req.url,method:req.method,headers:{...req.headers,'x-forwarded-proto':'https'}},r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res);});u.on('error',()=>{res.writeHead(502);res.end();});req.pipe(u);});s.listen(port,'127.0.0.1');await once(s,'listening');servers.push(s);}
async function ready(url){for(let i=0;i<30;i++){try{const r=await fetch(url);if(r.status<500)return;}catch{}await new Promise(r=>setTimeout(r,500));}throw Error('Local server not ready');}
async function api(path,token,body){return fetch(origin+'/api/chatgpt/'+path,{method:body?'POST':'GET',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});}
let browser;
try{
 const count=(await sql.query('select count(*)::int as n from study.profiles')).rows[0].n;
 if(count===0)await sql.query(readFileSync(new URL('supabase/seed/seed_recette.sql',root),'utf8'));
 else {
  assert.ok(process.argv.includes('--reprendre'),'Requires a fresh disposable database or explicit --reprendre');
  assert.equal(count,13);assert.equal((await sql.query("select bool_and(professional_email is null or professional_email like '%@exemple-recette.test') as fixture from study.profiles")).rows[0].fixture,true);
 }
 if(!(await sql.query("select to_regnamespace('study_plugin') as schema")).rows[0].schema)await sql.query(readFileSync(new URL('integrations/chatgpt/schema-recette.sql',root),'utf8'));
 const restricted=new URL(process.env.CHATGPT_OAUTH_DATABASE_URL);
 await sql.query('alter role avecstudy_chatgpt login password '+sql.escapeLiteral(restricted.password));
 const limited=new pg.Client({connectionString:restricted.href});await limited.connect();
 try{await assert.rejects(limited.query('select * from study.profiles'));ok('role OAuth sans accès direct aux tables scolaires',true);}finally{await limited.end();}
 launch('node_modules/next/dist/bin/next',['start','--hostname','127.0.0.1','--port','3201'],{...process.env},'plugin-site');
 launch('integrations/chatgpt/server.mjs',[],{PATH:process.env.PATH,PORT:'3202',NODE_EXTRA_CA_CERTS:process.env.RECETTE_TLS_CERT,AVECSTUDY_ENV:'recette',AVECSTUDY_COMPTE_ACTIVE:'1',AVECSTUDY_OAUTH_RESOURCE:resource,AVECSTUDY_OAUTH_ISSUER:origin},'plugin-mcp');
 await proxy(3443,3201);await proxy(3444,3202);await ready(origin+'/connexion');
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const depot=new DepotSupabase();
 async function actor(id,org,login,alias){
  const password=randomBytes(24).toString('base64url');
  const created=await admin.auth.admin.createUser({id,email:alias,password,email_confirm:true});
  if(created.error){assert.ok(process.argv.includes('--reprendre'));const existing=await admin.auth.admin.getUserById(id);assert.equal(existing.data.user?.email,alias);assert.equal((await admin.auth.admin.updateUserById(id,{password,email_confirm:true})).error,null);}
  else assert.equal(created.data.user.id,id);
  await sql.query(`insert into study_prive.auth_aliases(organization_id,profile_id,local_login,alias,kind) select $1,$2,$3,$4,$5 where not exists(select 1 from study_prive.auth_aliases where profile_id=$2)`,[org,id,login,alias,id===ACTEURS.profMartin?'email_professionnel':'alias_technique']);
  const auth=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const signed=await auth.auth.signInWithPassword({email:alias,password});assert.equal(signed.error,null);
  const identite=await depot.resoudreIdentifiant(org===ACTEURS.lyceeA?'TESTA1':'TESTB1',login);assert.ok(identite);assert.equal(identite.profileId,id);
  const ses=await ouvrirSessionVerifiee(identite,{accessToken:signed.data.session.access_token,refreshToken:signed.data.session.refresh_token,expireLe:new Date(signed.data.session.expires_at*1000),niveauAssurance:'aal1'},'personnel',{depot,chiffrer:x=>chiffrer(x,lireCles())});assert.ok(ses?.reussi);
  return {id,org,siteSession:ses.jetonSession,jwt:signed.data.session.access_token,auth};
 }
 const eleve=await actor(ACTEURS.eleveA1Rayan,ACTEURS.lyceeA,'rayan.dupont','a1f4c8e2b9d7f0a3@eleves.exemple-recette.test');
 const autre=await actor(ACTEURS.eleveA2Samir,ACTEURS.lyceeA,'samir.nguyen','e3d9a6c2f7b418e5@eleves.exemple-recette.test');
 const prof=await actor(ACTEURS.profMartin,ACTEURS.lyceeA,'helene.martin','martin.professeur@exemple-recette.test');
 ok('trois comptes fictifs Auth et sessions site réelles',true);
 async function oauth(a,scopes='revision:read revision:write',refuser=false){
  const verifier=aleaOAuth(),state=aleaOAuth();
  const q=new URLSearchParams({response_type:'code',client_id:process.env.CHATGPT_OAUTH_CLIENT_ID,redirect_uri:process.env.CHATGPT_OAUTH_REDIRECT_URI,resource,code_challenge:challengePKCE(verifier),code_challenge_method:'S256',scope:scopes,state});
  const context=await browser.newContext({ignoreHTTPSErrors:true,viewport:a.id===prof.id?{width:1366,height:900}:{width:390,height:844}});
  await context.addCookies([{name:NOM_COOKIE_SESSION,value:a.siteSession,url:origin,secure:true,httpOnly:true,sameSite:'Lax'}]);
  const page=await context.newPage();let callback,resolveCallback;const csp=[];
  const completed=new Promise(r=>{resolveCallback=r;});
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))csp.push(m.text().replace(/https?:\/\/[^\s"']+/g,u=>u.split('?')[0]));});
  // Intercept the POST response before following its external Location. Playwright
  // does not invoke URL routes for subsequent HTTP redirects.
  await page.route(origin+'/app/integrations/chatgpt/autoriser**',async route=>{
   if(route.request().method()!=='POST')return route.continue();
   const response=await route.fetch({maxRedirects:0});
   assert.equal(response.status(),303,'consent POST must redirect');
   callback=new URL(response.headers().location);
   assert.equal(callback.origin,'https://chatgpt.com');
   await route.fulfill({status:200,contentType:'text/html',body:'Retour OAuth de recette intercepté localement.'});resolveCallback();
  });
  await page.route('https://chatgpt.com/**',route=>route.abort());
  const response=await page.goto(origin+'/app/integrations/chatgpt/autoriser?'+q);assert.equal(response.status(),200);
  assert.match(response.headers()['content-security-policy'],/form-action 'self' https:\/\/chatgpt\.com(?:;|$)/);
  await page.getByRole('heading',{name:'Connecter ChatGPT',exact:true}).waitFor();
  await page.screenshot({path:new URL(a.id===prof.id?'consentement-1366.png':'consentement-390.png',out).pathname});
  await page.getByRole('button',{name:refuser?'Refuser':'Autoriser et continuer',exact:true}).click();
  let timer;try{await Promise.race([completed,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Retour OAuth bloqué. '+csp.join(' ')+' Page : '+page.url().split('?')[0])),10000);})]);}catch(e){e.message+=' Texte : '+(await page.locator('body').innerText()).slice(0,1200);throw e;}finally{clearTimeout(timer);}
  assert.ok(callback);assert.equal(callback.searchParams.get('state'),state);assert.equal(callback.searchParams.get('iss'),origin);await context.close();
  if(refuser){assert.equal(callback.searchParams.get('error'),'access_denied');return null;}
  const params=new URLSearchParams({grant_type:'authorization_code',client_id:process.env.CHATGPT_OAUTH_CLIENT_ID,redirect_uri:process.env.CHATGPT_OAUTH_REDIRECT_URI,resource,code:callback.searchParams.get('code'),code_verifier:verifier});
  const wrong=new URLSearchParams(params);wrong.set('code_verifier',aleaOAuth());
  assert.equal((await fetch(origin+'/api/chatgpt/token',{method:'POST',body:wrong})).status,400);
  const token=await fetch(origin+'/api/chatgpt/token',{method:'POST',body:params});assert.equal(token.status,200);const data=await token.json();assert.ok(data.access_token);assert.ok(data.expires_in>0);
  assert.equal((await fetch(origin+'/api/chatgpt/token',{method:'POST',body:params})).status,400);
  return data.access_token;
 }
 await oauth(eleve,'revision:read',true);ok('consentement refusé sans jeton',true);
 const token=await oauth(eleve),tokenAutre=await oauth(autre),tokenProf=await oauth(prof),lecture=await oauth(eleve,'revision:read');
 ok('OAuth PKCE S256, consentement navigateur, mauvais verifier et rejeu du code refusés',true);
 const p=await (await api('profil',token)).json();ok('profil élève et droit de synchronisation',p.roles.includes('eleve')&&p.synchronisation===true&&!('nom' in p));
 const pp=await (await api('profil',tokenProf)).json();ok('profil professeur en lecture seule',pp.roles.includes('professeur')&&pp.synchronisation===false);
 const call=async(t,name,args={})=>{const c=new Client({name:'recette-reelle-103',version:'1'});clients.push(c);await c.connect(new StreamableHTTPClientTransport(new URL(resource),t?{requestInit:{headers:{Authorization:'Bearer '+t}}}:{}));return c.callTool({name,arguments:args});};
 const guest=await call(null,'demarrer_revision',{requete:'trigonométrie'});ok('invité réel sans OAuth et sans stockage',guest.structuredContent.resultats[0].provenance==='editorial_avecstudy');
 const e=await call(token,'demarrer_revision',{requete:'pourcentages'});const x=e.structuredContent.resultats[0];assert.ok(x?.choix);
 const tentativa={origine:'editorial',client_id:randomUUID(),chapitre_id:x.chapitre_id,exercice_id:x.exercice_id_site,reponse:x.choix[0]};
 const carte=await call(token,'ouvrir_carte_exercice',{exercice_id:x.id});
 await verifierConsentementEcriture({browser,carte,call:(name,args)=>call(token,name,args),
   compter:async()=>(await sql.query('select count(*)::int as n from study_plugin.editorial_tentatives where profile_id=$1',[eleve.id])).rows[0].n});
 ok('carte connectée : zéro écriture avant validation, une seule après le clic explicite',true);
 const before=(await sql.query('select count(*)::int as n from study_plugin.editorial_tentatives')).rows[0].n;
 const [a,b]=await Promise.all([call(token,'enregistrer_tentative',tentativa),call(token,'enregistrer_tentative',tentativa)]);
 ok('validation MCP réellement synchronisée, concurrence idempotente',a.structuredContent?.synchronise===true&&b.structuredContent?.synchronise===true);
 const after=(await sql.query('select count(*)::int as n from study_plugin.editorial_tentatives')).rows[0].n;ok('une seule tentative éditoriale réelle en base',after===before+1);
 async function historique(acteur){
  const contexte=await browser.newContext({ignoreHTTPSErrors:true});
  try{
   await contexte.addCookies([{name:NOM_COOKIE_SESSION,value:acteur.siteSession,url:origin,secure:true,httpOnly:true,sameSite:'Lax'}]);
   const page=await contexte.newPage();
   assert.equal((await page.goto(origin+'/app/integrations/chatgpt')).status(),200);
   await page.getByRole('heading',{name:'Historique des exercices éditoriaux',exact:true}).waitFor();
   return await page.locator('section').filter({has:page.getByRole('heading',{name:'Historique des exercices éditoriaux',exact:true})}).innerText();
  }finally{await contexte.close();}
 }
 ok('tentative MCP retrouvée dans l’interface AvecStudy', (await historique(eleve)).includes(x.titre));
 ok('historique éditorial invisible à l’autre élève', !(await historique(autre)).includes(x.titre));
 ok('portée lecture ne permet pas de synchroniser',(await api('tentative',lecture,tentativa)).status===401);
 ok('professeur ne peut pas enregistrer au nom d’un élève',(await api('tentative',tokenProf,tentativa)).status===403);
 const retrait=await fetch(origin+'/app/integrations/chatgpt/gerer',{
   method:'POST',redirect:'manual',headers:{Origin:origin,Cookie:NOM_COOKIE_SESSION+'='+prof.siteSession},
   body:new URLSearchParams({decision:'revoquer'}),
 });
 assert.equal(retrait.status,303);
 ok('retrait explicite du professeur limité à sa session',(await api('profil',tokenProf)).status===401&&(await api('profil',token)).status===200);
 const school=createClient(process.env.SUPABASE_URL,process.env.SUPABASE_PUBLISHABLE_KEY,{db:{schema:'study'},auth:{persistSession:false,autoRefreshToken:false},global:{headers:{Authorization:'Bearer '+prof.jwt}}});
 async function insert(table,data){const r=await school.from(table).insert(data).select('id').single();assert.equal(r.error,null,table);return r.data.id;}
 const notion=await insert('notions',{organization_id:ACTEURS.lyceeA,teaching_space_id:OBJETS.espaceMathsA1,label:'Recette plugin : proportion',created_by:prof.id});
 const exercise=await insert('exercices',{organization_id:ACTEURS.lyceeA,teaching_space_id:OBJETS.espaceMathsA1,notion_id:notion,created_by:prof.id});
 const version=await insert('exercice_versions',{organization_id:ACTEURS.lyceeA,exercice_id:exercise,kind:'qcm',enonce:'Recette fictive : 2 + 2 ?',choix:['3','4'],created_by:prof.id});
 const correction=await school.from('exercice_corriges').insert({organization_id:ACTEURS.lyceeA,exercice_version_id:version,bonne_reponse:{index:1},explication:'2 + 2 = 4.',indice:'Additionne deux paires.'});assert.equal(correction.error,null);
 const brouillon=await (await api('revisions',token)).json();
 ok('brouillon du professeur absent des révisions de l’élève',!brouillon.resultats.some(e=>e.version_id===version));
 assert.equal((await school.rpc('exercice_publier',{p_version:version})).error,null);
 const revisions=await (await api('revisions',token)).json();ok('exercice scolaire publié accessible à sa classe',revisions.resultats.some(e=>e.version_id===version));
 const otherRevisions=await (await api('revisions',tokenAutre)).json();ok('aucune fuite dans les révisions d’une autre classe',!otherRevisions.resultats.some(e=>e.version_id===version));
 const tentative={origine:'scolaire',client_id:randomUUID(),version,reponse:{index:1}};
 const denied=await api('tentative',tokenAutre,tentative);ok('écriture directe interclasse refusée',denied.status===403);
 const saved=await call(token,'enregistrer_tentative',tentative);ok('tentative scolaire synchronisée via RPC réelle',saved.structuredContent?.synchronise===true&&saved.structuredContent?.statut==='correct');
 const retry=await call(token,'enregistrer_tentative',tentative);ok('rejeu scolaire sans doublon',retry.structuredContent?.rejouee===true);
 const n=(await sql.query('select count(*)::int as n from study.tentatives where profile_id=$1 and client_attempt_id=$2',[eleve.id,tentative.client_id])).rows[0].n;ok('une seule tentative scolaire retrouvée en base',n===1);
 const progression=await maProgression(eleve.jwt,eleve.id);
 const suivi=progression?.flatMap(m=>m.notions).find(n=>n.id===notion);
 ok('tentative MCP intégrée à la progression scolaire standard',suivi?.tentativesRecentes===1&&suivi.reussitesRecentes===1);
 const avantExpiration=await api('profil',lecture);assert.equal(avantExpiration.status,200);
 assert.equal((await sql.query("update study_plugin.oauth_tokens set expires_at=now()-interval '1 second' where hash=$1",[empreinteOAuth(lecture)])).rowCount,1);
 ok('jeton OAuth expiré refusé, autre jeton de la session encore valide',(await api('profil',lecture)).status===401&&(await api('profil',token)).status===200);
 assert.equal((await api('profil',tokenAutre)).status,200);
 assert.equal((await sql.query("update study_prive.sessions set idle_expires_at=now()-interval '1 second' where token_sha256=decode($1,'hex')",[empreinteOAuth(autre.siteSession)])).rowCount,1);
 ok('session AvecStudy inactive expirée, jeton OAuth encore valide refusé',(await api('profil',tokenAutre)).status===401);
 await sql.query("update study.organization_memberships set account_state='suspendu' where profile_id=$1",[eleve.id]);ok('suspension relue immédiatement',(await api('profil',token)).status===401);
 await sql.query("update study.organization_memberships set account_state='actif' where profile_id=$1",[eleve.id]);
 await depot.revoquerSession(empreinteOAuth(eleve.siteSession),'recette-plugin');ok('révocation du site invalide OAuth',(await api('profil',token)).status===401);
 ok('invité toujours utilisable après révocation',!(await call(null,'ouvrir_avecstudy')).isError);
 rmSync(new URL('echec.json',out),{force:true});
 const report={date:new Date().toISOString(),environnement:'Supabase local réel, données entièrement fictives',callback:'intercepté localement : pas une installation ChatGPT',tls:'certificat local ; vérification Node active, contexte navigateur de recette accepte ce certificat',checks};writeFileSync(new URL('rapport.json',out),JSON.stringify(report,null,2)+'\n');
}catch(e){writeFileSync(new URL('echec.json',out),JSON.stringify({date:new Date().toISOString(),checks,erreur:e.message},null,2)+'\n');throw e;
}finally{
 for(const c of clients)await c.close().catch(()=>{});if(browser)await browser.close();
 for(const s of servers)await new Promise(r=>s.close(r));for(const c of children)c.kill('SIGTERM');await sql.end();
}
