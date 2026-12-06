import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { accueil,demarrer,poursuivre,difficultes } from './revision.mjs';
import { lireBanque } from './banque.mjs';
import { creerServeur } from './server.mjs';
const banque=lireBanque();
test('accueil filtré sans compte, sans matière incompatible',()=>{
  const a=accueil(banque,{niveau:'seconde',voie:'generale'});
  assert.equal(a.message,'Quelle matière veux-tu réviser ?');
  assert.ok(a.matieres.includes('Mathématiques'));
  assert.ok(!a.matieres.includes('Philosophie'));
  assert.deepEqual(accueil(banque,{voie:'professionnelle'}).matieres,[]);
});
test('séance réelle, contexte stable, progression et épuisement honnête',()=>{
  for(const requete of ['maths','trigonométrie','dérivation','Rotterdam','NSI','espagnol']){
    const r=demarrer(banque,{requete});assert.ok(r.resultats.length,requete);
    const seen=new Set(),c=banque.find(c=>c.id===r.contexte.chapitre_id);
    let x=r;
    for(let i=0;i<c.exercices.length+1;i++){
      const e=x.resultats[0];if(!e)break;
      assert.equal(e.provenance,'editorial_avecstudy');assert.ok(!seen.has(e.id));seen.add(e.id);
      assert.equal(e.correction,undefined);assert.equal(e.bonneReponse,undefined);
      x=poursuivre(banque,{exercice_id:e.id,action:'suivant',exclus:[...seen]});
    }
    assert.equal(seen.size,c.exercices.length);assert.equal(x.resultats.length,0);
  }
  const a=demarrer(banque,{requete:'trigonométrie',difficulte:'Découvrir'});
  assert.equal(demarrer(banque,{requete:'trigonométrie'}).contexte.difficulte,'Découvrir');
  const b=poursuivre(banque,{exercice_id:a.contexte.exercice_id,action:'plus_difficile',niveau:'premiere',voie:'generale'});
  assert.equal(b.contexte.chapitre_id,a.contexte.chapitre_id);
  assert.equal(b.contexte.niveau,'premiere');assert.equal(b.contexte.voie,'generale');
  assert.ok(difficultes.indexOf(b.resultats[0].difficulte)>difficultes.indexOf(a.resultats[0].difficulte));
  assert.deepEqual(demarrer(banque,{requete:'notionabsentexyz'}).resultats,[]);
  assert.deepEqual(poursuivre(banque,{exercice_id:'prive',action:'suivant'}).resultats,[]);
});
test('transport natif : accueil, exercice direct, indice seul, suite et cours',async t=>{
  const server=creerServeur().listen(0,'127.0.0.1');await once(server,'listening');
  const client=new Client({name:'recette',version:'1'});
  t.after(async()=>{await client.close();await new Promise(r=>server.close(r));});
  await client.connect(new StreamableHTTPClientTransport(new URL('http://127.0.0.1:'+server.address().port+'/mcp')));
  const call=async(name,args={})=>(await client.callTool({name,arguments:args})).structuredContent;
  assert.equal((await call('ouvrir_avecstudy')).vue,'accueil');
  const moteur = await client.callTool({name:'demarrer_revision',arguments:{requete:'MCC',serie:'STI2D',niveau:'premiere',format:'calcul'}});
  const [exercice] = moteur.structuredContent.resultats;
  assert.equal(exercice.chapitre_id,'atelier-mcc');
  assert.equal(exercice.format,'calcul');
  assert.ok(moteur.content.every(c => !c.text?.includes(exercice.question)));
  const r=await call('demarrer_revision',{requete:'trigonométrie'});
  assert.equal(r.resultats.length,1);
  const indice=await call('aider_exercice',{exercice_id:r.contexte.exercice_id,aide:'indice'});
  assert.ok(indice.indice);assert.equal(indice.explication,undefined);assert.equal(indice.reponse,undefined);
  const next=await call('poursuivre_revision',{exercice_id:r.contexte.exercice_id,action:'suivant',exclus:r.contexte.exclus});
  assert.notEqual(next.contexte.exercice_id,r.contexte.exercice_id);
  const chapters=await call('rechercher_chapitres',{requete:'dérivation'});
  const cours=await call('consulter_cours',{chapitre_id:chapters.resultats[0].id});assert.equal(cours.vue,'cours');assert.ok(cours.parties.length);
  const tools=(await client.listTools()).tools;
  assert.deepEqual(tools.filter(t=>t._meta?.ui?.resourceUri||t._meta?.['openai/outputTemplate']).map(t=>t.name),['ouvrir_carte_exercice']);
  assert.equal(tools.find(t=>t.name==='ouvrir_carte_exercice')._meta.ui.resourceUri,'ui://avecstudy/revision-v2.html');
  const carte=await client.callTool({name:'ouvrir_carte_exercice',arguments:{exercice_id:next.contexte.exercice_id,exclus:next.contexte.exclus}});
  assert.equal(carte.structuredContent.presentation,'carte_interactive');
  assert.deepEqual(carte.structuredContent.resultats,next.resultats);
  assert.deepEqual(carte.structuredContent.contexte.exclus,next.contexte.exclus);
  assert.ok(carte.content.every(c=>!c.text?.includes(next.resultats[0].question)));
  for(const [format,attendu] of [['qcm','choix'],['calcul','calcul'],['redaction','redaction']]){
    const chapitre=banque.find(c=>c.exercices.some(e=>e.type===format));
    const r=await call('demarrer_revision',{requete:chapitre.matiere,matiere:chapitre.matiere,format});
    assert.equal(r.resultats[0].format,attendu);
    assert.equal(r.presentation,undefined);
  }
});
