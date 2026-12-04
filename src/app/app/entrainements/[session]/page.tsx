import { AccesIndisponible, EnTetePage, EtatVide } from "@/components/study/ui";
import { contexteApp } from "@/lib/v6/contexte";
import { etatEntrainement } from "@/lib/v6/fiches";
import { maSemaine, notionsConsolidees } from "@/lib/v6/semaine";
import { Entrainement } from "./Entrainement";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { recommencerSeance } from "@/app/app/reviser/actions";
import { coursCourtPourVersion, seanceRecommencable } from "@/lib/v6/adaptatif";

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
  const versionCourante = etat.questions[etat.position]?.versionId;
  const cours = versionCourante ? await coursCourtPourVersion(ctx.jeton, versionCourante) : null;
  const recommencable = etat.questions.length>0 && etat.position>=etat.questions.length && await seanceRecommencable(ctx.jeton,ctx.personne.profileId,session);
  return (
    <div className="mx-auto max-w-[760px]">
      <EnTetePage filAriane={[{ href: "/app/reviser", libelle: "Réviser" }]} sourcil="Entraînement" titre={etat.titre} />
      {cours ? <details className="panneau mb-4">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold">Revoir le cours · {cours.titre}</summary>
        {cours.texte ? <p className="whitespace-pre-wrap">{cours.texte}</p> : null}
        <Link className="inline-flex min-h-11 items-center" href={`/app/seances/${cours.id}`}>Lire la leçon complète</Link>
      </details> : null}
      {etat.questions.length === 0 ? (
        <EtatVide titre="Ces exercices ne sont plus disponibles" texte="Ils ont été retirés ou ne font plus partie de tes cours." />
      ) : (
        <Entrainement key={`${session}-${etat.position}`} position={etat.position} session={session} questions={etat.questions} semaine={semaine} dejaConsolidees={consolidees} />
      )}
      {recommencable ? <form action={recommencerSeance} className="panneau mt-4">
        <p>Tu peux refaire cette séance. Tes réponses précédentes et leur bilan seront conservés.</p>
        <input type="hidden" name="session" value={session}/>
        <input type="hidden" name="cle" value={randomUUID()}/>
        <button className="bouton bouton-secondaire" type="submit">Recommencer cette séance</button>
      </form> : null}
    </div>
  );
}
