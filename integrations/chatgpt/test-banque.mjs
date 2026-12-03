import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { lireBanque, rechercherChapitres, idExercice, enonce } from './banque.mjs';
import { creerServeur } from './server.mjs';
const banque=lireBanque();
test('export réel, identifiants stables, exercices sans corrigé et filtres',()=>{
  assert.ok(banque.length>24);
  const ids=new Set();
  for(const c of banque)for(const e of c.exercices){
    const id=idExercice(c,e);assert.ok(!ids.has(id));ids.add(id);
    const v=enonce(c,e);assert.equal(v.exercice_id_site,e.id);
    for(const k of ['correction','bonneReponse','reponse','indice','explication'])assert.ok(!(k in v));
  }
  for(const c of banque){
    const r=rechercherChapitres(banque,{matiere:c.matiere,limite:10});
    assert.ok(r.total>0,c.matiere);
    assert.ok(r.resultats.every(x=>x.cleMatiere===c.cleMatiere));
  }
  const r=rechercherChapitres(banque,{requete:'Rotterdam',matiere:'Histoire-géographie',niveau:'premiere',voie:'technologique'});
  assert.equal(r.resultats[0].id,'geo-tech-1-rotterdam');
  assert.equal(rechercherChapitres(banque,{requete:'Rotterdam',matiere:'Mathématiques'}).total,0);
  assert.equal(rechercherChapitres(banque,{requete:'xyznotioninexistante'}).total,0);
  assert.equal(rechercherChapitres(banque,{voie:'professionnelle'}).total,0);
  for(const n of ['seconde','premiere','terminale']) for(const v of ['generale','technologique']){
    const r=rechercherChapitres(banque,{niveau:n,voie:v,limite:10000});
    assert.ok(r.resultats.every(c=>[n,'tous'].includes(c.niveau)&&[v,'toutes'].includes(c.voie)));
  }
});
test('MCP : banque éditoriale réelle, cours, liste, évaluation et refus',async t=>{
  const serveur=creerServeur().listen(0,'127.0.0.1');await once(serveur,'listening');
  const client=new Client({name:'test-banque',version:'1.0.0'});
  t.after(async()=>{await client.close();await new Promise(r=>serveur.close(r))});
  await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:'+serveur.address().port+'/mcp')));
  const call=(name,args)=>client.callTool({name,arguments:args});
  const recherche=await call('rechercher_chapitres',{requete:'Rotterdam',matiere:'Histoire-géographie',niveau:'premiere',voie:'technologique'});
  assert.equal(recherche.structuredContent.resultats[0].id,'geo-tech-1-rotterdam');
  const cours=await call('consulter_cours',{chapitre_id:'geo-tech-1-rotterdam'});
  assert.ok(cours.structuredContent.parties.length);assert.equal(cours.structuredContent.exercices,undefined);
  const liste=await call('lister_exercices',{chapitre_id:'geo-tech-1-rotterdam',limite:1});
  const e=liste.structuredContent.resultats[0];assert.equal(e.exercice_id_site,'rot-1');assert.equal(e.correction,undefined);
  assert.equal(e.reponse,undefined);
  const indice=await call('aider_exercice',{exercice_id:e.id,aide:'indice'});
  assert.ok(indice.structuredContent.indice);assert.equal(indice.structuredContent.reponse,undefined);
  const evaluer=await call('evaluer_reponse',{exercice_id:e.id,reponse:'Aux Pays-Bas'});
  assert.equal(evaluer.structuredContent.statut,'correct');
  const corrige=await call('aider_exercice',{exercice_id:e.id,aide:'corrige'});
  assert.equal(corrige.structuredContent.reponse,'Aux Pays-Bas');
  for(const [requete,matiere] of [['probabilités','Mathématiques'],['électricité','Physique-chimie']]){
    const v=(await call('chercher_exercices',{requete,matiere,limite:3})).structuredContent;
    assert.ok(v.resultats.length,requete);
    assert.ok(v.resultats.every(x=>x.matiere===matiere));
    if(v.catalogue==='demonstration')assert.equal(v.niveau_verifie,false);
  }
  const mauvais=(await call('chercher_exercices',{requete:'probabilités',matiere:'Physique-chimie'})).structuredContent;
  assert.equal(mauvais.resultats.length,0);
  const refus=await call('consulter_cours',{chapitre_id:'classe-privee-fictive'});
  assert.ok(refus.isError);
});
