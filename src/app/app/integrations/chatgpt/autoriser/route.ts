import { approuver, configChatGPT, lireDemande, refuser, signerDemande, verifierDemande } from "@/lib/chatgpt-oauth";
import { depotChatGPT, personneEligible } from "@/lib/chatgpt-compte-serveur";
import { sessionCourante, jetonAccesDe } from "@/lib/session-serveur";
import { suiteSure, versConnexion } from "@/lib/v6/redirection";
import { corpsLimite } from "@/lib/chatgpt-frontiere";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"no-store","Referrer-Policy":"no-referrer","X-Robots-Tag":"noindex"};
const message=(s:string,status=400)=>new Response(s,{status,headers:{...headers,"Content-Type":"text/plain; charset=utf-8"}});
const redirect=(url:URL)=>new Response(null,{status:303,headers:{...headers,Location:url.href}});
const esc=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
export async function GET(req:Request){
  try{
    const c=configChatGPT();if(!c)return message("Intégration indisponible.",404);
    const p=new URL(req.url).searchParams;
    const d=p.has("demande")?verifierDemande(c,p.get("demande")??"")?.d:lireDemande(c,p);
    if(!d)return message("Demande de connexion invalide ou expirée.");
    const personne=await sessionCourante();
    if(!personne){
      const suite="/app/integrations/chatgpt/autoriser?demande="+encodeURIComponent(signerDemande(c,d));
      if(!suiteSure(suite))return message("Demande trop longue. Relance la connexion.");
      return redirect(new URL(versConnexion(suite),c.issuer));
    }
    if(!personneEligible(personne)||!await jetonAccesDe(personne))return message("Ce compte ou cet appareil ne peut pas être associé à ChatGPT.",403);
    const ticket=signerDemande(c,d,personne.empreinte.toString("hex"));
    const ecriture=d.scopes.includes("revision:write");
    return new Response(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Connexion AvecStudy</title><style>body{background:#f8f2f4;color:#292027;font:16px system-ui;margin:0;padding:24px;min-height:100vh;display:grid;place-items:center;box-sizing:border-box}main{background:white;border:1px solid #e8dbe0;border-radius:26px;padding:32px;max-width:440px;width:100%;box-sizing:border-box}small{color:#694857}h1{font-size:28px;letter-spacing:-.04em}p,li{line-height:1.55}button{width:100%;padding:14px;border:1px solid #793b52;border-radius:14px;background:#793b52;color:white;font:inherit;margin-top:12px;cursor:pointer}button.secondary{background:white;color:#793b52}button:focus-visible{outline:3px solid #c190a3}</style></head><body><main><small>AVECSTUDY · CONNEXION SÉCURISÉE</small><h1>Connecter ChatGPT</h1><p>Tu es connecté à ton compte AvecStudy. Tu peux autoriser ChatGPT à :</p><ul><li>Lire tes matières et les exercices de révision qui te sont accessibles.</li>${ecriture?"<li>Enregistrer les réponses que tu choisis de valider, si tu es élève.</li>":""}</ul><p>Ton mot de passe, tes messages et tes copies privées ne sont pas transmis. Tu peux retirer l'autorisation dans AvecStudy.</p><form method="post"><input type="hidden" name="ticket" value="${esc(ticket)}"><button name="decision" value="oui">Autoriser et continuer</button><button name="decision" value="non" class="secondary">Refuser</button></form></main></body></html>`,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
  }catch{return message("Connexion momentanément indisponible.",503);}
}
export async function POST(req:Request){
  try{
    const c=configChatGPT();if(!c)return message("Intégration indisponible.",404);
    if(req.headers.get("origin")!==c.issuer)return message("Origine refusée.",403);
    const p=await sessionCourante();if(!personneEligible(p)||!await jetonAccesDe(p))return message("Session expirée.",401);
    const form=new URLSearchParams(await corpsLimite(req,4096)),ticket=form.get("ticket")??"";
    const d=verifierDemande(c,ticket,p.empreinte.toString("hex"));if(!d)return message("Demande expirée ou invalide.");
    if(form.get("decision")==="non")return redirect(refuser(c,d.d));
    if(form.get("decision")!=="oui")return message("Décision invalide.");
    const url=await approuver(c,depotChatGPT(),ticket,p.empreinte.toString("hex"));
    return url?redirect(url):message("Cette demande a déjà été utilisée.",409);
  }catch{return message("Connexion momentanément indisponible.",503);}
}
