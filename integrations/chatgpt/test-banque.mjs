import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { lireBanque, empreinteBanque, rechercherChapitres, idExercice, enonce } from './banque.mjs';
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
  const call=async(name,args)=>{
    const params={name,arguments:args};
    try{return await client.callTool(params);}
    catch(error){
      if(error.code!==429)throw error;
      await new Promise(resolve=>setTimeout(resolve,1000));
      return client.callTool(params);
    }
  };
  assert.equal((await call('ouvrir_avecstudy',{}))._meta?.catalogue_version,empreinteBanque(banque));
  const recherche=await call('rechercher_chapitres',{requete:'Rotterdam',matiere:'Histoire-géographie',niveau:'premiere',voie:'technologique'});
  assert.equal(recherche.structuredContent.resultats[0].id,'geo-tech-1-rotterdam');
  const cours=await call('consulter_cours',{chapitre_id:'geo-tech-1-rotterdam'});
  assert.ok(cours.structuredContent.parties.length);assert.equal(cours.structuredContent.exercices,undefined);
  const liste=await call('lister_exercices',{chapitre_id:'geo-tech-1-rotterdam',limite:1});
  const e=liste._meta.widget.resultats[0];assert.equal(e.exercice_id_site,'rot-1');assert.equal(e.correction,undefined);
  assert.equal(e.reponse,undefined);
  const indice=await call('aider_exercice',{exercice_id:e.id,aide:'indice'});
  assert.ok(indice.structuredContent.indice);assert.equal(indice.structuredContent.reponse,undefined);
  const evaluer=await call('evaluer_reponse',{exercice_id:e.id,reponse:'Aux Pays-Bas'});
  assert.equal(evaluer.structuredContent.statut,'correct');
  assert.equal(evaluer.structuredContent.explication,undefined);
  const corrige=await call('aider_exercice',{exercice_id:e.id,aide:'corrige'});
  assert.equal(corrige.structuredContent.reponse,'Aux Pays-Bas');
  const invalide=(await call('evaluer_reponse',{exercice_id:e.id,reponse:'Choix absent',avec_corrige:true})).structuredContent;
  assert.equal(invalide.statut,'format_invalide');
  assert.equal(invalide.explication,undefined);
  assert.equal(invalide.reponse,undefined);
  const validation=(await call('evaluer_reponse',{exercice_id:e.id,reponse:'Aux Pays-Bas',avec_corrige:true})).structuredContent;
  assert.equal(validation.statut,'correct');
  assert.equal(validation.reponse,corrige.structuredContent.reponse);
  assert.equal(validation.explication,corrige.structuredContent.explication);
  for(const [requete,matiere] of [['pourcentages','Mathématiques'],['puissance','Physique-chimie']]){
    const v=(await call('chercher_exercices',{requete,matiere,limite:3}))._meta.widget;
    assert.ok(v.resultats.length,requete);
    assert.ok(v.resultats.every(x=>x.matiere===matiere));
    assert.equal(v.catalogue,'editorial');
  }
  const mauvais=(await call('chercher_exercices',{requete:'probabilités',matiere:'Physique-chimie'}))._meta.widget;
  assert.equal(mauvais.resultats.length,0);
  const filtres={requete:'mathématiques',matiere:'Mathématiques',difficulte:'Appliquer'};
  const rechercheExercices=async args=>(await call('chercher_exercices',{...filtres,...args}))._meta.widget;
  const ensemble=await rechercheExercices({limite:4});
  const page=await rechercheExercices({limite:2});
  const suivante=await rechercheExercices({limite:2,curseur:page.prochain_curseur});
  assert.equal(page.prochain_curseur,2);
  assert.equal(page.total,suivante.total);
  assert.deepEqual([...page.resultats,...suivante.resultats],ensemble.resultats);
  assert.equal(new Set(ensemble.resultats.map(e=>e.id)).size,4);
  assert.ok(ensemble.resultats.every(e=>e.difficulte==='Appliquer'&&!('correction' in e)));
  const fin=await rechercheExercices({curseur:page.total});
  assert.deepEqual(fin.resultats,[]);
  assert.equal(fin.prochain_curseur,null);
  const refus=await call('consulter_cours',{chapitre_id:'classe-privee-fictive'});
  assert.ok(refus.isError);
  assert.ok((await call('aider_exercice',{exercice_id:'mathematiques--probabilites',aide:'indice'})).isError);
  const qcm=banque.flatMap(c=>c.exercices.filter(e=>e.type==='qcm').map(e=>({id:idExercice(c,e),e})));
  for(let i=0;i<qcm.length;i+=8){
    await Promise.all(qcm.slice(i,i+8).map(async ({id,e})=>{
      const bonne=e.choix[e.bonneReponse];
      const mauvaise=e.choix.find(v=>v!==bonne);
      const [correct,incorrect]=await Promise.all([bonne,mauvaise].map(reponse=>call('evaluer_reponse',{exercice_id:id,reponse})));
      assert.equal(correct.structuredContent.statut,'correct',id);
      assert.equal(incorrect.structuredContent.statut,'incorrect',id);
      assert.equal(correct.structuredContent.reponse,undefined,id);
      assert.equal(incorrect.structuredContent.explication,undefined,id);
    }));
  }
  t.diagnostic(`${qcm.length} QCM contrôlés avec une réponse correcte et une réponse incorrecte`);
});

test('les ateliers des 32 matières sont accessibles avec leurs filtres et leurs dix activités', () => {
  const ateliers = banque.filter(c => c.id.startsWith('atelier-'));
  assert.equal(new Set(ateliers.map(c => c.cleMatiere)).size, 32);
  assert.equal(ateliers.length, 32);
  const enonces = new Set();
  for (const c of ateliers) {
    const r = rechercherChapitres(banque, {requete: c.titre, matiere: c.matiere, niveau: c.niveau});
    assert.equal(r.resultats[0]?.id, c.id, c.titre);
    assert.equal(c.exercices.length, 10);
    for (const e of c.exercices) {
      assert.ok(!enonces.has(e.enonce), e.enonce);
      enonces.add(e.enonce);
    }
  }
  for (const requete of ['MCC', 'mcc en technologie en 1ère STI2D', 'force contre électromotrice']) {
    assert.equal(rechercherChapitres(banque,{requete}).resultats[0]?.id, 'atelier-mcc', requete);
  }
  assert.equal(rechercherChapitres(banque,{requete:'trigonometrie',matiere:'maths'}).resultats[0]?.id,'maths-trigonometrie');
  assert.equal(rechercherChapitres(banque,{requete:'MCC',matiere:'Français'}).total,0);
});

test('Première STI2D : les formulations courtes ouvrent le bon chapitre', () => {
  for (const [requete, id] of [
    ['sujet B', 'fr-tech-1-contraction-essai'],
    ['essai français', 'fr-tech-1-contraction-essai'],
    ['contraction de texte', 'fr-tech-1-contraction-essai'],
    ['fréquences', 'maths-1-tableaux'],
    ['tableau croisé', 'maths-1-tableaux'],
    ['inequation', 'maths-1-inequations'],
    ['transistor LED', 'sti2d-1-transistor'],
    ['chaîne d’information', 'sti2d-1-chaine-information'],
    ['qcm de proba', 'maths-1-probas-conditionnelles'],
    ['période et fréquence', 'pc-periode-frequence'],
  ]) {
    const { resultats } = rechercherChapitres(banque, { requete, niveau: 'premiere', serie: 'STI2D' });
    assert.equal(resultats[0]?.id, id, requete);
  }
});
