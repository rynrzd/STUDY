import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import catalogue from './catalogue.json' with { type: 'json' };
import { creerServeur } from './server.mjs';

test('catalogue : exercices publics identifiables et énoncés autonomes', () => {
  assert.equal(new Set(catalogue.map(x => x.id)).size, catalogue.length);
  assert.ok(catalogue.find(x => x.contexte?.includes('10 Ω')));
  assert.ok(catalogue.find(x => x.contexte?.includes('100 J')));
});
test('protocole MCP de bout en bout', async (t) => {
  const serveur = creerServeur().listen(0,'127.0.0.1');
  await once(serveur,'listening');
  const url = new URL('http://127.0.0.1:'+serveur.address().port+'/mcp');
  const client = new Client({name:'avecstudy-test',version:'1.0.0'});
  t.after(async () => { await client.close(); await new Promise((resolve) => serveur.close(resolve)); });
  await client.connect(new StreamableHTTPClientTransport(url));
  const appeler = (name, args) => client.callTool({name,arguments:args});
  const outils = (await client.listTools()).tools;
  assert.deepEqual(outils.map(x => x.name).sort(), ['aider_exercice','chercher_exercices','construire_session_revision','demarrer_revision','evaluer_reponse','ouvrir_avecstudy','poursuivre_revision','revision_invite']);
  assert.ok(outils.every(x => x.annotations.readOnlyHint && !x.annotations.destructiveHint));
  const trigo = await appeler('chercher_exercices',{requete:'Trigonométrie en maths'});
  assert.equal(trigo.structuredContent.resultats.length,1);
  const exercice = trigo.structuredContent.resultats[0];
  assert.equal(exercice.titre,'Trigonométrie');
  assert.equal(exercice.reponse,undefined);
  assert.equal(exercice.explication,undefined);
  assert.equal(exercice.indice,undefined);
  assert.equal(exercice.source,'https://avecstudy.fr/');
  const indice = await appeler('aider_exercice',{exercice_id:exercice.id,aide:'indice'});
  assert.ok(indice.structuredContent.indice);
  assert.equal(indice.structuredContent.reponse,undefined);
  const corrige = await appeler('aider_exercice',{exercice_id:exercice.id,aide:'corrige'});
  assert.equal(corrige.structuredContent.reponse,'Cosinus');
  for (const requete of ['rotterdam','!!!','classe privée fictive','français grammaire Première propositions subordonnées négation interrogation','maths dérivation','maths électricité']) {
    const r = await appeler('chercher_exercices',{requete});
    assert.deepEqual(r.structuredContent.resultats, []);
  }
  const maths = await appeler('chercher_exercices',{requete:'mathématiques Première STI2D probabilités'});
  assert.equal(maths.structuredContent.resultats[0].id,'mathematiques--probabilites');
  assert.equal(maths.structuredContent.niveau_verifie,false);
  assert.equal(maths.structuredContent.catalogue,'demonstration');
  const physique = await appeler('chercher_exercices',{requete:'Physique chimie Première STI2D électricité énergie'});
  assert.equal(physique.structuredContent.resultats[0].id,'physique-chimie--electricite');
  const sti2d = await appeler('chercher_exercices',{requete:'STI2D',limite:1});
  assert.equal(sti2d.structuredContent.resultats.length,1);
  assert.equal(sti2d.structuredContent.resultats[0].matiere,'STI2D');
  const session = await appeler('construire_session_revision',{requete:'maths',limite:3});
  assert.equal(session.structuredContent.nombre,3);
  assert.equal(new Set(session.structuredContent.resultats.map(x=>x.id)).size,3);
  assert.ok(session.structuredContent.resultats.every(x=>!('reponse' in x)));
  for (const x of catalogue) {
    const evaluation=await appeler('evaluer_reponse',{exercice_id:x.id,reponse:x.reponse,...(x.unite?{unite:x.unite}:{})});
    assert.equal(evaluation.structuredContent.statut,'correct',x.id);
    assert.equal(evaluation.structuredContent.reponse,undefined);
  }
  for(const [reponse,unite,statut] of [['2,0','V','correct'],['4/2','V','correct'],['3','V','incorrect'],['2','A','unite_a_verifier'],['2/0','V','format_invalide']]){
    const r=await appeler('evaluer_reponse',{exercice_id:'physique-chimie--electricite',reponse,unite});
    assert.equal(r.structuredContent.statut,statut);
  }
  const accueil=await appeler('ouvrir_avecstudy',{});
  assert.equal(accueil.structuredContent.message,'Quelle matière veux-tu réviser ?');
  assert.equal(accueil.structuredContent.connexion_disponible,false);
  const invite=await appeler('revision_invite',{niveau:'Première',filiere:'STI2D',matiere:'probabilités'});
  assert.equal(invite.structuredContent.profil_persistant,false);
  assert.equal(invite.structuredContent.niveau_verifie,false);
  assert.equal(invite.structuredContent.resultats[0].id,'mathematiques--probabilites');
  const invalide=await appeler('revision_invite',{niveau:'invalide',filiere:'STI2D',matiere:'maths'});
  assert.ok(invalide.isError);
  const resource=await client.readResource({uri:'ui://avecstudy/revision-v2.html'});
  assert.equal(resource.contents[0].mimeType,'text/html;profile=mcp-app');
  assert.match(resource.contents[0].text,/Commencer à réviser/);
  assert.doesNotMatch(resource.contents[0].text,/Retrouve ton espace de travail/);
  const erreur = await appeler('aider_exercice',{exercice_id:'inconnu',aide:'corrige'});
  assert.ok(erreur.isError);
  const requeteMalFormee = await appeler('chercher_exercices',{requete:'maths',limite:100});
  assert.ok(requeteMalFormee.isError);
  assert.equal((await fetch(url)).status,405);
  assert.equal((await fetch(url,{method:'POST',headers:{Origin:'https://example.com'}})).status,403);
});
