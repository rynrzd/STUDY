import { AccesIndisponible, EtatVide } from "@/components/study/ui";
import Link from "next/link";
import { contexteApp } from "@/lib/v6/contexte";
import { etatEntrainement } from "@/lib/v6/fiches";
import { maSemaine, notionsConsolidees } from "@/lib/v6/semaine";
import { Entrainement } from "./Entrainement";

export const metadata = { title: "Entraînement" };
export const dynamic = "force-dynamic";

/** E07 — une question par écran ; correction serveur ; reprise là où on s'était arrêté. */
export default async function PageEntrainement({ params }: { params: Promise<{ session: string }> }) {
  const ctx = await contexteApp();
  const { session } = await params;
  const [etat, semaine, consolidees] = await Promise.all([
    etatEntrainement(ctx.jeton, session),
    maSemaine(ctx.jeton, ctx.personne.profileId),
    notionsConsolidees(ctx.jeton, ctx.personne.profileId),
  ]);
  if (etat === null) return <AccesIndisponible retour="/app/reviser" />;
  return (
    <div className="eleve-page eleve-entrainement">
      <header className="eleve-introduction"><div><p className="eleve-surtitre"><Link href="/app/reviser">Réviser</Link> · Entraînement</p><h1>{etat.titre}</h1><p className="eleve-sous-titre">Une étape à la fois. Prends le temps de comprendre.</p></div></header>
      {etat.questions.length === 0 ? (
        <EtatVide titre="Ces exercices ne sont plus disponibles" texte="Ils ont été retirés ou ne font plus partie de tes cours." />
      ) : (
        <Entrainement key={`${session}-${etat.position}`} position={etat.position} session={session} questions={etat.questions} semaine={semaine} dejaConsolidees={consolidees} />
      )}
    </div>
  );
}
