// OAuth resource-server boundary. Never receives a Supabase JWT or password.
const scopes=['revision:read','revision:write'];
const urlSure=(value)=>{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('URL OAuth invalide');return u};
export function configCompte(env=process.env){
  if(env.VERCEL_ENV==='production'||env.AVECSTUDY_COMPTE_ACTIVE!=='1'||env.AVECSTUDY_ENV!=='recette')return null;
  const resource=urlSure(env.AVECSTUDY_OAUTH_RESOURCE).href;
  const issuer=urlSure(env.AVECSTUDY_OAUTH_ISSUER).origin;
  // Do not accept client-supplied origins, endpoints or redirects.
  if(new URL(resource).pathname!=='/mcp'||['avecstudy.fr','www.avecstudy.fr'].includes(new URL(issuer).hostname)||['avecstudy.fr','www.avecstudy.fr'].includes(new URL(resource).hostname))throw Error('Ressource MCP canonique requise');
  return {resource,issuer,metadata:new URL('/.well-known/oauth-protected-resource',resource).href,base:new URL('/api/chatgpt/',issuer).href};
}
export function protectedMetadata(c){return {resource:c.resource,authorization_servers:[c.issuer],scopes_supported:scopes,bearer_methods_supported:['header']}}
export function authChallenge(c,scope){
  return {isError:true,content:[{type:'text',text:'Connecte ton compte AvecStudy pour continuer.'}],_meta:{'mcp/www_authenticate':['Bearer resource_metadata="'+c.metadata+'", scope="'+scope+'", error="invalid_token", error_description="Connexion AvecStudy requise"']}};
}
export function bearer(req){const h=req.headers.authorization;return typeof h==='string'&&/^Bearer [A-Za-z0-9_-]{43}$/.test(h)?h.slice(7):null}
export const security=scope=>({securitySchemes:[{type:'oauth2',scopes:scope.split(' ')}]});
export async function appelerCompte(c,token,action,donnees,fetcher=fetch){
  if(!token)return {status:401};
  const chemin={profil:'profil',revisions:'revisions',tentative:'tentative'}[action];
  if(!chemin)throw Error('Action interdite');
  const res=await fetcher(new URL(chemin,c.base),{method:action==='tentative'?'POST':'GET',headers:{Authorization:'Bearer '+token,Accept:'application/json',...(action==='tentative'?{'Content-Type':'application/json'}:{})},...(action==='tentative'?{body:JSON.stringify(donnees)}:{}),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(8000)});
  if(!res.ok)return {status:res.status};
  const body=await res.text();
  if(body.length>100000)throw Error('Réponse trop longue');
  return {status:200,data:JSON.parse(body)};
}
