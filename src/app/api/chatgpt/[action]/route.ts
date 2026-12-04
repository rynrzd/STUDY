import { configChatGPT, echangerCode } from "@/lib/chatgpt-oauth";
import { contexteChatGPT, depotChatGPT, profilChatGPT, revisionsChatGPT, tentativeChatGPT } from "@/lib/chatgpt-compte-serveur";
import { corpsLimite, estEchangeChatGPT } from "@/lib/chatgpt-frontiere";
export const dynamic="force-dynamic";
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","Pragma":"no-cache"}});
type Contexte={params:Promise<{action:string}>};
export async function GET(req:Request,{params}:Contexte){
  try{
    const c=configChatGPT();if(!c)return json({erreur:"INDISPONIBLE"},404);
    const {action}=await params;if(!["profil","revisions"].includes(action))return json({erreur:"INTROUVABLE"},404);
    const ctx=await contexteChatGPT(c,req,"revision:read");if(!ctx)return json({erreur:"NON_AUTHENTIFIE"},401);
    const data=action==="profil"?await profilChatGPT(c,ctx):await revisionsChatGPT(ctx);
    return data===null?json({erreur:"INDISPONIBLE"},503):json(data);
  }catch{return json({erreur:"INDISPONIBLE"},503);}
}
export async function POST(req:Request,{params}:Contexte){
  try{
    const c=configChatGPT();if(!c)return json({error:"unavailable"},404);
    const {action}=await params;
    if(!estEchangeChatGPT("/api/chatgpt/"+action,req.method,req.headers))return json({error:"invalid_request"},403);
    const type=req.headers.get("content-type")?.split(";")[0]?.trim();
    if(action==="token"){
      if(type!=="application/x-www-form-urlencoded")return json({error:"invalid_request"},400);
      const token=await echangerCode(c,depotChatGPT(),new URLSearchParams(await corpsLimite(req)));
      return token?json(token):json({error:"invalid_grant"},400);
    }
    if(action==="tentative"){
      if(type!=="application/json")return json({erreur:"REPONSE_INVALIDE"},400);
      const ctx=await contexteChatGPT(c,req,"revision:write");if(!ctx)return json({erreur:"NON_AUTHENTIFIE"},401);
      let body:unknown;try{body=JSON.parse(await corpsLimite(req));}catch{return json({erreur:"REPONSE_INVALIDE"},400);}
      const r=await tentativeChatGPT(ctx,body);return json(r.body,r.status);
    }
    return json({error:"invalid_request"},404);
  }catch{return json({error:"temporarily_unavailable"},503);}
}
