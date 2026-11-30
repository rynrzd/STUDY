import Link from "next/link";
import { BookOpen, Dumbbell, FileText, RotateCcw } from "lucide-react";
import { cleSelectionBanque } from "@/lib/banque-informations";
import { EnTetePage, EtatErreur, EtatVide, ICONE, Ligne, ListeLignes, TuileIcone, dateLisible } from "@/components/study/ui";
import type { mesCours, seancesParChapitre } from "@/lib/v6/cours";

/** Vue de la page, rendue avec des données réelles (page.tsx) ou fictives (aperçu de développement). */
export function VueUnCours({ id, cours, chapitres, nbSeances, requete }: {
  id: string;
  cours: NonNullable<Awaited<ReturnType<typeof mesCours>>>[number] | null;
  chapitres: Awaited<ReturnType<typeof seancesParChapitre>> | null;
  nbSeances: number;
  requete: string | null;
}) {
  return (
    <div className="mx-auto max-w-[960px]">
      <EnTetePage
        filAriane={[{ href: "/app/cours", libelle: "Mes cours" }]}
        titre={cours?.matiere ?? "Cours"}
        sousTitre={cours ? [cours.classe, cours.enseignants].filter(Boolean).join(" · ") : null}
        actions={
          nbSeances > 0 && cours ? (
            <Link href={`/app/banque?selection=${encodeURIComponent(cleSelectionBanque(cours.matiere, cours.classe))}`} className="bouton bouton-primaire">
              <RotateCcw {...ICONE} /> Leçons et exercices
            </Link>
          ) : null
        }
      />
      {/* PED-07 : la règle, dite à l'élève. */}
      <p className="meta m-0 mb-6 max-w-[70ch]">
        Tu vois toutes les séances publiées de ce cours, y compris celles publiées avant ton arrivée. Les copies et les réponses des autres élèves ne sont jamais visibles.
      </p>
      {chapitres === null ? (
        <EtatErreur requestId={requete} action={<Link href={`/app/cours/${id}`} className="bouton bouton-secondaire">Réessayer</Link>} />
      ) : chapitres.length === 0 ? (
        <EtatVide
          icone={BookOpen}
          titre="Aucune séance publiée dans ce cours"
          texte="Ton professeur prépare ses séances avant de les publier. Elles apparaîtront ici dès qu'elles seront visibles par ta classe."
        />
      ) : (
        <>
          <div className="mb-6 flex items-center gap-4 rounded-[var(--radius-carte)] bg-[color:var(--color-rose-clair)] p-5">
            <TuileIcone icone={BookOpen} ton="neutre" grande />
            <p className="m-0">
              <span className="block font-bold">
                {nbSeances} séance{nbSeances > 1 ? "s" : ""} publiée{nbSeances > 1 ? "s" : ""}, {chapitres.length} chapitre{chapitres.length > 1 ? "s" : ""}
              </span>
              <span className="meta block">Ouvre une séance pour la lire, poser une question ou la garder hors ligne.</span>
            </p>
          </div>
          <div className="grid gap-6">
            {chapitres.map((ch) => (
              <section key={ch.id ?? "autres"} aria-labelledby={`ch-${ch.id ?? "autres"}`}>
                <h2 id={`ch-${ch.id ?? "autres"}`} className="titre-section mb-3">
                  {ch.libelle}
                </h2>
                <ListeLignes>
                  {ch.seances.map((s) => (
                    <Ligne
                      key={s.id}
                      href={`/app/seances/${s.id}`}
                      icone={FileText}
                      titre={s.titre}
                      detail={s.objectif}
                      fin={<span className="meta">{dateLisible(s.publieeLe, { day: "numeric", month: "short" })}</span>}
                    />
                  ))}
                </ListeLignes>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link href={`/app/seances/${ch.seances[0]!.id}`} className="bouton bouton-secondaire bouton-compact"><BookOpen size={16} aria-hidden="true" /> Lire le chapitre</Link>
                  <Link href={`/app/seances/${ch.seances[0]!.id}?onglet=exercices`} className="bouton bouton-secondaire bouton-compact"><Dumbbell size={16} aria-hidden="true" /> Exercices associés</Link>
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
