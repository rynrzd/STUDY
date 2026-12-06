import test from 'node:test';
import assert from 'node:assert/strict';
import { configCompte,protectedMetadata,appelerCompte,bearer,authChallenge,security } from './compte.mjs';
const env={AVECSTUDY_ENV:'recette',AVECSTUDY_COMPTE_ACTIVE:'1',AVECSTUDY_OAUTH_RESOURCE:'https://plugin.test/mcp',AVECSTUDY_OAUTH_ISSUER:'https://site.test'};
const c=configCompte(env), token='a'.repeat(43);
test('resource metadata, scope and disabled production',()=>{
  assert.equal(configCompte({...env,AVECSTUDY_ENV:'production'}),null);
  assert.equal(configCompte({...env,VERCEL_ENV:'production'}),null);
  assert.throws(()=>configCompte({...env,AVECSTUDY_OAUTH_ISSUER:'https://avecstudy.fr'}));
  assert.equal(protectedMetadata(c).resource,env.AVECSTUDY_OAUTH_RESOURCE);
  assert.deepEqual(security('revision:read revision:write').securitySchemes[0].scopes,['revision:read','revision:write']);
  assert.equal(bearer({headers:{authorization:'Bearer '+token}}),token);
  assert.equal(bearer({headers:{authorization:'Bearer fake.jwt.token'}}),null);
  assert.match(authChallenge(c,'revision:read')._meta['mcp/www_authenticate'][0],/resource_metadata=/);
});
test('private API uses only fixed HTTPS routes and propagates confirmed result',async()=>{
  assert.deepEqual(await appelerCompte(c,null,'profil'),{status:401});
  let cancelled=false;
  const oversized=new ReadableStream({
    pull(controller){controller.enqueue(new Uint8Array(50001));},
    cancel(){cancelled=true;}
  });
  await assert.rejects(appelerCompte(c,token,'profil',null,async()=>new Response(oversized)),/trop longue/);
  assert.equal(cancelled,true);
  await assert.rejects(appelerCompte(c,token,'constructor',null,()=>assert.fail()),/Action interdite/);
  const body={origine:'scolaire',client_id:'fictif',reponse:{index:1}};
  const r=await appelerCompte(c,token,'tentative',body,async(url,init)=>{
    assert.equal(url.href,'https://site.test/api/chatgpt/tentative');
    assert.equal(init.redirect,'error');assert.equal(init.method,'POST');
    assert.equal(init.headers.Authorization,'Bearer '+token);
    assert.deepEqual(JSON.parse(init.body),body);
    return Response.json({synchronise:true,statut:'correct'});
  });
  assert.deepEqual(r,{status:200,data:{synchronise:true,statut:'correct'}});
  await assert.rejects(appelerCompte(c,token,'https://evil.test',null,()=>{throw Error('must not fetch')}));
  assert.deepEqual(await appelerCompte(c,token,'profil',null,async()=>new Response(null,{status:401})),{status:401});
});

test('real MCP transport: anonymous challenge, authenticated read and write, denied response',async()=>{
  const {once}=await import('node:events');
  const {Client}=await import('@modelcontextprotocol/sdk/client/index.js');
  const {StreamableHTTPClientTransport}=await import('@modelcontextprotocol/sdk/client/streamableHttp.js');
  const {creerServeur}=await import('./server.mjs');
  const ancien=Object.fromEntries(Object.keys(env).map(k=>[k,process.env[k]]));
  Object.assign(process.env,env);
  const fetchOriginal=globalThis.fetch;
  let writes=0;
  globalThis.fetch=async(input,init)=>{
    const u=new URL(input instanceof Request?input.url:String(input));
    if(u.hostname!=='site.test')return fetchOriginal(input,init);
    const professeur=init.headers.Authorization==='Bearer '+'b'.repeat(43);
    if(init.headers.Authorization!=='Bearer '+token&&!professeur)return new Response(null,{status:401});
    if(professeur&&u.pathname.endsWith('/profil'))return Response.json({roles:['professeur'],matieres:[{matiere:'Mathématiques'}],synchronisation:false});
    if(professeur&&u.pathname.endsWith('/tentative'))return new Response(null,{status:403});
    if(u.pathname.endsWith('/profil'))return Response.json({roles:['eleve'],matieres:[{matiere:'Mathématiques',chapitre:'Trigonométrie'}],synchronisation:true});
    if(u.pathname.endsWith('/revisions'))return Response.json({resultats:[{id:'00000000-0000-4000-8000-000000000001',version_id:'00000000-0000-4000-8000-000000000001',question:'2 + 2 ?',choix:['3','4'],format:'choix',origine:'scolaire'}],catalogue:'scolaire'});
    if(u.pathname.endsWith('/tentative')){writes++;return Response.json({synchronise:true,statut:'correct'});}
    return new Response(null,{status:404});
  };
  const serveur=creerServeur().listen(0,'127.0.0.1');await once(serveur,'listening');
  const url=new URL('http://127.0.0.1:'+serveur.address().port+'/mcp');
  const anonyme=new Client({name:'guest',version:'1'}),connecte=new Client({name:'student',version:'1'}),prof=new Client({name:'teacher',version:'1'});
  try{
    await anonyme.connect(new StreamableHTTPClientTransport(url));
    const unknown=await anonyme.callTool({name:'ouvrir_avecstudy',arguments:{champ_inconnu:true}});
    assert.equal(unknown.isError,true);
    const home=await anonyme.callTool({name:'ouvrir_avecstudy',arguments:{}});assert.equal(home.isError,undefined);assert.equal(home.structuredContent.vue,'accueil');
    const challenge=await anonyme.callTool({name:'connecter_compte',arguments:{}});
    assert.ok(challenge.isError);assert.ok(challenge._meta['mcp/www_authenticate']);
    const meta=await fetch(new URL('/.well-known/oauth-protected-resource',url));assert.equal(meta.status,200);
    assert.equal((await meta.json()).resource,env.AVECSTUDY_OAUTH_RESOURCE);
    const prive=await anonyme.callTool({name:'mes_revisions',arguments:{}});assert.ok(prive.isError);
    await connecte.connect(new StreamableHTTPClientTransport(url,{requestInit:{headers:{Authorization:'Bearer '+token}}}));
    const exercice=await connecte.callTool({name:'demarrer_revision',arguments:{requete:'trigonométrie',niveau:'premiere',voie:'generale'}});
    assert.equal(exercice.structuredContent.compte.synchronisation,true);assert.equal(exercice.structuredContent.compte.roles[0],'eleve');
    assert.equal(JSON.stringify(exercice).includes(token),false);
    const compte=await connecte.callTool({name:'connecter_compte',arguments:{}});assert.equal(compte.structuredContent.connexion_compte,'connecte');
    assert.equal(compte.structuredContent.synchronisation,true);
    const rev=await connecte.callTool({name:'mes_revisions',arguments:{}});assert.equal(rev.structuredContent.resultats[0].question,'2 + 2 ?');
    const carteArguments={exercice_id:rev.structuredContent.resultats[0].version_id};
    const cartePrivee=await anonyme.callTool({name:'ouvrir_carte_exercice',arguments:carteArguments});
    assert.ok(cartePrivee.isError);
    assert.ok(!JSON.stringify(cartePrivee).includes('2 + 2 ?'));
    const carte=await connecte.callTool({name:'ouvrir_carte_exercice',arguments:carteArguments});
    assert.equal(carte.structuredContent.resultats[0].version_id,carteArguments.exercice_id);
    assert.equal(carte.structuredContent.compte.synchronisation,true);
    assert.equal(carte.structuredContent.presentation,'carte_interactive');
    const tentative=await connecte.callTool({name:'enregistrer_tentative',arguments:{origine:'scolaire',version:'00000000-0000-4000-8000-000000000001',client_id:'00000000-0000-4000-8000-000000000002',reponse:{index:1}}});
    assert.equal(tentative.structuredContent.synchronise,true);assert.equal(writes,1);
    await prof.connect(new StreamableHTTPClientTransport(url,{requestInit:{headers:{Authorization:'Bearer '+'b'.repeat(43)}}}));
    const lectureProf=await prof.callTool({name:'demarrer_revision',arguments:{requete:'trigonométrie'}});
    assert.equal(lectureProf.structuredContent.compte.synchronisation,false);
    assert.deepEqual(lectureProf.structuredContent.compte.roles,['professeur']);
    const interdit=await prof.callTool({name:'enregistrer_tentative',arguments:{origine:'editorial',chapitre_id:'maths-proportion',exercice_id:'prop-1',client_id:'00000000-0000-4000-8000-000000000003',reponse:'40 %'}});
    assert.equal(interdit.isError,true);assert.equal(writes,1);
    const tools=await connecte.listTools();
    const write=tools.tools.find(t=>t.name==='enregistrer_tentative');
    assert.deepEqual(write._meta.ui.visibility,['app']);
    assert.equal(write._meta['openai/visibility'],'private');
    assert.equal(tools.tools.find(t=>t.name==='enregistrer_tentative').annotations.readOnlyHint,false);
    assert.equal(JSON.stringify(compte).includes(token),false);
  }finally{
    await Promise.all([anonyme.close(),connecte.close(),prof.close()]);await new Promise(r=>serveur.close(r));
    globalThis.fetch=fetchOriginal;
    for(const [k,v] of Object.entries(ancien))if(v===undefined)delete process.env[k];else process.env[k]=v;
  }
});

test('budget du serveur borné et renouvelé avec le temps',async()=>{
  const {budgetRequetes}=await import('./api/mcp.mjs');
  let now=0;
  const admettre=budgetRequetes(2,1,()=>now);
  assert.deepEqual([admettre(),admettre(),admettre()],[true,true,false]);
  now=999;assert.equal(admettre(),false);
  now=1000;assert.equal(admettre(),true);
  now=10000;assert.deepEqual([admettre(),admettre(),admettre()],[true,true,false]);
});
