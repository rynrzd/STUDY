/** Exceptions narrowly restricted to OAuth server-to-server POSTs. */
export function estEchangeChatGPT(path:string,method:string,headers:Headers,env:Readonly<Record<string,string|undefined>>=process.env):boolean{
  return env.APP_ENV==="recette"&&env.AVECSTUDY_CHATGPT_OAUTH==="1"&&method==="POST"&&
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
