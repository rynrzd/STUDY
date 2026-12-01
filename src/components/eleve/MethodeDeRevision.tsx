import { AlertCircle, BookOpenCheck, CheckCircle2, Lightbulb } from "lucide-react";
import type { MethodePersonnalisee } from "@/lib/revision/methode-personnalisee";

/** Guide déterministe, reconstruit uniquement depuis la leçon publiée de la bonne classe. */
export function MethodeDeRevision({ methode }: { methode: MethodePersonnalisee }) {
  return (
    <section className="mt-5 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6" aria-labelledby="methode-revision">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[color:var(--color-rose-clair)] text-[color:var(--color-accent)]"><BookOpenCheck size={21} aria-hidden="true" /></span>
        <div>
          <p className="m-0 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">Ta méthode de révision</p>
          <h2 id="methode-revision" className="mb-1 mt-1 text-lg font-bold">{methode.titre}</h2>
          <p className="m-0 text-sm leading-6 text-[color:var(--color-encre-faible)]">{methode.objectif}</p>
        </div>
      </div>

      {!methode.baseeSurTexte ? (
        <p role="status" className="mt-4 flex items-start gap-2 rounded-xl bg-[color:var(--color-surface-douce)] p-3 text-sm leading-6">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-[color:var(--color-accent)]" aria-hidden="true" />
          Guide de lecture uniquement : aucun passage exploitable n&apos;a été trouvé dans le support publié.
        </p>
      ) : null}

      <ol className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-3">
        {methode.etapes.map((etape) => (
          <li key={etape.titre} className="rounded-xl border border-[color:var(--color-bordure)] p-4">
            <p className="mb-2 mt-0 font-bold">{etape.titre}</p>
            <p className="m-0 text-sm leading-6">{etape.action}</p>
          </li>
        ))}
      </ol>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-[color:var(--color-surface-douce)] p-4">
          <p className="mb-2 mt-0 flex items-center gap-2 text-sm font-bold"><Lightbulb size={17} aria-hidden="true" /> Le piège à éviter</p>
          <p className="m-0 text-sm leading-6">{methode.pointVigilance}</p>
        </div>
        <div className="rounded-xl bg-[color:var(--color-surface-douce)] p-4">
          <p className="mb-2 mt-0 flex items-center gap-2 text-sm font-bold"><CheckCircle2 size={17} aria-hidden="true" /> Vérifie que tu as compris</p>
          <p className="m-0 text-sm leading-6">{methode.autoEvaluation}</p>
        </div>
      </div>

      {methode.passageSource ? (
        <details className="mt-4 border-t border-[color:var(--color-bordure)] pt-3 text-sm">
          <summary className="cursor-pointer font-semibold text-[color:var(--color-accent)]">Voir le passage utilisé pour cette méthode</summary>
          <blockquote className="mb-2 mt-3 border-l-2 border-[color:var(--color-accent)] pl-3 leading-6">{methode.passageSource}</blockquote>
          <p className="m-0 text-xs text-[color:var(--color-encre-faible)]">Source : {methode.provenance}. Méthode d&apos;entraînement proposée par AvecStudy, non validée par le professeur.</p>
        </details>
      ) : null}
    </section>
  );
}
