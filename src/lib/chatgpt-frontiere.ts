/** Exceptions narrowly restricted to OAuth server-to-server POSTs. */
export function estEchangeChatGPT(path:string,method:string,headers:Headers,env:Readonly<Record<string,string|undefined>>=process.env):boolean{
  return env.VERCEL_ENV!=="production"&&env.APP_ENV==="recette"&&env.AVECSTUDY_CHATGPT_OAUTH==="1"&&method==="POST"&&
    ["/api/chatgpt/token","/api/chatgpt/tentative"].includes(path)&&
    !["cookie","origin","referer","sec-fetch-site"].some(h=>headers.has(h));
}
export async function corpsLimite(req:Request,max=8192):Promise<string>{
  const reader=req.body?.getReader();if(!reader)return "";
  const parts:Uint8Array[]=[];let total=0;
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>max){await reader.cancel();throw Error("Corps trop long");}parts.push(value);}}
  finally{reader.releaseLock();}
  return Buffer.concat(parts).toString("utf8");
}

/** Chrome also checks the destination of redirects after form submission.
 * Only the OAuth consent page may return to the configured ChatGPT origin.
 * Every other form retains the site's self-only policy. */
export function cspRetourChatGPT(csp:string,path:string,env:Readonly<Record<string,string|undefined>>=process.env):string{
  if(env.VERCEL_ENV==="production"||path!=="/app/integrations/chatgpt/autoriser"||env.APP_ENV!=="recette"||env.AVECSTUDY_CHATGPT_OAUTH!=="1")return csp;
  try{
    const retour=new URL(env.CHATGPT_OAUTH_REDIRECT_URI??"");
    if(retour.protocol!=="https:"||retour.hostname!=="chatgpt.com"||retour.port||retour.username||retour.password||retour.search||retour.hash)return csp;
    return csp.replace("form-action 'self'", "form-action 'self' "+retour.origin);
  }catch{return csp;}
}
