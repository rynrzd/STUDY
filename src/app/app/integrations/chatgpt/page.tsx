import Link from "next/link";
import { configChatGPT } from "@/lib/chatgpt-oauth";
import { historiqueChatGPT, personneEligible } from "@/lib/chatgpt-compte-serveur";
import { sessionCourante } from "@/lib/session-serveur";
export const dynamic="force-dynamic";
export default async function PageChatGPT(){
  const p=await sessionCourante();
  let active=false;try{active=Boolean(configChatGPT())&&personneEligible(p);}catch{/* disabled */}
  if(!active||!personneEligible(p))return <main className="panneau"><h1>AvecStudy dans ChatGPT</h1><p>Cette intégration est indisponible sur ce compte.</p><Link href="/app/reviser">Retour aux révisions</Link></main>;
  const historique=await historiqueChatGPT(p).catch(()=>null);
  return <main className="mx-auto max-w-3xl space-y-6"><Link href="/app/reviser">Retour aux révisions</Link><section className="panneau"><h1 className="text-2xl font-bold">AvecStudy dans ChatGPT</h1><p>Les réponses aux exercices de tes professeurs rejoignent ta progression habituelle. Les exercices éditoriaux effectués dans ChatGPT sont affichés ci-dessous.</p><form method="post" action="/app/integrations/chatgpt/gerer"><button className="bouton bouton-secondaire" name="decision" value="revoquer">Retirer les autorisations de cette session</button></form></section><section className="panneau"><h2 className="titre-section">Historique des exercices éditoriaux</h2>{historique===null?<p role="status">Historique momentanément indisponible.</p>:historique.length===0?<p>Aucun exercice éditorial enregistré.</p>:<ul className="space-y-3">{historique.map((h,i)=><li key={i}><strong>{h.titre}</strong><p>{h.resultat==="correct"?"Réussi":h.resultat==="incorrect"?"À revoir":"Non évalué automatiquement"} · {new Intl.DateTimeFormat("fr-FR",{dateStyle:"medium",timeZone:"Europe/Paris"}).format(new Date(h.date))}</p></li>)}</ul>}<details><summary>Effacer mon historique éditorial ChatGPT</summary><p>Cette action efface uniquement les exercices éditoriaux enregistrés par cette intégration.</p><form method="post" action="/app/integrations/chatgpt/gerer"><button className="bouton bouton-secondaire" name="decision" value="effacer">Confirmer l’effacement</button></form></details></section></main>;
}
