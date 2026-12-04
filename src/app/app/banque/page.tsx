import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, ClipboardList, Dumbbell, Search } from "lucide-react";
import { ComplementsDocumentaires } from "@/components/banque/ComplementsDocumentaires";
import { RubriqueCoursEleve } from "@/components/study/Rubriques";
import { EnTetePage, EtatErreur } from "@/components/study/ui";
import { banquesDesCoursSuivis, ressourcesPour } from "@/lib/banque-informations";
import { rubriquesProfesseur } from "@/lib/banque-chapitres-professeur";
import { chercherDocumentsPublics } from "@/lib/banque-documentaire-serveur";
import { choisirBanqueAutorisee, devoirsDuCoursDansLaBanque, lienBanque, lienFicheBanque } from "@/lib/banque-navigation";
import { choisirVueBanque, lienVueBanque } from "@/lib/banque-rubriques";
import { devoirsDeLEleve } from "@/lib/devoirs";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { mesCours, seancesParChapitre } from "@/lib/v6/cours";
import { contexteApp, idRequete } from "@/lib/v6/contexte";
import { affectationsAvecNiveaux } from "@/lib/niveaux-banque-serveur";

export const metadata: Metadata = {
  title: "Banque d'informations",
  description: "Comprendre et réviser les notions liées à tes cours.",
};
export const dynamic = "force-dynamic";

/** Une banque visible par l'élève seulement si le cours fait partie de ses affectations vérifiées. */
export default async function BanqueInformationsEleve({ searchParams }: {
  searchParams: Promise<{ selection?: string | string[]; cours?: string | string[]; q?: string | string[]; vue?: string | string[] }>;
}) {
  const ctx = await contexteApp();
  const cours = await mesCours(ctx.jeton);
  if (cours === null) return <>
    <RubriqueCoursEleve actif="/app/banque" />
    <EnTetePage titre="Banque d'informations" />
    <EtatErreur requestId={idRequete()} action={<Link href="/app/banque" className="bouton bouton-secondaire">Réessayer</Link>} />
  </>;

  const affectations = await affectationsAvecNiveaux(ctx.jeton, null, banquesDesCoursSuivis(cours));
  const params = await searchParams;
  const selection = choisirBanqueAutorisee(affectations, params);
  const recherche = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const ressources = selection ? ressourcesPour(selection, recherche) : [];
  const fichesClassees = [...ressources].sort((a, b) => Number(Boolean(parcoursPourRessource(b.id))) - Number(Boolean(parcoursPourRessource(a.id))));
  const chapitresComplets = ressources.filter((r) => parcoursPourRessource(r.id)).length;
  const [chapitresDuProfesseur, devoirs] = selection?.coursId
    ? await Promise.all([seancesParChapitre(ctx.jeton, selection.coursId), devoirsDeLEleve(ctx.jeton, selection.coursId)])
    : [[], []];
  const leconsDeMaClasse = rubriquesProfesseur(chapitresDuProfesseur ?? [], recherche);
  const devoirsDuCours = devoirsDuCoursDansLaBanque(devoirs, selection?.coursId ?? null, recherche);
  const vue = choisirVueBanque(params.vue, {
    lecons: leconsDeMaClasse.length, devoirs: devoirsDuCours.length, ressources: ressources.length,
  }, recherche);
  // Recherche volontaire uniquement, sur un terme public. Jamais de devoir
  // privé ni de notes de classe envoyés à l'encyclopédie externe.
  const documents = selection && vue === "revisions" && recherche.length >= 3 && ressources.length === 0 && leconsDeMaClasse.length === 0 && devoirsDuCours.length === 0
    ? await chercherDocumentsPublics(recherche) : [];

  return <>
    <RubriqueCoursEleve actif="/app/banque" />
    <EnTetePage titre="Banque d'informations" sousTitre="Tes leçons, tes devoirs et tes révisions, matière par matière." />

    {affectations.length === 0 ? (
      <section className="panneau max-w-2xl p-6">
        <h2 className="m-0 text-lg font-bold">Tes cours apparaîtront ici</h2>
        <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">Ton professeur t&apos;ajoute à ta classe. Dès que ton compte est activé, tu retrouves ici les banques des matières de tes cours. Tu n&apos;as pas de code de classe à saisir.</p>
      </section>
    ) : <>
      <nav aria-label="Choisir une matière" className="-mx-4 mb-5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="flex w-max min-w-full gap-2 sm:w-auto sm:flex-wrap">
        {affectations.map((a, index) => {
          const memeLibelle = (autre: typeof a) => autre.matiere === a.matiere && autre.classe === a.classe;
          const groupeEnDouble = affectations.some((autre, i) => i !== index && memeLibelle(autre));
          const numeroGroupe = affectations.slice(0, index + 1).filter(memeLibelle).length;
          const enseignants = cours.find((c) => c.id === a.coursId)?.enseignants;
          return <Link href={lienBanque(a)} key={a.coursId ?? a.cle}
            aria-current={selection?.coursId === a.coursId && selection?.cle === a.cle ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 flex-col items-start justify-center rounded-xl border px-4 py-2 text-sm font-semibold no-underline transition-colors hover:border-[color:var(--color-accent)] ${selection?.coursId === a.coursId && selection?.cle === a.cle
              ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] text-[color:var(--color-accent)]"
              : "border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] text-[color:var(--color-encre)]"}`}>
            <span>{a.matiere} · {a.classe ?? "Ma classe"}</span>
            {groupeEnDouble ? <span className="mt-1 text-xs font-normal opacity-80">Cours {numeroGroupe}{enseignants ? ` · ${enseignants}` : ""}</span> : null}
          </Link>;
        })}
        </div>
      </nav>

      {!selection ? <section role="status" className="panneau mb-6 max-w-2xl p-6">
        <h2 className="m-0 text-lg font-bold">Ce cours n’est pas dans tes affectations</h2>
        <p className="mt-2 text-sm leading-6">Le lien a peut-être changé. Choisis l’une de tes matières ci-dessus pour retrouver les ressources de ta classe.</p>
      </section> : null}

      {selection ? <>
        <section className="mb-6 border-b border-[color:var(--color-bordure)] pb-5">
          <p className="m-0 text-sm font-semibold text-[color:var(--color-accent)]">Ta matière</p>
          <h2 className="mb-1 mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{selection.matiere}</h2>
          <p className="m-0 text-sm text-[color:var(--color-encre-faible)]">{selection.classe ?? "Classe non précisée"} · {selection.voie === "professionnelle" ? "Voie professionnelle" : selection.serie ?? (selection.voie === "technologique" ? "Voie technologique" : selection.voie === "generale" ? "Voie générale" : "Voie à préciser")}</p>
          {selection.voie === "professionnelle" ? <p className="mb-0 mt-3 text-sm">Les fiches de révision ne sont pas encore adaptées à la voie professionnelle. Les cours et devoirs de ton professeur restent accessibles.</p> : null}
          {selection.niveau === "inconnu" && selection.voie === "technologique" ? <p className="mb-0 mt-3 text-sm text-[color:var(--color-accent)]">La classe ne précise pas le niveau. Les fiches de première et terminale sont identifiées séparément.</p> : null}
        </section>

        <form action="/app/banque" method="get" role="search" className="mb-3 flex max-w-3xl flex-col gap-2 sm:flex-row">
          <input type="hidden" name={selection.coursId ? "cours" : "selection"} value={selection.coursId ?? selection.cle} />
          <label className="sr-only" htmlFor="recherche-banque-eleve">Chercher dans les cours, les devoirs et les fiches</label>
          <div className="relative min-w-0 flex-1">
            <Search size={19} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[color:var(--color-encre-faible)]" />
            <input id="recherche-banque-eleve" name="q" type="search" maxLength={100} defaultValue={recherche} className="champ w-full pl-12" placeholder={`Une notion en ${selection.matiere.toLowerCase()}…`} />
          </div>
          <button type="submit" className="bouton bouton-primaire">Rechercher</button>
        </form>
        <details className="mb-6 max-w-3xl text-sm text-[color:var(--color-encre-faible)]">
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-[color:var(--color-accent)]">Comment fonctionne la recherche ?</summary>
          <p className="mb-0 mt-1 leading-6">Elle couvre tes cours, tes devoirs et les fiches de révision. Sans résultat, elle peut proposer un document Wikipédia public ; aucun contenu privé n&apos;est transmis.</p>
        </details>

        <nav aria-label="Choisir ce que tu veux faire" className="mb-7 grid max-w-3xl grid-cols-3 gap-1 rounded-2xl bg-[color:var(--color-rose-clair)] p-1.5">
          {([
            { cle: "cours" as const, label: "Leçons", compte: leconsDeMaClasse.length },
            { cle: "devoirs" as const, label: "Devoirs", compte: devoirsDuCours.length },
            { cle: "revisions" as const, label: "Réviser", compte: ressources.length },
          ]).map((rubrique) => <Link key={rubrique.cle} href={lienVueBanque(selection, rubrique.cle, recherche)}
            aria-current={vue === rubrique.cle ? "page" : undefined}
            className={`flex min-h-12 flex-col items-center justify-center rounded-xl px-1 py-2 text-center text-sm font-bold no-underline transition-colors sm:flex-row sm:gap-2 ${vue === rubrique.cle
              ? "bg-[color:var(--color-surface)] text-[color:var(--color-accent)] shadow-sm"
              : "text-[color:var(--color-encre)] hover:bg-[color:var(--color-surface)]/60"}`}>
            <span>{rubrique.label}</span><span className="text-sm opacity-70">{rubrique.compte}</span>
          </Link>)}
        </nav>

        {vue === "cours" ? <section aria-labelledby="lecons-classe" className="panneau-onglet max-w-4xl">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="lecons-classe" className="m-0 text-xl font-bold">Les chapitres de mon professeur</h3>
          <span className="text-sm text-[color:var(--color-encre-faible)]">{leconsDeMaClasse.length} chapitre{leconsDeMaClasse.length > 1 ? "s" : ""}</span>
        </div>
        {chapitresDuProfesseur === null ? <p role="alert" className="mb-5 text-sm text-[color:var(--color-erreur)]">Les leçons de ta classe ne peuvent pas être chargées pour le moment. Réessaie dans un instant.</p>
          : leconsDeMaClasse.length ? <div className="mb-8 grid max-w-4xl gap-3 sm:grid-cols-2">
            {leconsDeMaClasse.map((chapitre) => <article key={chapitre.id} className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
              <p className="m-0 mb-2 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">Publié dans ta classe · {selection.matiere}</p>
              <h4 className="m-0 text-lg font-bold">{chapitre.titre}</h4>
              <p className="mb-3 mt-2 text-sm text-[color:var(--color-encre-faible)]">{chapitre.lecons.length} leçon{chapitre.lecons.length > 1 ? "s" : ""} avec le cours du professeur et les exercices associés.</p>
              <ul className="m-0 grid list-none gap-3 p-0">
                {chapitre.lecons.map((lecon) => <li key={lecon.id} className="border-t border-[color:var(--color-bordure)] pt-3">
                  <p className="mb-2 mt-0 text-sm font-semibold">{lecon.titre}</p>
                  <div className="flex flex-wrap gap-2">
                    <Link className="bouton bouton-primaire text-sm" href={`/app/seances/${lecon.id}`}><BookOpen size={16} aria-hidden="true" /> Lire la leçon</Link>
                    <Link className="bouton bouton-secondaire text-sm" href={`/app/seances/${lecon.id}?onglet=exercices`}><Dumbbell size={16} aria-hidden="true" /> Exercices</Link>
                  </div>
                </li>)}
              </ul>
            </article>)}
          </div> : <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
            <p className="m-0 font-semibold">{recherche ? "Aucune leçon ne correspond à ta recherche." : "Ton professeur n’a pas encore publié de leçon."}</p>
            <p className="mb-4 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">Tu peux avancer avec des chapitres de révision en attendant.</p>
            <Link href={lienVueBanque(selection, "revisions", recherche)} className="bouton bouton-secondaire">Consulter les révisions</Link>
          </div>}
        </section> : null}

        {vue === "devoirs" ? <section aria-labelledby="devoirs-banque" className="panneau-onglet mb-8 max-w-4xl">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 id="devoirs-banque" className="m-0 text-xl font-bold">Devoirs liés à cette matière</h3>
            <Link href="/app/devoirs" className="text-sm font-bold text-[color:var(--color-accent)]">Tous mes devoirs</Link>
          </div>
          {devoirsDuCours.length > 0 ? <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
            {devoirsDuCours.slice(0, 8).map((devoir) => <li key={devoir.id} className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
              <p className="m-0 mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]"><ClipboardList size={15} aria-hidden="true" /> Travail du professeur</p>
              <h4 className="mb-1 mt-2 text-base font-bold">{devoir.titre}</h4>
              {devoir.chapitreNom ? <p className="mb-3 mt-0 text-sm text-[color:var(--color-encre-faible)]">{devoir.chapitreNom}</p> : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <Link className="bouton bouton-secondaire text-sm" href={`/app/devoirs/${devoir.id}`}>Voir le devoir</Link>
                <Link className="bouton bouton-primaire text-sm" href={`/app/devoirs/${devoir.id}/parcours`}>Comprendre et réviser</Link>
              </div>
            </li>)}
          </ul> : <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
            <p className="m-0 font-semibold">{recherche ? "Aucun devoir ne correspond à ta recherche." : "Pas de devoir publié dans cette matière pour le moment."}</p>
            <p className="mb-4 mt-2 text-sm text-[color:var(--color-encre-faible)]">En attendant, entraîne-toi sur une notion de ton programme.</p>
            <Link href={lienVueBanque(selection, "revisions", recherche)} className="bouton bouton-secondaire">Passer aux révisions</Link>
          </div>}
        </section> : null}

        {vue === "revisions" ? <section aria-labelledby="revisions-banque" className="panneau-onglet max-w-4xl">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="revisions-banque" className="m-0 text-xl font-bold">Choisis une notion à réviser</h3>
          <span className="text-sm text-[color:var(--color-encre-faible)]">{chapitresComplets} chapitre{chapitresComplets > 1 ? "s" : ""} détaillé{chapitresComplets > 1 ? "s" : ""} · {ressources.length} fiche{ressources.length > 1 ? "s" : ""}</span>
        </div>
        {ressources.length ? <div className="grid max-w-4xl gap-3 sm:grid-cols-2">
          {fichesClassees.map((r) => <article key={r.id} className="flex min-w-0 flex-col rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 transition-colors hover:border-[color:var(--color-accent)]">
            <span className="mb-2 text-sm font-bold text-[color:var(--color-accent)]">{r.niveau === "premiere" ? "Première" : r.niveau === "terminale" ? "Terminale" : r.niveau === "seconde" ? "Seconde" : "Notion transversale"} · {r.matiere === "Histoire-géographie" ? r.type === "histoire" ? "Histoire" : "Géographie" : r.matiere}</span>
            <h4 className="m-0 text-base font-bold">{r.titre}</h4>
            <p className="mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{r.resume}</p>
            <p className="mb-3 mt-auto text-sm font-semibold text-[color:var(--color-encre-faible)]">{parcoursPourRessource(r.id) ? `Chapitre complet · ${parcoursPourRessource(r.id)!.parties.length} parties · ${parcoursPourRessource(r.id)!.exercices.length} exercices corrigés` : "Fiche de révision · une question corrigée"}</p>
            <div className="flex flex-wrap gap-2 border-t border-[color:var(--color-bordure)] pt-3">
              <Link className="bouton bouton-primaire text-sm" href={lienFicheBanque(selection, r.id, false, recherche)}><BookOpen size={16} aria-hidden="true" /> La leçon</Link>
              <Link className="bouton bouton-secondaire text-sm" href={lienFicheBanque(selection, r.id, true, recherche)}><Dumbbell size={16} aria-hidden="true" /> Exercices</Link>
            </div>
          </article>)}
        </div> : <div className="max-w-3xl rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-6">
          <p className="m-0 font-semibold">Aucune fiche correspondante pour le moment.</p>
          <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">{recherche ? leconsDeMaClasse.length ? "Une leçon de ton professeur correspond à cette recherche. Ouvre l'onglet Leçons." : documents.length ? "Des documents complémentaires sont proposés plus bas. Ils restent distincts des chapitres de ton professeur." : "Essaie un autre mot-clé ou demande une leçon à ton professeur." : "Nous ajoutons progressivement les fiches publiques. Les autres matières ne sont pas mélangées à la tienne."}</p>
          {selection.coursId ? <Link href={`/app/cours/${selection.coursId}`} className="mt-3 inline-flex items-center gap-2 font-semibold text-[color:var(--color-accent)] underline"><BookOpen size={17} /> Voir mon cours</Link> : null}
        </div>}
        <ComplementsDocumentaires documents={documents} matiere={selection.matiere} />
        </section> : null}
      </> : null}
    </>}
  </>;
}
