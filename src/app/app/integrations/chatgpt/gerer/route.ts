import { configChatGPT } from "@/lib/chatgpt-oauth";
import { depotChatGPT, effacerHistoriqueChatGPT, personneEligible } from "@/lib/chatgpt-compte-serveur";
import { sessionCourante } from "@/lib/session-serveur";
import { corpsLimite } from "@/lib/chatgpt-frontiere";
export async function POST(req:Request){
  try{const c=configChatGPT();if(!c)return new Response(null,{status:404});
    if(req.headers.get("origin")!==c.issuer)return new Response(null,{status:403});
    const p=await sessionCourante();if(!personneEligible(p))return new Response(null,{status:401});
    const decision=new URLSearchParams(await corpsLimite(req,1024)).get("decision");
    if(decision==="revoquer")await depotChatGPT().revoquer(p.empreinte.toString("hex"));
    else if(decision==="effacer")await effacerHistoriqueChatGPT(p);
    else return new Response(null,{status:400});
    return new Response(null,{status:303,headers:{Location:c.issuer+"/app/integrations/chatgpt","Cache-Control":"no-store"}});
  }catch{return new Response("Action indisponible.",{status:503,headers:{"Cache-Control":"no-store"}});}
}
