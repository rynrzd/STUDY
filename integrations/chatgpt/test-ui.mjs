import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '../../node_modules/playwright-core/index.mjs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { creerServeur } from './server.mjs';
const html=readFileSync(new URL('./ui.generated.html',import.meta.url),'utf8');
// A test host implements the published MCP Apps bridge. Tools use the real local MCP transport.
// This is deliberately not labelled as an installation or an OAuth flow in ChatGPT.
const host=`<!doctype html><meta charset="utf-8"><style>body{margin:0}iframe{width:100%;height:100vh;border:0}</style><iframe src="/widget" title="AvecStudy"></iframe><script>
const frame=document.querySelector('iframe');window.calls=[];window.modelContexts=[];
window.addEventListener('message',async e=>{
 if(e.source!==frame.contentWindow||e.data?.jsonrpc!=='2.0')return;
 const {id,method,params}=e.data;
 const notify=(method,params)=>frame.contentWindow.postMessage({jsonrpc:'2.0',method,params},location.origin);
 const reply=result=>frame.contentWindow.postMessage({jsonrpc:'2.0',id,result},location.origin);
 if(method==='ui/initialize')reply({protocolVersion:'2026-01-26',hostInfo:{name:'AvecStudy test host',version:'1'},hostCapabilities:{serverTools:{},updateModelContext:{}},hostContext:{theme:new URLSearchParams(location.search).get('theme')||'light',displayMode:'inline'}});
 else if(method==='ui/notifications/initialized'){
   const direct=new URLSearchParams(location.search).has('direct');
   const call=(name,arguments_)=>fetch('/call',{method:'POST',body:JSON.stringify({name,arguments:arguments_})}).then(r=>r.json());
   const preferences={niveau:'premiere',voie:'generale'};
   let r;
   if(direct){
     r=await call('demarrer_revision',{requete:'trigonométrie',...preferences});
   }else r=await call('ouvrir_avecstudy',preferences);
   notify('ui/notifications/tool-input',{arguments:{}});notify('ui/notifications/tool-result',r);
 }else if(method==='tools/call'){
   window.calls.push(params);
   const r=await fetch('/call',{method:'POST',body:JSON.stringify(params)}).then(r=>r.json());reply(r);
 }else if(method==='ui/update-model-context'){window.modelContexts.push(params);reply({});}
 else if(id!==undefined)reply({});
});
window.showResult=r=>frame.contentWindow.postMessage({jsonrpc:'2.0',method:'ui/notifications/tool-result',params:r},location.origin);
</script>`;
test('MCP App réel dans un hôte de test : mobile/PC, thèmes, indice, correction, progression, contexte et cours',async t=>{
 const mcp=creerServeur().listen(0,'127.0.0.1');await once(mcp,'listening');
 const client=new Client({name:'ui-recette',version:'1'});
 await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:'+mcp.address().port+'/mcp')));
 const web=createServer(async(req,res)=>{
  if(req.url==='/widget')return res.writeHead(200,{'content-type':'text/html'}).end(html);
  if(req.url==='/call'){try{let body='';for await(const chunk of req)body+=chunk;const result=await client.callTool(JSON.parse(body));return res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify(result));}catch{return res.writeHead(500).end('{}');}}
  res.writeHead(200,{'content-type':'text/html'}).end(host);
 }).listen(0,'127.0.0.1');await once(web,'listening');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH??'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 t.after(async()=>{await browser.close();await client.close();await Promise.all([new Promise(r=>web.close(r)),new Promise(r=>mcp.close(r))]);});
 const folder=new URL('../../docs/chatgpt-plugin/preuves/',import.meta.url);mkdirSync(folder,{recursive:true});
 const checks=[];
 for(const width of [320,390,768,1440])for(const theme of ['light','dark']){
  const page=await browser.newPage({viewport:{width,height:1000},colorScheme:theme});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+web.address().port+'/?theme='+theme);
  const f=page.frameLocator('iframe');await f.getByRole('heading',{name:'Quelle matière veux-tu réviser ?'}).waitFor();
  assert.equal(await f.getByText('Connecte-toi à AvecStudy',{exact:true}).count(),0);
  await f.getByLabel('Ou choisis une notion').fill('trigonométrie');
  await f.getByRole('button',{name:'Commencer à réviser'}).click();
  await f.getByRole('heading',{name:/Trigonométrie/}).waitFor();
  const question=await f.locator('.question').innerText();
  assert.equal(await f.locator('.feedback').innerText(),'');
  await f.getByRole('button',{name:'Indice',exact:true}).click();
  await f.getByText('Un indice',{exact:true}).waitFor();
  assert.equal(await f.locator('.question').innerText(),question);
  const last=await page.evaluate(()=>window.calls.at(-1));assert.equal(last.name,'aider_exercice');assert.equal(last.arguments.aide,'indice');
  await f.getByRole('radio').first().check();
  await f.getByRole('button',{name:'Valider',exact:true}).click();
  await page.waitForFunction(()=>window.calls.at(-1)?.name==='evaluer_reponse'&&window.calls.at(-1)?.arguments.avec_corrige===true);
  await f.locator('.feedback p').filter({hasText:/cosinus|sinus|tangente/i}).waitFor();
  assert.ok((await f.locator('.feedback').innerText()).length>40);
  await page.screenshot({path:new URL('exercice-'+width+'-'+theme+'.png',folder).pathname,fullPage:true});
  await f.getByRole('button',{name:'Plus difficile',exact:true}).click();
  await f.getByRole('textbox',{name:'Ta réponse'}).waitFor();
  assert.notEqual(await f.locator('.question').innerText(),question);
  const context=await page.evaluate(()=>window.modelContexts.at(-1));assert.ok(context.structuredContent.avecstudy.exercice_id);assert.equal(context.structuredContent.avecstudy.niveau,'premiere');assert.equal(context.structuredContent.avecstudy.voie,'generale');assert.equal(context.structuredContent.avecstudy.reponse,undefined);
  const harder=await f.locator('.question').innerText();
  await f.getByRole('button',{name:'Exercice suivant →'}).click();
  await page.waitForFunction(()=>window.calls.at(-1)?.arguments.action==='suivant');
  await f.locator('.question').filter({hasNotText:harder}).waitFor();
  assert.equal(await f.locator('.question').count(),1);
  const metrics=await f.locator('body').evaluate(e=>({scroll:e.scrollWidth,width:e.clientWidth}));assert.ok(metrics.scroll<=metrics.width,'horizontal overflow '+width);
  const style=await f.locator('html').getAttribute('data-theme');assert.equal(style,theme);
  assert.deepEqual(errors,[]);
  checks.push({width,theme,overflow:false,errors,actions:['Indice','Valider','Plus difficile','Exercice suivant'],bridge:'MCP Apps 2026-01-26'});
  await page.close();
 }
 const direct=await browser.newPage();await direct.goto('http://127.0.0.1:'+web.address().port+'/?direct');
 const df=direct.frameLocator('iframe');await df.locator('.question').waitFor();await df.getByRole('button',{name:'Plus difficile',exact:true}).click();await df.getByRole('textbox',{name:'Ta réponse'}).waitFor();
 await df.getByRole('textbox',{name:'Ta réponse'}).fill('Mon raisonnement déjà saisi');
 await direct.evaluate(()=>window.showResult({structuredContent:{connexion_compte:'connecte',roles:['eleve'],synchronisation:true}}));
 await df.getByRole('button',{name:'Valider et enregistrer',exact:true}).waitFor();
 assert.equal(await df.getByRole('textbox',{name:'Ta réponse'}).inputValue(),'Mon raisonnement déjà saisi');
 const continuation=await direct.evaluate(()=>window.calls.at(-1));assert.equal(continuation.arguments.niveau,'premiere');assert.equal(continuation.arguments.voie,'generale');
 await direct.evaluate(()=>window.showResult({structuredContent:{vue:'exercice',resultats:[{id:'identifiant-scolaire-fictif',origine:'scolaire',question:'Question fictive',source:'https://example.test/'}]}}));
 await df.getByText('Question fictive',{exact:true}).waitFor();
 await df.getByRole('button',{name:'Valider',exact:true}).waitFor();
 assert.equal(await df.locator('footer a').count(),0);
 assert.equal(await direct.evaluate(()=>JSON.stringify(window.modelContexts).includes('identifiant-scolaire-fictif')),false);
 await direct.close();
 const formule=await browser.newPage({viewport:{width:320,height:800},colorScheme:'dark'});
 await formule.goto('http://127.0.0.1:'+web.address().port+'/?direct&theme=dark');
 const ff=formule.frameLocator('iframe');await ff.locator('.question').waitFor();
 await formule.evaluate(question=>window.showResult({structuredContent:{vue:'exercice',resultats:[{titre:'Calcul',format:'calcul',id:'essai-formule',question}]}}),'Calcule $\\frac{1}{2}+x^2$.');
 await ff.locator('.question math').waitFor();
 assert.equal(await ff.locator('.question math mfrac').count(),1);
 await ff.getByRole('textbox',{name:'Ta réponse'}).waitFor();
 const texte='<b>Expression littérale</b>';
 await formule.evaluate(question=>window.showResult({structuredContent:{vue:'exercice',resultats:[{titre:'Texte',question}]}}),texte);
 await ff.getByText(texte,{exact:true}).waitFor();
 assert.equal(await ff.locator('.question b').count(),0);
 await ff.locator('body').evaluate(async()=>{
   window.postMessage({jsonrpc:'2.0',method:'ui/notifications/tool-result',params:{structuredContent:{vue:'accueil'}}},location.origin);
   await new Promise(resolve=>window.addEventListener('message',()=>setTimeout(resolve,0),{once:true}));
 });
 assert.equal(await ff.locator('.question').innerText(),texte);
 await formule.close();
 const page=await browser.newPage();await page.goto('http://127.0.0.1:'+web.address().port);
 const f=page.frameLocator('iframe');await f.getByRole('heading',{name:'Quelle matière veux-tu réviser ?'}).waitFor();
 const chapters=(await client.callTool({name:'rechercher_chapitres',arguments:{requete:'dérivation'}})).structuredContent;
 const lesson=await client.callTool({name:'consulter_cours',arguments:{chapitre_id:chapters.resultats[0].id}});
 await page.evaluate(r=>window.showResult(r),lesson);await f.getByRole('heading',{name:/Dérivation/}).first().waitFor();
 await f.getByRole('button',{name:'M’entraîner'}).click();await f.locator('.question').waitFor();
 await page.close();
 writeFileSync(new URL('ui-resultats.json',folder),JSON.stringify({host:'simulé selon le protocole officiel, outils MCP locaux réels',checks,cours:true},null,2));
});
