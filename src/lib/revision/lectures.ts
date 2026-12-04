import "server-only";
import {clientUtilisateur} from "../supabase-serveur.ts";
import type {Activite,Difficulte,Observation} from "./adaptatif.ts";

/** Une limite de protection produit une indisponibilité, jamais un faux total. */
export async function lirePages<T>(lire:(debut:number,fin:number)=>PromiseLike<{data:T[]|null;error:unknown|null}>):Promise<T[]|null>{
  const toutes:T[]=[];
  for(let page=0;page<100;page++){
    const r=await lire(page*100,page*100+99);
    if(r.error!==null)return null;
    toutes.push(...(r.data??[]));
    if((r.data?.length??0)<100)return toutes;
  }
  return null;
}

export async function observationsParNotion(jeton:string,ids:readonly string[],courantes:boolean):Promise<Observation[]|null>{
  const client=clientUtilisateur(jeton),sortie:Observation[]=[];
  const lots:string[][]=[];for(let i=0;i<ids.length;i+=50)lots.push(ids.slice(i,i+50));
  for(let debut=0;debut<lots.length;debut+=4){
    const reponses=await Promise.all(lots.slice(debut,debut+4).map(lot=>client.rpc("pedagogie_observations",{p_notions:lot,p_courantes:courantes})));
    for(const r of reponses){
      if(r.error!==null)return null;
      sortie.push(...((r.data??[]) as {notion_id:string;id:string;version_id:string;correct:boolean|null;aide:boolean;difficulte:Difficulte;date:string}[]).map(o=>({notionId:o.notion_id,id:o.id,versionId:o.version_id,correct:o.correct,aide:o.aide,difficulte:o.difficulte,date:o.date})));
    }
  }
  return sortie;
}

export async function activitesDisponibles(jeton:string):Promise<Activite[]|null>{
  const client=clientUtilisateur(jeton),sortie:Activite[]=[];let apres:string|null=null;
  for(let page=0;page<100;page++){
    const r=await client.rpc("pedagogie_activites",{p_apres:apres,p_limite:100});
    if(r.error!==null)return null;
    const lignes=(r.data??[]) as {exercice_id:string;notion_id:string;version_id:string;difficulte:Difficulte;kind:string;essais:number;derniere:string|null}[];
    sortie.push(...lignes.map(a=>({exerciceId:a.exercice_id,notionId:a.notion_id,versionId:a.version_id,difficulte:a.difficulte,kind:a.kind,essais:Number(a.essais),derniereTentative:a.derniere})));
    if(lignes.length<100)return sortie;
    const suivante=lignes.at(-1)!.exercice_id;
    if(suivante===apres)return null;
    apres=suivante;
  }
  return null;
}
