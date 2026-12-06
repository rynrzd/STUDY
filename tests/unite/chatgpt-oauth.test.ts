import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { configChatGPT, lireDemande, signerDemande, verifierDemande, approuver, echangerCode, empreinteOAuth, challengePKCE, aleaOAuth, metadataOAuth } from "../../src/lib/chatgpt-oauth.ts";
import { DepotOAuthSQL } from "../../src/lib/chatgpt-oauth-depot.ts";
import { estEchangeChatGPT, corpsLimite, cspRetourChatGPT } from "../../src/lib/chatgpt-frontiere.ts";
const env={APP_ENV:"recette",AVECSTUDY_CHATGPT_OAUTH:"1",APP_ORIGIN:"https://site.test",CHATGPT_OAUTH_RESOURCE:"https://plugin.test/mcp",CHATGPT_OAUTH_REDIRECT_URI:"https://chatgpt.com/connector/callback",CHATGPT_OAUTH_CLIENT_ID:"recipe",CHATGPT_OAUTH_SIGNING_KEY:Buffer.alloc(32,7).toString("base64")};
const c=configChatGPT(env)!;
const verifier=aleaOAuth(),session=empreinteOAuth("session fictive");
const p=new URLSearchParams({response_type:"code",client_id:c.clientId,redirect_uri:c.redirectUri,resource:c.resource,code_challenge:challengePKCE(verifier),code_challenge_method:"S256",state:"etat-fictif",scope:"revision:read revision:write"});
const demande=lireDemande(c,p)!;
test("configuration, PKCE, client, resource, redirect and signed consent",()=>{
  assert.equal(configChatGPT({...env,APP_ENV:"production"}),null);
  assert.throws(()=>configChatGPT({...env,APP_ORIGIN:"https://avecstudy.fr"}));
  assert.equal(configChatGPT({...env,VERCEL_ENV:"production"}),null);
  assert.throws(()=>configChatGPT({...env,CHATGPT_OAUTH_RESOURCE:"https://avecstudy.fr/mcp"}));
  assert.throws(()=>configChatGPT({...env,CHATGPT_OAUTH_REDIRECT_URI:"https://chatgpt.com:8443/callback"}));
  for (const name of ["state","code_challenge","resource","redirect_uri"]) {
    const absent=new URLSearchParams(p);absent.delete(name);assert.equal(lireDemande(c,absent),null);
    const repeated=new URLSearchParams(p);repeated.append(name,p.get(name)!);assert.equal(lireDemande(c,repeated),null);
  }
  assert.equal(metadataOAuth(c).issuer,c.issuer);
  assert.deepEqual(demande.scopes,["revision:read","revision:write"]);
  for(const [k,v] of [["redirect_uri","https://evil.test"],["client_id","wrong"],["resource","https://evil.test/mcp"],["code_challenge_method","plain"],["scope","admin"]]){
    const q=new URLSearchParams(p);q.set(k!,v!);assert.equal(lireDemande(c,q),null);
  }
  const dupe=new URLSearchParams(p);dupe.append("client_id",c.clientId);assert.equal(lireDemande(c,dupe),null);
  const t=signerDemande(c,demande,session);
  assert.ok(verifierDemande(c,t,session));assert.equal(verifierDemande(c,t,empreinteOAuth("autre")),null);
  assert.equal(verifierDemande(c,t+"a",session),null);assert.equal(verifierDemande(c,t,session,Date.now()+301000),null);
});
test("atomic SQL grants, PKCE, replay, scope, expiry and revocation",async()=>{
  const db=new PGlite();
  try{
    await db.exec(await readFile(new URL("../../integrations/chatgpt/schema-recette.sql",import.meta.url),"utf8"));
    await db.exec("create role test_visiteur nologin; set role test_visiteur;");
    await assert.rejects(db.query("select * from study_plugin.oauth_codes"));
    await assert.rejects(db.query("select * from study_plugin.editorial_tentatives"));
    await db.exec("reset role; set role avecstudy_chatgpt;");
    const depot=new DepotOAuthSQL({
      query:(sql,params)=>db.query<Record<string,unknown>>(sql,params),
      transaction:action=>db.transaction(tx=>action({query:(sql,params)=>tx.query<Record<string,unknown>>(sql,params)})),
    });
    const ticket=signerDemande(c,demande,session),url=await approuver(c,depot,ticket,session);assert.ok(url);
    assert.equal(url.searchParams.get("state"),demande.state);assert.equal(url.origin,"https://chatgpt.com");
    assert.equal(await approuver(c,depot,ticket,session),null);
    const q=new URLSearchParams({grant_type:"authorization_code",client_id:c.clientId,redirect_uri:c.redirectUri,resource:c.resource,code:url.searchParams.get("code")!,code_verifier:verifier});
    const faux=new URLSearchParams(q);faux.set("code_verifier",aleaOAuth());assert.equal(await echangerCode(c,depot,faux),null);
    const [a,b]=await Promise.all([echangerCode(c,depot,q),echangerCode(c,depot,q)]);
    assert.equal(Number(Boolean(a))+Number(Boolean(b)),1);const token=a??b;assert.ok(token);
    const hash=empreinteOAuth(token.access_token);assert.ok(await depot.lire(hash,c,new Date()));
    assert.equal(await depot.lire(hash,{...c,resource:"https://other.test/mcp"},new Date()),null);
    assert.equal(await depot.lire(hash,c,new Date(Date.now()+3601000)),null);
    const pending=await approuver(c,depot,signerDemande(c,demande,session),session);
    assert.ok(pending);
    await depot.revoquer(session);assert.equal(await depot.lire(hash,c,new Date()),null);
    q.set("code",pending.searchParams.get("code")!);
    assert.equal(await echangerCode(c,depot,q),null);
  }finally{await db.close();}
});
test("server back-channel exemption cannot be used with browser credentials or elsewhere",async()=>{
  const e={APP_ENV:"recette",AVECSTUDY_CHATGPT_OAUTH:"1"};
  assert.ok(estEchangeChatGPT("/api/chatgpt/token","POST",new Headers(),e));
  assert.ok(estEchangeChatGPT("/api/chatgpt/tentative","POST",new Headers(),e));
  for(const h of ["cookie","origin","referer","sec-fetch-site"])assert.equal(estEchangeChatGPT("/api/chatgpt/token","POST",new Headers({[h]:"x"}),e),false);
  assert.equal(estEchangeChatGPT("/api/v1/travaux","POST",new Headers(),e),false);
  assert.equal(estEchangeChatGPT("/api/chatgpt/token","POST",new Headers(),{...e,APP_ENV:"production"}),false);
  assert.equal(await corpsLimite(new Request("https://site.test",{method:"POST",body:"abc"}),3),"abc");
  await assert.rejects(corpsLimite(new Request("https://site.test",{method:"POST",body:"abcd"}),3));
});

test("consent form may redirect only to ChatGPT, only on the enabled recipe route",()=>{
  const policy="default-src 'self'; form-action 'self'; frame-ancestors 'none'";
  const path="/app/integrations/chatgpt/autoriser";
  assert.equal(cspRetourChatGPT(policy,path,env),"default-src 'self'; form-action 'self' https://chatgpt.com; frame-ancestors 'none'");
  for(const other of ["/connexion","/app/reviser","/app/integrations/chatgpt/autoriser/autre"])
    assert.equal(cspRetourChatGPT(policy,other,env),policy);
  for(const uri of ["https://evil.test/callback","http://chatgpt.com/callback","https://chatgpt.com.evil.test/callback","https://user:pass@chatgpt.com/callback","https://chatgpt.com:8443/callback"])
    assert.equal(cspRetourChatGPT(policy,path,{...env,CHATGPT_OAUTH_REDIRECT_URI:uri}),policy);
  assert.equal(cspRetourChatGPT(policy,path,{...env,APP_ENV:"production"}),policy);
  assert.equal(cspRetourChatGPT(policy,path,{...env,AVECSTUDY_CHATGPT_OAUTH:"0"}),policy);
});

test("une production Vercel ferme les trois points d'entrée même avec les variables de recette", () => {
  const production = { ...env, VERCEL_ENV: "production" };
  assert.equal(configChatGPT(production), null);
  assert.equal(estEchangeChatGPT("/api/chatgpt/token", "POST", new Headers(), production), false);
  assert.equal(cspRetourChatGPT("form-action 'self'", "/app/integrations/chatgpt/autoriser", production), "form-action 'self'");
});
