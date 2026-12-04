import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronRight, Dumbbell, LibraryBig, Search, Sparkles } from "lucide-react";
import { ComplementsDocumentaires } from "@/components/banque/ComplementsDocumentaires";
import { AccesIndisponible, EnTetePage } from "@/components/study/ui";
import {
  affectationsDeLaBanque, ressourcesPour, type AffectationBanque, type NiveauBanque,
} from "@/lib/banque-informations";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { chercherDocumentsPublics } from "@/lib/banque-documentaire-serveur";
import { matieresDeclareesDuProfesseur } from "@/lib/matieres-professeur-serveur";
import { projetDuProfesseur } from "@/lib/projet-professeur-serveur";
import { seancesDuProfesseur } from "@/lib/espace-professeur";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { contexteApp } from "@/lib/v6/contexte";
import { affectationsAvecNiveaux } from "@/lib/niveaux-banque-serveur";
import { ChoixNiveau } from "./ChoixNiveau";

export const metadata: Metadata = {
  title: "Banque d'informations",
  description: "Ressources pédagogiques classées par matière et niveau d'enseignement.",
};
export const dynamic = "force-dynamic";

function niveauLisible(niveau: NiveauBanque) {
  return niveau === "premiere" ? "Première" : niveau === "terminale" ? "Terminale" : niveau === "seconde" ? "Seconde" : "Première et Terminale possibles";
}

function titreAffectation(affectation: AffectationBanque) {
  return `${affectation.matiere} · ${affectation.classe ?? "Classe à renseigner"}`;
}

/** Pas de classe ou de matière reçue de l'URL comme preuve d'accès. */
export default async function BanqueInformationsProfesseur({
  searchParams,
}: {
  searchParams: Promise<{ selection?: string; q?: string }>;
}) {
  const ctx = await contexteApp();
  if (!ctx.roles.professeur) return <AccesIndisponible />;

  const client = clientUtilisateur(ctx.jeton);
  const [declarations, projet, coursLus, seances] = await Promise.all([
    matieresDeclareesDuProfesseur(ctx.jeton),
    projetDuProfesseur(ctx.jeton),
    client.rpc("mes_cours"),
    seancesDuProfesseur(ctx.jeton, 120),
  ]);
  const cours = ((coursLus.data ?? []) as {
    id: string; matiere: string; classe: string | null; enseigne: boolean;
  }[]).filter((c) => c.enseigne);
  // Les cours vérifiés sont prioritaires. Les souhaits de l'inscription ne
  // servent qu'à choisir un parcours public avant l'ouverture d'une classe.
  const affectations = await affectationsAvecNiveaux(ctx.jeton, ctx.personne.profileId,
    affectationsDeLaBanque(declarations, cours, projet.enseignements));
  const params = await searchParams;
  const selection = affectations.find((a) => a.cle === params.selection) ?? affectations[0] ?? null;
  const recherche = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const ressources = selection ? ressourcesPour(selection, recherche) : [];
  const documents = selection && recherche.length >= 3 && ressources.length === 0
    ? await chercherDocumentsPublics(recherche) : [];
  const coursPublies = selection?.coursId ? seances.filter((s) =>
    s.teaching_space_id === selection.coursId && s.state === "publiee" &&
    (!recherche || s.title.toLocaleLowerCase("fr").includes(recherche.toLocaleLowerCase("fr")))) : [];
  const fichesClassees = [...ressources].sort((a, b) => Number(Boolean(parcoursPourRessource(b.id))) - Number(Boolean(parcoursPourRessource(a.id))));

  return (
    <>
      <EnTetePage
        sourcil="L'atelier pédagogique"
        titre="Ta bibliothèque de cours"
        sousTitre="Des chapitres structurés, des méthodes pour apprendre et des exercices corrigés, adaptés à ta matière."
      />

      {coursLus.error ? <p role="alert" className="mb-5 text-sm text-[color:var(--color-erreur)]">Les affectations de classes sont temporairement indisponibles. Seules les matières déclarées et les classes souhaitées à l&apos;inscription peuvent apparaître.</p> : null}

      {affectations.length === 0 ? (
        <section className="panneau max-w-2xl p-6">
          <h2 className="m-0 text-xl font-bold">Commençons par vos enseignements</h2>
          <p className="text-[color:var(--color-encre-faible)]">Pour afficher une banque adaptée, indiquez vos matières et vos classes. Sans cette information, nous ne pouvons pas choisir un programme à votre place.</p>
          <Link className="bouton bouton-primaire" href="/professeur/classes">Renseigner mes enseignements</Link>
        </section>
      ) : (
        <>
          <nav aria-label="Choisir un enseignement pour la banque" className="mb-6">
            <p className="mb-2 text-sm font-bold text-[color:var(--color-encre)]">Choisis ta matière</p>
            <div className="flex flex-wrap gap-2">
              {affectations.map((a) => (
                <Link
                  key={a.cle}
                  href={`/app/prof/banque?selection=${encodeURIComponent(a.cle)}`}
                  aria-current={selection?.cle === a.cle ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center rounded-xl border px-4 py-2 text-sm font-semibold no-underline transition-colors ${selection?.cle === a.cle
                    ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] text-[color:var(--color-accent)]"
                    : "border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] text-[color:var(--color-encre)] hover:border-[color:var(--color-accent)]"}`}
                >
                  {titreAffectation(a)}
                </Link>
              ))}
            </div>
          </nav>

          {selection ? (
            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
              <div className="min-w-0">
                <section className="mb-5 overflow-hidden rounded-[1.65rem] border border-[light-dark(#ead7e0,var(--color-bordure))] bg-gradient-to-br from-[light-dark(#fff,var(--color-surface))] via-[light-dark(#fdf6f9,var(--color-surface-douce))] to-[light-dark(#f7e8ef,var(--color-rose-clair))] p-5 shadow-[0_12px_42px_-30px_#703b52] sm:p-7">
                  <div className="flex items-center gap-3">
                    <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#eed3e0] text-[#803f5b]"><LibraryBig aria-hidden="true" size={27} /></span>
                    <div className="min-w-0">
                      <p className="m-0 text-xs font-bold uppercase tracking-[.13em] text-[light-dark(#87445f,var(--color-accent))]">Ta sélection · ressources associées</p>
                      <h2 className="m-0 mt-1 text-2xl font-extrabold tracking-tight">{selection.matiere}</h2>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold"><span className="rounded-full bg-[color:var(--color-surface)] px-3 py-1.5">{selection.classe ?? "Sans classe"}</span><span className="rounded-full bg-[color:var(--color-surface)] px-3 py-1.5">{selection.voie === "professionnelle" ? "Professionnelle" : selection.serie ?? (selection.voie === "technologique" ? "Technologique" : selection.voie === "generale" ? "Générale" : "Toutes voies")}</span><span className="rounded-full bg-[color:var(--color-surface)] px-3 py-1.5">{niveauLisible(selection.niveau)}</span></div>
                    </div>
                  </div>
                  {selection.voie === "professionnelle" ? <p className="mb-0 mt-4 text-sm leading-6">Les fiches de révision ne sont pas encore adaptées à la voie professionnelle. Vos cours et devoirs restent accessibles.</p> : null}
                  {selection.origine !== "cours" ? <p className="mb-0 mt-4 text-sm leading-6 text-[color:var(--color-encre-faible)]">{selection.origine === "inscription" ? "Cette classe vient de votre inscription. Créez ou rejoignez son cours pour y publier des documents." : "Vous avez déclaré cette matière, mais pas encore de classe. Précisez votre niveau pour accéder aux ressources correspondantes."}</p> : null}
                  {selection.niveauCommun ? <p className="mb-0 mt-4 rounded-xl border border-[light-dark(#ead4df,var(--color-bordure))] bg-[color:var(--color-surface)] p-3 text-sm text-[light-dark(#78435c,var(--color-accent))]">Le niveau <strong>{niveauLisible(selection.niveau)}</strong> est fixé pour toute la classe par son responsable. <Link href="/professeur/classes" className="font-bold underline">Voir ma classe</Link></p> : <ChoixNiveau key={selection.cle} selection={selection.cle} actuel={selection.niveau} classe={selection.classe} />}
                </section>

                <form action="/app/prof/banque" method="get" role="search" className="mb-6 flex flex-col gap-2 sm:flex-row">
                  <input type="hidden" name="selection" value={selection.cle} />
                  <label className="sr-only" htmlFor="recherche-banque">Rechercher dans cette banque</label>
                  <div className="relative min-w-0 flex-1">
                    <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[color:var(--color-encre-faible)]" size={20} aria-hidden="true" />
                    <input id="recherche-banque" name="q" type="search" maxLength={100} defaultValue={recherche} className="champ w-full pl-12" placeholder={`Rechercher en ${selection.matiere.toLowerCase()}…`} />
                  </div>
                  <button type="submit" className="bouton bouton-primaire">Rechercher</button>
                </form>
                <p className="-mt-4 mb-6 text-xs leading-5 text-[color:var(--color-encre-faible)]">Recherche dans les chapitres de ta matière. En l&apos;absence de résultat, seules les recherches publiques peuvent consulter des sources externes ; aucun cours privé ni donnée d&apos;élève n&apos;est envoyé.</p>

                {coursPublies.length > 0 ? (
                  <section aria-labelledby="cours-publies-banque" className="mb-7">
                    <h3 id="cours-publies-banque" className="mb-3 text-lg font-bold">Déjà dans votre cours</h3>
                    <div className="grid gap-2">
                      {coursPublies.map((seance) => (
                        <Link href={`/studio/${seance.id}`} key={seance.id} className="flex min-h-14 items-center gap-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] px-4 py-3 no-underline hover:border-[color:var(--color-accent)]">
                          <BookOpen size={19} className="shrink-0 text-[color:var(--color-accent)]" aria-hidden="true" />
                          <span className="min-w-0 flex-1 font-semibold text-[color:var(--color-encre)]">{seance.title}</span>
                          <span className="text-xs text-[color:var(--color-encre-faible)]">Votre séance</span>
                        </Link>
                      ))}
                    </div>
                  </section>
                ) : null}

                <section aria-labelledby="ressources-banque">
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 id="ressources-banque" className="m-0 text-xl font-extrabold tracking-tight">Explorer les chapitres</h3>
                    <span className="text-sm text-[color:var(--color-encre-faible)]">{ressources.filter((r) => parcoursPourRessource(r.id)).length} chapitres détaillés · {ressources.length} fiches</span>
                  </div>
                  {ressources.length === 0 ? (
                    <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-6">
                      <p className="m-0 font-bold">Pas encore de fiche pour cette sélection.</p>
                      <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{recherche ? documents.length ? "Des documents externes sont proposés ci-dessous, à vérifier avant de les utiliser en cours." : "Essayez un autre mot-clé ou effacez votre recherche." : "La bibliothèque est en cours de constitution. Nous n'affichons pas de fiches d'une autre matière pour remplir la page."}</p>
                    </div>
                  ) : <div className="grid gap-3 sm:grid-cols-2">
                    {fichesClassees.map((ressource) => (
                      <article key={ressource.id} className="group flex min-w-0 flex-col rounded-[1.45rem] border border-[light-dark(#e8dfe3,var(--color-bordure))] bg-[color:var(--color-surface)] p-5 shadow-[0_5px_25px_-24px_#69324b] transition-all hover:-translate-y-0.5 hover:border-[#c89baa] hover:shadow-[0_15px_36px_-26px_#69324b] sm:p-6">
                        <div className="mb-4 flex items-center justify-between"><span className="grid size-11 place-items-center rounded-[0.85rem] bg-[light-dark(#f7e7ee,var(--color-rose-clair))] text-[light-dark(#864a64,var(--color-accent))]">{ressource.type === "mathematiques" || ressource.type === "physique" ? <Sparkles size={21} aria-hidden="true" /> : <BookOpen size={21} aria-hidden="true" />}</span><ArrowUpRight size={19} className="text-[light-dark(#a58b96,var(--color-rose-decor))] transition-colors group-hover:text-[light-dark(#80415d,var(--color-accent))]" aria-hidden="true" /></div>
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-[light-dark(#864a64,var(--color-accent))]">
                          <span>{ressource.matiere === "Histoire-géographie" ? ressource.type === "histoire" ? "Histoire" : "Géographie" : ressource.matiere}</span>
                          <span>{ressource.niveau === "tous" ? "Notion transversale" : `${niveauLisible(ressource.niveau)} ${ressource.voie === "technologique" ? "technologique" : ressource.voie === "generale" ? "générale" : ""}`}</span>
                        </div>
                        <h4 className="m-0 text-lg font-extrabold leading-snug tracking-tight">{ressource.titre}</h4>
                        <p className="mb-3 mt-2 line-clamp-3 flex-1 text-sm leading-6 text-[light-dark(#665b61,var(--color-encre-faible))]">{ressource.resume}</p>
                        <p className="my-3 text-xs font-semibold text-[light-dark(#827780,var(--color-encre-faible))]">{parcoursPourRessource(ressource.id) ? `${parcoursPourRessource(ressource.id)!.parties.length} parties · ${parcoursPourRessource(ressource.id)!.exercices.length} exercices corrigés` : "Fiche synthèse · question corrigée"}</p>
                        <div className="grid grid-cols-2 gap-2 border-t border-[light-dark(#eee2e8,var(--color-bordure))] pt-4">
                          <Link href={`/app/prof/banque/chapitres/${ressource.id}?selection=${encodeURIComponent(selection.cle)}`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[#81445f] px-3 text-xs font-bold text-white no-underline hover:bg-[#6a334e]"><BookOpen size={16} aria-hidden="true" /> Leçon</Link>
                          <Link href={`/app/prof/banque/chapitres/${ressource.id}?selection=${encodeURIComponent(selection.cle)}&onglet=exercices`} className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-[light-dark(#dec9d2,var(--color-bordure-forte))] bg-[color:var(--color-surface)] px-3 text-xs font-bold text-[light-dark(#79415a,var(--color-accent))] no-underline hover:bg-[light-dark(#f9eaf1,var(--color-survol))]"><Dumbbell size={16} aria-hidden="true" /> S&apos;exercer <ChevronRight size={14} aria-hidden="true" /></Link>
                        </div>
                      </article>
                    ))}
                  </div>}
                </section>
                <ComplementsDocumentaires documents={documents} matiere={selection.matiere} />
              </div>

              <aside className="order-first rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 lg:order-last">
                <h3 className="m-0 flex items-center gap-2 text-base font-bold"><Sparkles size={19} aria-hidden="true" className="text-[color:var(--color-accent)]" /> Préparer pour votre classe</h3>
                <p className="mt-3 text-sm leading-6 text-[color:var(--color-encre-faible)]">Ces fiches sont des points de départ. Elles ne remplacent pas le cours du professeur : vérifiez et adaptez les exemples avant publication.</p>
                {selection.coursId ? (
                  <div className="grid gap-2">
                    <Link href={`/studio?cours=${selection.coursId}#creer-une-seance`} className="bouton bouton-primaire justify-center">Créer une séance</Link>
                    <Link href={`/professeur/devoirs/nouveau?cours=${selection.coursId}`} className="bouton bouton-secondaire justify-center">Donner un devoir</Link>
                  </div>
                ) : <Link href="/professeur/classes" className="bouton bouton-secondaire">Créer ou rejoindre la classe</Link>}
                <div className="mt-5 border-t border-[color:var(--color-bordure)] pt-4 text-sm">
                  <Link href="/studio/exercices" className="font-semibold text-[color:var(--color-accent)] underline">Banque d&apos;exercices</Link>
                  <p className="mb-0 mt-2 text-[color:var(--color-encre-faible)]">Chaque chapitre détaillé relie déjà ses explications à ses exercices. Votre banque d&apos;exercices personnelle reste accessible ici.</p>
                </div>
              </aside>
            </div>
          ) : null}
        </>
      )}

      <p className="mb-0 mt-8 text-sm text-[color:var(--color-encre-faible)]">Vous utilisiez les ateliers ? <Link href="/app/prof/ateliers" className="font-semibold underline">Retrouver mes ateliers</Link>.</p>
    </>
  );
}
