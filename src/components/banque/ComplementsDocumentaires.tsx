import { ExternalLink, LibraryBig } from "lucide-react";
import { EntrainementAdapte } from "@/components/eleve/EntrainementAdapte";
import type { DocumentDocumentaire } from "@/lib/banque-documentaire";
import { proposerExercicesDepuisCours } from "@/lib/revision/propositions-depuis-cours";

/** Contenu externe clairement distingué de la banque pédagogique validée. */
export function ComplementsDocumentaires({ documents, matiere }: {
  documents: readonly DocumentDocumentaire[];
  matiere: string;
}) {
  if (!documents.length) return null;
  return (
    <section className="mt-8 max-w-4xl" aria-labelledby="documents-trouves">
      <div className="mb-4 flex items-center gap-3">
        <LibraryBig size={23} className="text-[color:var(--color-accent)]" aria-hidden="true" />
        <div>
          <h2 id="documents-trouves" className="m-0 text-xl font-bold">Pour aller plus loin</h2>
          <p className="m-0 mt-1 text-sm leading-6 text-[color:var(--color-encre-faible)]">Documents trouvés dans Wikipédia, en complément de ta banque. Ils ne sont pas un chapitre officiel du programme ni une leçon validée par ton professeur.</p>
        </div>
      </div>
      <div className="grid gap-5">
        {documents.map((document) => {
          const exercices = proposerExercicesDepuisCours([{
            titre: document.titre,
            texte: document.texte,
            origine: "Wikipédia — résumé de l’article",
          }], { matiere, limite: 6 }).propositions;
          return <article key={document.url} className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
            <p className="m-0 text-xs font-bold uppercase tracking-wide text-[color:var(--color-accent)]">Lecture documentaire externe</p>
            <h3 className="mb-2 mt-2 text-xl font-bold">{document.titre}</h3>
            {document.description && <p className="mt-0 text-sm text-[color:var(--color-encre-faible)]">{document.description}</p>}
            <p className="whitespace-pre-line text-sm leading-7">{document.texte}</p>
            <a href={document.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[color:var(--color-accent)] underline">
              Lire l&apos;article et vérifier les informations <ExternalLink size={16} aria-hidden="true" />
            </a>
            <p className="mt-3 text-xs leading-5 text-[color:var(--color-encre-faible)]">Source et auteurs : Wikipédia (lien vers l&apos;article et son historique). Texte présenté sous licence <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fr" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 4.0</a>. Extrait raccourci sans réécriture, susceptible de changer. À confronter aux cours et aux sources officielles.</p>
            {exercices.length > 0 && <details className="mt-5 border-t border-[color:var(--color-bordure)] pt-4">
              <summary className="cursor-pointer text-sm font-semibold text-[color:var(--color-accent)]">S&apos;entraîner sur cet extrait ({exercices.length} questions)</summary>
              <div className="mt-4"><EntrainementAdapte exercices={exercices} /></div>
            </details>}
          </article>;
        })}
      </div>
    </section>
  );
}
