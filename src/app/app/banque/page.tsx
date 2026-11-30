import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ExternalLink, Search } from "lucide-react";
import { RubriqueCoursEleve } from "@/components/study/Rubriques";
import { EnTetePage, EtatErreur } from "@/components/study/ui";
import { affectationsDeLaBanque, ressourcesPour } from "@/lib/banque-informations";
import { mesCours } from "@/lib/v6/cours";
import { contexteApp, idRequete } from "@/lib/v6/contexte";

export const metadata: Metadata = {
  title: "Banque d'informations",
  description: "Comprendre et réviser les notions liées à tes cours.",
};
export const dynamic = "force-dynamic";

/** Une banque visible par l'élève seulement si le cours fait partie de ses affectations vérifiées. */
export default async function BanqueInformationsEleve({ searchParams }: {
  searchParams: Promise<{ selection?: string; q?: string }>;
}) {
  const ctx = await contexteApp();
  const cours = await mesCours(ctx.jeton);
  if (cours === null) return <>
    <RubriqueCoursEleve actif="/app/banque" />
    <EnTetePage titre="Banque d'informations" />
    <EtatErreur requestId={idRequete()} action={<Link href="/app/banque" className="bouton bouton-secondaire">Réessayer</Link>} />
  </>;

  const affectations = affectationsDeLaBanque([], cours.filter((c) => !c.enseigne).map((c) => ({
    id: c.id, matiere: c.matiere, classe: c.classe, enseigne: true,
  })), []);
  const params = await searchParams;
  const selection = affectations.find((a) => a.cle === params.selection) ?? affectations[0] ?? null;
  const recherche = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const ressources = selection ? ressourcesPour(selection, recherche) : [];

  return <>
    <RubriqueCoursEleve actif="/app/banque" />
    <EnTetePage titre="Banque d'informations" sousTitre="Retrouve les notions de tes matières. Des repères, des exemples et des questions pour mieux comprendre." />

    {affectations.length === 0 ? (
      <section className="panneau max-w-2xl p-6">
        <h2 className="m-0 text-lg font-bold">Tes cours apparaîtront ici</h2>
        <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">Dès que tu auras rejoint une classe, AvecStudy affichera la banque adaptée aux matières que tu suis.</p>
      </section>
    ) : <>
      <nav aria-label="Choisir une matière" className="mb-5 flex flex-wrap gap-2">
        {affectations.map((a) => (
          <Link href={`/app/banque?selection=${encodeURIComponent(a.cle)}`} key={a.cle}
            aria-current={selection?.cle === a.cle ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-xl border px-4 py-2 text-sm font-semibold no-underline ${selection?.cle === a.cle
              ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] text-[color:var(--color-accent)]"
              : "border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] text-[color:var(--color-encre)]"}`}>{a.matiere} · {a.classe ?? "Ma classe"}</Link>
        ))}
      </nav>

      {selection ? <>
        <section className="mb-5 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
          <p className="m-0 text-xs font-bold uppercase tracking-[.10em] text-[color:var(--color-accent)]">La banque de ton cours</p>
          <h2 className="mb-1 mt-2 text-xl font-bold">{selection.matiere}</h2>
          <p className="m-0 text-sm text-[color:var(--color-encre-faible)]">{selection.classe ?? "Classe non précisée"} · {selection.serie ?? (selection.voie === "technologique" ? "Voie technologique" : selection.voie === "generale" ? "Voie générale" : "Voie à préciser")}</p>
          {selection.niveau === "inconnu" && selection.voie === "technologique" ? <p className="mb-0 mt-3 text-sm text-[color:var(--color-accent)]">La classe ne précise pas le niveau. Les fiches de première et terminale sont identifiées séparément.</p> : null}
        </section>

        <form action="/app/banque" method="get" role="search" className="mb-6 flex max-w-3xl flex-col gap-2 sm:flex-row">
          <input type="hidden" name="selection" value={selection.cle} />
          <label className="sr-only" htmlFor="recherche-banque-eleve">Chercher une notion</label>
          <div className="relative min-w-0 flex-1">
            <Search size={19} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[color:var(--color-encre-faible)]" />
            <input id="recherche-banque-eleve" name="q" type="search" maxLength={100} defaultValue={recherche} className="champ w-full pl-12" placeholder={`Une notion en ${selection.matiere.toLowerCase()}…`} />
          </div>
          <button type="submit" className="bouton bouton-primaire">Rechercher</button>
        </form>

        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 text-lg font-bold">Pour comprendre et t&apos;entraîner</h3>
          <span className="text-sm text-[color:var(--color-encre-faible)]">{ressources.length} fiche{ressources.length > 1 ? "s" : ""}</span>
        </div>
        {ressources.length ? <div className="grid max-w-4xl gap-3 sm:grid-cols-2">
          {ressources.map((r) => <article key={r.id} className="flex min-w-0 flex-col rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
            <span className="mb-2 text-xs font-bold text-[color:var(--color-accent)]">{r.niveau === "premiere" ? "Première" : r.niveau === "terminale" ? "Terminale" : "Notion transversale"} · {r.type === "histoire" ? "Histoire" : r.type === "geographie" ? "Géographie" : r.type === "technologie" ? "Technologie" : r.type === "physique" ? "Physique" : r.type === "methode" ? "Méthode" : "Mathématiques"}</span>
            <h4 className="m-0 text-base font-bold">{r.titre}</h4>
            <p className="mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{r.resume}</p>
            <details className="mt-auto border-t border-[color:var(--color-bordure)] pt-3">
              <summary className="cursor-pointer text-sm font-bold text-[color:var(--color-accent)]">Comprendre cette notion</summary>
              <ul className="my-3 list-disc space-y-2 pl-5 text-sm leading-6">{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
              <div className="rounded-xl bg-[color:var(--color-rose-clair)] p-3 text-sm leading-6">
                <p className="m-0 font-bold">À toi de jouer</p>
                <p className="mb-0 mt-2">{r.question}</p>
                <details className="mt-3"><summary className="cursor-pointer font-semibold underline">Afficher la correction</summary><p className="mb-0 mt-2">{r.reponse}</p></details>
              </div>
              <a href={r.source} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[color:var(--color-accent)] underline">Ressource officielle <ExternalLink size={15} aria-hidden="true" /></a>
            </details>
          </article>)}
        </div> : <div className="max-w-3xl rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-6">
          <p className="m-0 font-semibold">Aucune fiche correspondante pour le moment.</p>
          <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{recherche ? "Essaie un autre mot-clé." : "Nous ajoutons progressivement les chapitres vérifiés. Les autres matières ne sont pas mélangées à la tienne."}</p>
          <Link href={`/app/cours/${selection.coursId}`} className="mt-3 inline-flex items-center gap-2 font-semibold text-[color:var(--color-accent)] underline"><BookOpen size={17} /> Voir mon cours</Link>
        </div>}
      </> : null}
    </>}
  </>;
}
