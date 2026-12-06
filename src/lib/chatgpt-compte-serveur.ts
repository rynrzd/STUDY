import "server-only";
import { createHmac } from "node:crypto";
import { Pool } from "pg";
import { z } from "zod";
import { configChatGPT, empreinteOAuth, extraireBearer, type ConfigChatGPT, type ScopeChatGPT } from "./chatgpt-oauth.ts";
import { DepotOAuthSQL } from "./chatgpt-oauth-depot.ts";
import { depotAuthentification, jetonAccesDe, type Personne } from "./session-serveur.ts";
import { sessionUtilisable } from "./session.ts";
import { clientUtilisateur } from "./supabase-serveur.ts";
import { mesCours } from "./v6/cours.ts";
import { suggestionsDeRevision } from "./v6/revision.ts";
import { revisionsDesDevoirs } from "./revision/devoirs.ts";
import { RESSOURCES_BANQUE } from "./banque-informations.ts";
import { parcoursPourRessource } from "./banque-parcours.ts";

let pool:Pool|undefined;
export function depotChatGPT(){
  if(!configChatGPT())throw Error("OAuth désactivé");
  if(!pool){
    const u=new URL(process.env.CHATGPT_OAUTH_DATABASE_URL??"");
    // Restricted server role, never the main Supabase service role or postgres.
    if(!["postgres:","postgresql:"].includes(u.protocol)||!/^avecstudy_chatgpt(?:\.[a-z0-9]+)?$/u.test(decodeURIComponent(u.username)))throw Error("Rôle OAuth de recette requis");
    pool=new Pool({connectionString:u.href,max:3,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:5000});
  }
  return new DepotOAuthSQL({
    query:(sql,params)=>pool!.query(sql,params),
    async transaction(action){
      const client=await pool!.connect();
      try{
        await client.query("begin isolation level read committed");
        await action({query:(sql,params)=>client.query(sql,params)});
        await client.query("commit");
      }catch(error){
        await client.query("rollback");
        throw error;
      }finally{client.release();}
    },
  });
}
export function personneEligible(p:Personne|null):p is Personne{
  return Boolean(p&&!p.activationRequise&&p.portee==="etablissement"&&p.appareil==="personnel"&&p.organizationId&&
    p.roles.some(r=>r==="eleve"||r==="professeur")&&!p.roles.some(r=>r==="admin_etablissement"||r==="editeur"));
}
async function personneOAuth(hash:string):Promise<Personne|null>{
  const empreinte=Buffer.from(hash,"hex");
  if(empreinte.length!==32)return null;
  const l=await depotAuthentification.lireSession(empreinte);
  if(!l||!sessionUtilisable({revokedAt:l.revoked_at?new Date(l.revoked_at):null,idleExpiresAt:new Date(l.idle_expires_at),absoluteExpiresAt:new Date(l.absolute_expires_at)}))return null;
  const p:Personne={profileId:l.profile_id,organizationId:l.organization_id,prenom:l.prenom,nom:l.nom,organisation:l.organisation,roles:l.roles??[],portee:l.scope,niveauAssurance:l.niveau_assurance,mfaObligatoire:l.mfa_obligatoire!==false,activationRequise:l.must_change_password||l.scope==="activation",appareil:l.device_kind,empreinte};
  return personneEligible(p)?p:null;
}
export async function contexteChatGPT(c:ConfigChatGPT,requete:Request,scope:ScopeChatGPT){
  // OAuth calls never authenticate with a site cookie.
  if(requete.headers.has("cookie"))return null;
  const bearer=extraireBearer(requete.headers.get("authorization"));
  if(!bearer)return null;
  const token=await depotChatGPT().lire(empreinteOAuth(bearer),c,new Date());
  if(!token?.scopes.includes(scope))return null;
  const personne=await personneOAuth(token.sessionHash);
  if(!personne)return null;
  const jeton=await jetonAccesDe(personne);
  if(!jeton)return null;
  return {personne,jeton,scopes:token.scopes};
}
type Contexte=NonNullable<Awaited<ReturnType<typeof contexteChatGPT>>>;
export async function profilChatGPT(c:ConfigChatGPT,ctx:Contexte){
  const cours=await mesCours(ctx.jeton);
  if(cours===null)return null;
  return {
    id:createHmac("sha256",c.signingKey).update("profil:"+ctx.personne.profileId).digest("base64url"),
    roles:ctx.personne.roles.filter(r=>r==="eleve"||r==="professeur"),
    matieres:cours.filter(x=>x.enseigne?ctx.personne.roles.includes("professeur"):ctx.personne.roles.includes("eleve")).slice(0,20).map(x=>({matiere:x.matiere,chapitre:x.chapitreCourant})),
    synchronisation:ctx.personne.roles.includes("eleve")&&ctx.scopes.includes("revision:write"),
  };
}
export async function revisionsChatGPT(ctx:Contexte){
  if(!ctx.personne.roles.includes("eleve"))return {resultats:[],message:"Les révisions scolaires enregistrées sont réservées aux élèves."};
  const [cours,suggestions,devoirs]=await Promise.all([mesCours(ctx.jeton),suggestionsDeRevision(ctx.jeton,{limite:20}),revisionsDesDevoirs(ctx.jeton)]);
  if(cours===null||devoirs===null)return null;
  const autorises=new Map(cours.filter(x=>!x.enseigne).map(x=>[x.id,x.matiere]));
  const selection=new Map<string,{matiere:string;notion:string}>();
  for(const s of [...devoirs.map(d=>({espaceId:d.espace_id,notion:d.notion,versions:d.versions})),...suggestions.suggestions]){
    const matiere=autorises.get(s.espaceId);
    if(!matiere)continue;
    for(const version of s.versions){
      if(selection.size>=12)break;
      if(!selection.has(version))selection.set(version,{matiere,notion:s.notion});
    }
  }
  if(!selection.size)return {resultats:[],message:"Aucun exercice scolaire publié à réviser pour le moment."};
  const {data,error}=await clientUtilisateur(ctx.jeton).from("exercice_versions").select("id,kind,enonce,choix,difficulte").in("id",[...selection.keys()]).not("published_at","is",null);
  if(error)return null;
  const lignes=(data??[]) as {id:string;kind:string;enonce:string;choix:string[]|null;difficulte:number}[];
  const resultats=[...selection.keys()].flatMap(id=>{
    const v=lignes.find(l=>l.id===id),s=selection.get(id);
    return v&&s?[{id:v.id,version_id:v.id,titre:s.notion,matiere:s.matiere,question:v.enonce,format:v.kind==="qcm"?"choix":v.kind==="numerique"?"numerique":"redaction",choix:v.choix??undefined,difficulte:v.difficulte,origine:"scolaire"}]:[];
  });
  return {resultats,catalogue:"scolaire"};
}
const schemaReponse=z.union([z.object({index:z.number().int().min(0).max(50)}).strict(),z.object({valeur:z.string().regex(/^-?\d{1,20}([.,]\d{1,15})?$/u)}).strict(),z.object({texte:z.string().trim().min(1).max(500)}).strict()]);
const schemaTentative=z.discriminatedUnion("origine",[
  z.object({origine:z.literal("scolaire"),version:z.string().uuid(),client_id:z.string().uuid(),reponse:schemaReponse}).strict(),
  z.object({origine:z.literal("editorial"),chapitre_id:z.string().min(1).max(180),exercice_id:z.string().min(1).max(180),client_id:z.string().uuid(),reponse:z.string().trim().min(1).max(500)}).strict(),
]);
export async function tentativeChatGPT(ctx:Contexte,brut:unknown){
  if(!ctx.personne.roles.includes("eleve"))return {status:403,body:{erreur:"NON_ACCESSIBLE"}};
  const r=schemaTentative.safeParse(brut);
  if(!r.success)return {status:400,body:{erreur:"REPONSE_INVALIDE"}};
  const t=r.data;
  if(t.origine==="editorial"){
    const c=RESSOURCES_BANQUE.find(c=>c.id===t.chapitre_id);
    const e=parcoursPourRessource(t.chapitre_id)?.exercices.find(e=>e.id===t.exercice_id);
    if(!c||!e)return {status:404,body:{erreur:"NON_ACCESSIBLE"}};
    const valeur=(s:string)=>s.normalize("NFC").trim().toLocaleLowerCase("fr");
    if(e.type==="qcm"&&!e.choix?.some(v=>valeur(v)===valeur(t.reponse)))return {status:400,body:{erreur:"REPONSE_INVALIDE"}};
    const bonne=e.bonneReponse===undefined?undefined:e.choix?.[e.bonneReponse];
    const resultat=e.type==="qcm"&&bonne!==undefined?(valeur(bonne)===valeur(t.reponse)?"correct":"incorrect"):"non_evaluable";
    depotChatGPT(); // initialize restricted recipe pool, no school table access
    const ins=await pool!.query(`insert into study_plugin.editorial_tentatives(profile_id,client_id,chapitre_id,exercice_id,resultat)
      values($1,$2,$3,$4,$5) on conflict do nothing returning resultat`,[ctx.personne.profileId,t.client_id,c.id,e.id,resultat]);
    const existing=ins.rows[0]??(await pool!.query("select resultat from study_plugin.editorial_tentatives where profile_id=$1 and client_id=$2 and chapitre_id=$3 and exercice_id=$4",[ctx.personne.profileId,t.client_id,c.id,e.id])).rows[0];
    if(!existing)return {status:409,body:{erreur:"CONFLIT_TENTATIVE"}};
    return {status:200,body:{synchronise:true,statut:existing.resultat,rejouee:ins.rows.length===0,explication:e.correction}};
  }
  const base=clientUtilisateur(ctx.jeton);
  const v=await base.from("exercice_versions").select("kind,choix").eq("id",t.version).not("published_at","is",null).maybeSingle();
  if(v.error||!v.data)return {status:403,body:{erreur:"NON_ACCESSIBLE"}};
  const rep=t.reponse;
  if((v.data.kind==="qcm"&&(!("index" in rep)||rep.index>=(v.data.choix?.length??0)))||
    (v.data.kind==="numerique"&&!("valeur" in rep))||(v.data.kind==="texte"&&!("texte" in rep)))return {status:400,body:{erreur:"REPONSE_INVALIDE"}};
  // Existing school RPC performs per-class checks and idempotent correction.
  const {data,error}=await base.rpc("revision_tenter",{p_version:t.version,p_reponse:rep,p_client_id:t.client_id,p_session:null,p_temps_s:0});
  if(error)return {status:error.code==="42501"?403:503,body:{erreur:"TENTATIVE_NON_ENREGISTREE"}};
  const a=(data as {tentative_id:string;correct:boolean|null;explication:string;rejouee:boolean}[]|null)?.[0];
  if(!a?.tentative_id)return {status:503,body:{erreur:"TENTATIVE_NON_ENREGISTREE"}};
  return {status:200,body:{synchronise:true,statut:a.correct===null?"non_evaluable":a.correct?"correct":"incorrect",rejouee:a.rejouee,explication:a.explication}};
}
export async function historiqueChatGPT(p:Personne){
  if(!personneEligible(p))return [];
  depotChatGPT();
  const r=await pool!.query("select chapitre_id,exercice_id,resultat,created_at from study_plugin.editorial_tentatives where profile_id=$1 order by created_at desc limit 50",[p.profileId]);
  return r.rows.map(l=>({titre:RESSOURCES_BANQUE.find(c=>c.id===l.chapitre_id)?.titre??"Chapitre éditorial",exercice:String(l.exercice_id),resultat:String(l.resultat),date:new Date(l.created_at).toISOString()}));
}
export async function effacerHistoriqueChatGPT(p:Personne){
  if(!personneEligible(p))throw Error("Accès refusé");
  depotChatGPT();await pool!.query("delete from study_plugin.editorial_tentatives where profile_id=$1",[p.profileId]);
}
