import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** First-party OAuth adapter. The browser authenticates through the existing
 * AvecStudy session, never through an MCP tool. Only opaque, resource-bound
 * tokens leave the site. Production is intentionally disabled pending review. */
export const SCOPES = ["revision:read", "revision:write"] as const;
export type ScopeChatGPT = typeof SCOPES[number];
export interface ConfigChatGPT {
  issuer: string; resource: string; clientId: string; redirectUri: string; signingKey: Buffer;
}
export function configChatGPT(env: Readonly<Record<string,string|undefined>> = process.env): ConfigChatGPT | null {
  if (env.VERCEL_ENV === "production" || env.APP_ENV !== "recette" || env.AVECSTUDY_CHATGPT_OAUTH !== "1") return null;
  const issuer = new URL(env.APP_ORIGIN ?? "");
  const resource = new URL(env.CHATGPT_OAUTH_RESOURCE ?? "");
  const redirect = new URL(env.CHATGPT_OAUTH_REDIRECT_URI ?? "");
  const clientId = env.CHATGPT_OAUTH_CLIENT_ID ?? "";
  const signingKey = Buffer.from(env.CHATGPT_OAUTH_SIGNING_KEY ?? "", "base64");
  if (issuer.protocol !== "https:" || resource.protocol !== "https:" || redirect.protocol !== "https:" ||
      issuer.pathname !== "/" || issuer.search || issuer.hash || issuer.username || issuer.password ||
      resource.pathname !== "/mcp" || resource.search || resource.hash || resource.username || resource.password ||
      redirect.port || redirect.username || redirect.password || redirect.search || redirect.hash ||
      redirect.hostname !== "chatgpt.com" || !clientId || clientId.length > 200 ||
      signingKey.length !== 32) throw new Error("Configuration OAuth de recette invalide.");
  if ([issuer,resource].some(url=>["avecstudy.fr","www.avecstudy.fr"].includes(url.hostname))) throw new Error("Production interdite.");
  return {issuer: issuer.origin, resource: resource.href, clientId, redirectUri: redirect.href, signingKey};
}
const opaque = /^[A-Za-z0-9_-]{43}$/u;
const verifier = /^[A-Za-z0-9._~-]{43,128}$/u;
const schemaDemande = z.object({
  state: z.string().regex(/^[A-Za-z0-9._~-]{1,140}$/u),
  challenge: z.string().regex(opaque),
  scopes: z.array(z.enum(SCOPES)).min(1).max(2),
});
export type DemandeChatGPT = z.infer<typeof schemaDemande>;
export const empreinteOAuth = (s: string) => createHash("sha256").update(s,"utf8").digest("hex");
export const challengePKCE = (s: string) => createHash("sha256").update(s,"ascii").digest("base64url");
export const aleaOAuth = () => randomBytes(32).toString("base64url");
export function lireDemande(c: ConfigChatGPT, p: URLSearchParams): DemandeChatGPT | null {
  for (const k of ["response_type","client_id","redirect_uri","resource","code_challenge","code_challenge_method","state","scope"]) {
    if (p.getAll(k).length > 1) return null;
  }
  if (p.get("response_type") !== "code" || p.get("client_id") !== c.clientId ||
      p.get("redirect_uri") !== c.redirectUri || p.get("resource") !== c.resource ||
      p.get("code_challenge_method") !== "S256") return null;
  const scopes = [...new Set((p.get("scope") || "revision:read").split(" ").filter(Boolean))];
  const r = schemaDemande.safeParse({state:p.get("state"),challenge:p.get("code_challenge"),scopes});
  return r.success ? r.data : null;
}
const schemaTicket = z.object({d:schemaDemande,exp:z.number().int(),s:z.string().optional(),nonce:z.string().regex(opaque).optional()});
type Ticket = z.infer<typeof schemaTicket>;
const mac = (c: ConfigChatGPT, body: string) => createHmac("sha256",c.signingKey).update(c.issuer+"|"+c.resource+"|"+c.clientId+"|"+c.redirectUri+"|"+body).digest();
export function signerDemande(c: ConfigChatGPT, d: DemandeChatGPT, sessionHash?: string, now=Date.now()): string {
  const t:Ticket={d,exp:now+5*60_000,...(sessionHash?{s:sessionHash,nonce:aleaOAuth()}:{})};
  const b=Buffer.from(JSON.stringify(t)).toString("base64url");
  return b+"."+mac(c,b).toString("base64url");
}
export function verifierDemande(c: ConfigChatGPT, value: string, sessionHash?: string, now=Date.now()): Ticket|null {
  if(value.length>1200)return null;
  const [b,s,...reste]=value.split(".");
  if(!b||!s||reste.length||!opaque.test(s)||!/^[A-Za-z0-9_-]+$/u.test(b))return null;
  const attendu=mac(c,b), recu=Buffer.from(s,"base64url");
  if(recu.length!==attendu.length||!timingSafeEqual(recu,attendu))return null;
  try {
    const r=schemaTicket.safeParse(JSON.parse(Buffer.from(b,"base64url").toString("utf8")));
    if(!r.success||r.data.exp<=now||r.data.exp>now+5*60_000||r.data.s!==sessionHash||Boolean(r.data.nonce)!==Boolean(sessionHash))return null;
    return r.data;
  }catch{return null;}
}
export interface CodeOAuth {
  hash: string; consentHash: string; sessionHash: string; challenge: string; scopes: ScopeChatGPT[]; expiresAt: Date;
  clientId:string; resource:string; redirectUri:string;
}
export interface TokenOAuth {
  hash:string; sessionHash:string; scopes:ScopeChatGPT[]; expiresAt:Date; clientId:string; resource:string;
}
export interface DepotOAuth {
  emettre(code:CodeOAuth):Promise<boolean>;
  echanger(codeHash:string, challenge:string, config:ConfigChatGPT, tokenHash:string, now:Date):Promise<TokenOAuth|null>;
  lire(tokenHash:string, config:ConfigChatGPT, now:Date):Promise<TokenOAuth|null>;
  revoquer(sessionHash:string):Promise<void>;
}
export async function approuver(c:ConfigChatGPT,depot:DepotOAuth,ticket:string,sessionHash:string,now=Date.now()):Promise<URL|null>{
  const t=verifierDemande(c,ticket,sessionHash,now);
  if(!t?.nonce)return null;
  const code=aleaOAuth();
  const ok=await depot.emettre({hash:empreinteOAuth(code),consentHash:empreinteOAuth(t.nonce),sessionHash,challenge:t.d.challenge,scopes:t.d.scopes,expiresAt:new Date(Math.min(t.exp,now+120_000)),clientId:c.clientId,resource:c.resource,redirectUri:c.redirectUri});
  if(!ok)return null;
  const url=new URL(c.redirectUri);
  url.searchParams.set("code",code);url.searchParams.set("state",t.d.state);url.searchParams.set("iss",c.issuer);
  return url;
}
export function refuser(c:ConfigChatGPT,d:DemandeChatGPT):URL{
  const url=new URL(c.redirectUri);
  url.searchParams.set("error","access_denied");url.searchParams.set("state",d.state);url.searchParams.set("iss",c.issuer);
  return url;
}
export async function echangerCode(c:ConfigChatGPT,depot:DepotOAuth,p:URLSearchParams,now=Date.now()){
  for(const k of ["grant_type","client_id","redirect_uri","resource","code","code_verifier"])if(p.getAll(k).length!==1)return null;
  const code=p.get("code")??"",v=p.get("code_verifier")??"";
  if(p.get("grant_type")!=="authorization_code"||p.get("client_id")!==c.clientId||p.get("redirect_uri")!==c.redirectUri||p.get("resource")!==c.resource||!opaque.test(code)||!verifier.test(v))return null;
  const accessToken=aleaOAuth(), t=await depot.echanger(empreinteOAuth(code),challengePKCE(v),c,empreinteOAuth(accessToken),new Date(now));
  if(!t)return null;
  return {access_token:accessToken,token_type:"Bearer",expires_in:Math.max(0,Math.floor((t.expiresAt.getTime()-now)/1000)),scope:t.scopes.join(" ")};
}
export function metadataOAuth(c:ConfigChatGPT){
  return {issuer:c.issuer,authorization_endpoint:c.issuer+"/app/integrations/chatgpt/autoriser",token_endpoint:c.issuer+"/api/chatgpt/token",authorization_response_iss_parameter_supported:true,response_types_supported:["code"],grant_types_supported:["authorization_code"],token_endpoint_auth_methods_supported:["none"],code_challenge_methods_supported:["S256"],scopes_supported:SCOPES};
}
export function extraireBearer(value:string|null):string|null {
  const m=value?.match(/^Bearer ([A-Za-z0-9_-]{43})$/u);return m?.[1]??null;
}
