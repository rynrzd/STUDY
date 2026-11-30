import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Dumbbell, LibraryBig, Search, Sparkles } from "lucide-react";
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

export const metadata: Metadata = {
  title: "Banque d'informations",
  description: "Ressources pédagogiques classées par matière et niveau d'enseignement.",
};
export const dynamic = "force-dynamic";

function niveauLisible(niveau: NiveauBanque) {
  return niveau === "premiere" ? "Première" : niveau === "terminale" ? "Terminale" : niveau === "seconde" ? "Seconde" : "Niveau à préciser";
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
  const affectations = affectationsDeLaBanque(declarations, cours, projet.enseignements);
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
        sourcil="Ressources pédagogiques"
        titre="Banque d'informations"
        sousTitre="Explorez les chapitres de vos matières avec leurs leçons, exercices et corrections, puis préparez votre séance."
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
            <p className="mb-2 text-sm font-bold text-[color:var(--color-encre)]">Vos banques par enseignement</p>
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
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
              <div className="min-w-0">
                <section className="mb-5 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[color:var(--color-rose-clair)] text-[color:var(--color-accent)]"><LibraryBig aria-hidden="true" size={24} /></span>
                    <div className="min-w-0">
                      <p className="m-0 text-xs font-bold uppercase tracking-[.10em] text-[color:var(--color-accent)]">Votre banque sélectionnée</p>
                      <h2 className="m-0 mt-1 text-xl font-extrabold">{selection.matiere}</h2>
                      <p className="m-0 mt-1 text-sm text-[color:var(--color-encre-faible)]">{selection.classe ?? "Classe non précisée"} · {selection.serie ?? (selection.voie === "technologique" ? "Voie technologique" : selection.voie === "generale" ? "Voie générale" : "Voie à préciser")} · {niveauLisible(selection.niveau)}</p>
                    </div>
                  </div>
                  {selection.origine !== "cours" ? <p className="mb-0 mt-4 text-sm leading-6 text-[color:var(--color-encre-faible)]">{selection.origine === "inscription" ? "Cette classe vient de votre inscription. Créez ou rejoignez son cours pour y publier des documents." : "Vous avez déclaré cette matière, mais pas encore de classe. Précisez votre niveau pour accéder aux ressources correspondantes."}</p> : null}
                  {selection.niveau === "inconnu" && selection.voie === "technologique" ? <p className="mb-0 mt-3 text-sm text-[color:var(--color-accent)]">Le niveau n&apos;est pas indiqué dans le nom de la classe : les ressources de première et terminale technologiques sont présentées ensemble, avec leur niveau précisé.</p> : null}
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
                <p className="-mt-4 mb-6 text-xs leading-5 text-[color:var(--color-encre-faible)]">Si aucune fiche ne correspond, la recherche peut consulter Wikipédia avec les seuls mots saisis. Les séances, devoirs et données des élèves ne sont jamais transmis.</p>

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
                    <h3 id="ressources-banque" className="m-0 text-lg font-bold">Chapitres et fiches pédagogiques</h3>
                    <span className="text-sm text-[color:var(--color-encre-faible)]">{ressources.filter((r) => parcoursPourRessource(r.id)).length} chapitres détaillés · {ressources.length} fiches</span>
                  </div>
                  {ressources.length === 0 ? (
                    <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-6">
                      <p className="m-0 font-bold">Pas encore de fiche pour cette sélection.</p>
                      <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{recherche ? documents.length ? "Des documents externes sont proposés ci-dessous, à vérifier avant de les utiliser en cours." : "Essayez un autre mot-clé ou effacez votre recherche." : "La bibliothèque est en cours de constitution. Nous n'affichons pas de fiches d'une autre matière pour remplir la page."}</p>
                    </div>
                  ) : <div className="overflow-hidden rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)]">
                    {fichesClassees.map((ressource) => (
                      <article key={ressource.id} className="border-b border-[color:var(--color-bordure)] p-5 transition-colors last:border-b-0 hover:bg-[color:var(--color-surface-douce)] sm:p-6">
                        <div className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-[color:var(--color-accent)]">
                          <span>{ressource.type === "geographie" ? "Géographie" : ressource.type === "histoire" ? "Histoire" : ressource.type === "technologie" ? "Technologie" : ressource.type === "physique" ? ressource.matiere === "Enseignement scientifique" ? "Sciences" : "Physique-chimie" : ressource.type === "methode" ? "Méthode" : "Mathématiques"}</span>
                          <span>{ressource.niveau === "tous" ? "Notion transversale" : `${niveauLisible(ressource.niveau)} ${ressource.voie === "technologique" ? "technologique" : ressource.voie === "generale" ? "générale" : ""}`}</span>
                        </div>
                        <h4 className="m-0 text-lg font-bold leading-snug">{ressource.titre}</h4>
                        <p className="mb-3 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{ressource.resume}</p>
                        <p className="my-3 text-xs font-semibold text-[color:var(--color-encre-faible)]">{parcoursPourRessource(ressource.id) ? `Chapitre détaillé · ${parcoursPourRessource(ressource.id)!.parties.length} parties de leçon · ${parcoursPourRessource(ressource.id)!.exercices.length} exercices corrigés` : "Fiche de révision · une question corrigée"}</p>
                        <div className="flex flex-wrap gap-2 border-t border-[color:var(--color-bordure)] pt-4">
                          <Link href={`/app/prof/banque/chapitres/${ressource.id}?selection=${encodeURIComponent(selection.cle)}`} className="bouton bouton-primaire text-sm"><BookOpen size={17} aria-hidden="true" /> Voir la leçon</Link>
                          <Link href={`/app/prof/banque/chapitres/${ressource.id}?selection=${encodeURIComponent(selection.cle)}&onglet=exercices`} className="bouton bouton-secondaire text-sm"><Dumbbell size={17} aria-hidden="true" /> Exercices</Link>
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
