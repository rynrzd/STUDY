import { configChatGPT, metadataOAuth } from "@/lib/chatgpt-oauth";
export const dynamic="force-dynamic";
export function GET(){
  const headers={"Cache-Control":"no-store"};
  try{const c=configChatGPT();return c?Response.json(metadataOAuth(c),{headers}):new Response(null,{status:404,headers});}
  catch{return new Response(null,{status:503,headers});}
}
