import type { CodeOAuth, ConfigChatGPT, DepotOAuth, ScopeChatGPT, TokenOAuth } from "./chatgpt-oauth.ts";

/** Minimal query contract allows the same SQL to run on isolated PGlite.
 * This module has no connection string and cannot query school tables. */
export interface RequetesOAuth {
  query(sql:string,params:unknown[]):Promise<{rows:Record<string,unknown>[]}>;
}
export interface ExecutantOAuth extends RequetesOAuth {
  transaction(action:(db:RequetesOAuth)=>Promise<void>):Promise<void>;
}
const convertir=(r:Record<string,unknown>):TokenOAuth=>({
  hash:String(r.hash),sessionHash:String(r.session_hash),scopes:r.scopes as ScopeChatGPT[],
  expiresAt:new Date(String(r.expires_at)),clientId:String(r.client_id),resource:String(r.resource),
});
export class DepotOAuthSQL implements DepotOAuth {
  private readonly db:ExecutantOAuth;
  constructor(db:ExecutantOAuth){this.db=db;}
  async emettre(c:CodeOAuth):Promise<boolean>{
    // Keep consumed codes past the consent expiry to prevent replay.
    await this.db.query("delete from study_plugin.oauth_codes where expires_at < now()-interval '10 minutes'",[]);
    await this.db.query("delete from study_plugin.oauth_tokens where expires_at < now()",[]);
    const r=await this.db.query(`insert into study_plugin.oauth_codes
      (hash,consent_hash,session_hash,challenge,scopes,expires_at,client_id,resource,redirect_uri)
      values ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      on conflict do nothing returning hash`,[c.hash,c.consentHash,c.sessionHash,c.challenge,c.scopes,c.expiresAt,c.clientId,c.resource,c.redirectUri]);
    return r.rows.length===1;
  }
  async echanger(codeHash:string,challenge:string,c:ConfigChatGPT,tokenHash:string,now:Date):Promise<TokenOAuth|null>{
    // Atomic consumption and token creation: a concurrent replay cannot succeed.
    const r=await this.db.query(`with code as (
      update study_plugin.oauth_codes set consumed_at=$7
      where hash=$1 and challenge=$2 and client_id=$3 and resource=$4 and redirect_uri=$5
        and expires_at>$7 and consumed_at is null
      returning session_hash,scopes,client_id,resource
    ) insert into study_plugin.oauth_tokens(hash,session_hash,scopes,expires_at,client_id,resource)
      select $6,session_hash,scopes,$7::timestamptz+interval '1 hour',client_id,resource from code
      returning *`,[codeHash,challenge,c.clientId,c.resource,c.redirectUri,tokenHash,now]);
    return r.rows[0]?convertir(r.rows[0]):null;
  }
  async lire(hash:string,c:ConfigChatGPT,now:Date):Promise<TokenOAuth|null>{
    const r=await this.db.query("select * from study_plugin.oauth_tokens where hash=$1 and client_id=$2 and resource=$3 and expires_at>$4",[hash,c.clientId,c.resource,now]);
    return r.rows[0]?convertir(r.rows[0]):null;
  }
  async revoquer(sessionHash:string):Promise<void>{
    // READ COMMITTED gives the delete a fresh snapshot after any in-flight
    // exchange holding the code row has finished inserting its token.
    await this.db.transaction(async db=>{
      await db.query("update study_plugin.oauth_codes set consumed_at=now() where session_hash=$1 and consumed_at is null",[sessionHash]);
      await db.query("delete from study_plugin.oauth_tokens where session_hash=$1",[sessionHash]);
    });
  }
}
