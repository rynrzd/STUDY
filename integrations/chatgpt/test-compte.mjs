import test from 'node:test';
import assert from 'node:assert/strict';
import { configCompte,protectedMetadata,appelerCompte,bearer,authChallenge,security } from './compte.mjs';
const env={AVECSTUDY_ENV:'recette',AVECSTUDY_COMPTE_ACTIVE:'1',AVECSTUDY_OAUTH_RESOURCE:'https://plugin.test/mcp',AVECSTUDY_OAUTH_ISSUER:'https://site.test'};
const c=configCompte(env), token='a'.repeat(43);
test('resource metadata, scope and disabled production',()=>{
  assert.equal(configCompte({...env,AVECSTUDY_ENV:'production'}),null);
  assert.throws(()=>configCompte({...env,AVECSTUDY_OAUTH_ISSUER:'https://avecstudy.fr'}));
  assert.equal(protectedMetadata(c).resource,env.AVECSTUDY_OAUTH_RESOURCE);
  assert.deepEqual(security('revision:read revision:write').securitySchemes[0].scopes,['revision:read','revision:write']);
  assert.equal(bearer({headers:{authorization:'Bearer '+token}}),token);
  assert.equal(bearer({headers:{authorization:'Bearer fake.jwt.token'}}),null);
  assert.match(authChallenge(c,'revision:read')._meta['mcp/www_authenticate'][0],/resource_metadata=/);
});
test('private API uses only fixed HTTPS routes and propagates confirmed result',async()=>{
  assert.deepEqual(await appelerCompte(c,null,'profil'),{status:401});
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
