import Link from "next/link";
import { BookOpen, Bookmark, BookmarkCheck, Dumbbell, FileText, HandHelping, Sparkles } from "lucide-react";
import { Entraide } from "@/components/app/Entraide";
import { EntrainementAdapte } from "@/components/eleve/EntrainementAdapte";
import { VueSeance } from "@/components/seance/VueSeance";
import { RenduDocument } from "@/components/studio/RenduDocument";
import { BoutonHorsLigne } from "@/components/study/HorsLigne";
import { LectureSeance } from "@/components/study/LectureSeance";
import { NotePrivee } from "@/components/study/NotePrivee";
import { MesPassagesIncompris, PassagesIncomprisClasse } from "@/components/study/PassagesIncompris";
import { QuestionsDeLaSeance } from "@/components/study/QuestionsDeLaSeance";
import { AccesIndisponible, EnTetePage, Etiquette, EtatVide, ICONE, Panneau, dateLisible } from "@/components/study/ui";
import { dejaSignales } from "@/lib/moderation";
import { affectationsDeLaBanque, banquesDesCoursSuivis, ressourcesPour } from "@/lib/banque-informations";
import { parametresBanque } from "@/lib/banque-navigation";
import { idParcoursAssocie, parcoursPourRessource } from "@/lib/banque-parcours";
import { filsDeLaSeance } from "@/lib/parcours-eleve";
import { proposerExercicesDepuisCours } from "@/lib/revision/propositions-depuis-cours";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { contexteApp } from "@/lib/v6/contexte";
import { exercicesDeLaSeance, mesCours, notePersonnelle, paragraphesDeLaSeance, reperesDeLaSeance, seanceDetail } from "@/lib/v6/cours";
import { mesPassagesIncompris, passagesIncomprisDeLaSeance } from "@/lib/v6/passages";
import { questionsDeLaSeance } from "@/lib/v6/questions-seance";
import { basculerRepere, sEntrainer } from "../actions";

export const metadata = { title: "Séance" };
export const dynamic = "force-dynamic";

const ONGLETS = [
  { cle: "cours", libelle: "Cours" },
  { cle: "exercices", libelle: "Exercices" },
  { cle: "questions", libelle: "Questions" },
] as const;

/**
 * E03 — Séance. Lire, comprendre et agir au même endroit : la prose à
 * gauche (720 px au plus), les outils, le repère « à revoir » et la note
 * privée à droite (sous le cours sur téléphone). La source et sa version
 * sont visibles. Une séance d'une autre classe, ou un brouillon, n'est « pas
 * accessible » — sans titre ni autre indice.
 */
export default async function PageSeance({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ onglet?: string }>;
}) {
  const ctx = await contexteApp();
  const { id } = await params;
  const { onglet: ongletDemande } = await searchParams;
  const onglet = ONGLETS.some((o) => o.cle === ongletDemande) ? ongletDemande! : "cours";

  const seance = await seanceDetail(ctx.jeton, id);
  // Un élève ne voit qu'une séance publiée ; un brouillon reste au Studio.
  if (seance === null || (seance.etat !== "publiee" && !ctx.roles.professeur)) {
    return <AccesIndisponible retour="/app/cours" />;
  }

  const [exercices, note, reperes, salon, fils, signales, questionsClasse, mesPassages, passagesClasse, cours] = await Promise.all([
    exercicesDeLaSeance(ctx.jeton, id),
    notePersonnelle(ctx.jeton, id),
    reperesDeLaSeance(ctx.jeton, id),
    clientUtilisateur(ctx.jeton).from("salons").select("id, class_id").eq("teaching_space_id", seance.coursId).maybeSingle(),
    onglet === "questions" ? filsDeLaSeance(ctx.jeton, id) : Promise.resolve([]),
    onglet === "questions" ? dejaSignales(ctx.jeton) : Promise.resolve(new Set<string>()),
    onglet === "questions" ? questionsDeLaSeance(ctx.jeton, ctx.personne.profileId, id) : Promise.resolve([]),
    ctx.roles.eleve ? mesPassagesIncompris(ctx.jeton, id) : Promise.resolve(null),
    ctx.roles.professeur ? passagesIncomprisDeLaSeance(ctx.jeton, id) : Promise.resolve(null),
    mesCours(ctx.jeton),
  ]);
  // STU-08 : d'où vient la séance — matière, classe ou groupe, chapitre — et
  // qui l'enseigne.
  const leCours = (cours ?? []).find((c) => c.id === seance.coursId) ?? null;
  const origine = [seance.matiere, leCours?.classe, seance.chapitre].filter(Boolean).join(" · ");
  const affectationParCours = (cours ? banquesDesCoursSuivis(cours) : []).find((a) => a.coursId === seance.coursId);
  const affectation = affectationParCours ?? (leCours ? affectationsDeLaBanque([], [{
    id: leCours.id, matiere: leCours.matiere, classe: leCours.classe, enseigne: true,
  }], [])[0] : null);
  const ressourcesAutorisees = affectation ? ressourcesPour(affectation) : [];
  const chapitreAssocie = idParcoursAssocie(
    ressourcesAutorisees.map((r) => r.id), seance.titre, seance.chapitre,
    exercices.map((e) => e.notion).filter((n): n is string => Boolean(n)),
  );
  const ressourceAssociee = ressourcesAutorisees.find((r) => r.id === chapitreAssocie) ?? null;
  // Un compte cumulant les deux rôles reste dans la banque professeur quand
  // il lit sa propre séance, et dans la banque élève pour un cours suivi.
  const racineBanque = ctx.roles.professeur && (!ctx.roles.eleve || leCours?.enseigne)
    ? "/app/prof/banque" : "/app/banque";
  const selectionBanque = affectation ? `?${racineBanque === "/app/banque"
    ? parametresBanque(affectation).toString()
    : `selection=${encodeURIComponent(affectation.cle)}`}` : "";
  const lienLecon = ressourceAssociee ? `${racineBanque}/chapitres/${ressourceAssociee.id}${selectionBanque}` : `${racineBanque}${selectionBanque}`;
  const lienExercices = ressourceAssociee ? `${racineBanque}/chapitres/${ressourceAssociee.id}${selectionBanque}${selectionBanque ? "&" : "?"}onglet=exercices` : `${racineBanque}${selectionBanque}`;

  const propositionsAdaptees = ctx.roles.eleve && seance.etat === "publiee"
    ? proposerExercicesDepuisCours(paragraphesDeLaSeance(seance)
      .filter((texte) => texte.trim().length >= 20)
      .map((texte) => ({ texte: texte.slice(0, 12_000), titre: seance.titre, origine: "Cours publié" })),
    { matiere: seance.matiere ?? "", limite: 6 }).propositions
    : [];
  const trigonometrieAbordee = propositionsAdaptees.some((p) => p.id.startsWith("trigonometrie-"));

  const salonLien =
    salon.data && (salon.data as { class_id: string | null }).class_id
      ? `/app/classes/${(salon.data as { class_id: string }).class_id}/salons/${(salon.data as { id: string }).id}`
      : null;

  return (
    <>
      <EnTetePage
        filAriane={[
          { href: "/app/cours", libelle: "Mes cours" },
          { href: `/app/cours/${seance.coursId}`, libelle: seance.matiere ?? "Cours" },
          ...(seance.chapitre ? [{ href: `/app/cours/${seance.coursId}`, libelle: seance.chapitre }] : []),
        ]}
        sourcil={origine || null}
        titre={seance.titre}
        sousTitre={
          <>
            {seance.objectif ? <span className="block">{seance.objectif}</span> : null}
            {leCours?.enseignants ? <span className="meta block">Avec {leCours.enseignants}</span> : null}
          </>
        }
      />

      <nav className="onglets-liens mb-6" aria-label="Sections de la séance">
        {ONGLETS.map((o) => (
          <Link key={o.cle} href={`/app/seances/${id}${o.cle === "cours" ? "" : `?onglet=${o.cle}`}`} aria-current={onglet === o.cle ? "page" : undefined}>
            {o.libelle}
            {o.cle === "exercices" && exercices.length > 0 ? ` (${exercices.length})` : ""}
          </Link>
        ))}
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          {onglet === "cours" ? (
            <>
            <LectureSeance seance={id} salonQuestion={salonLien} incompris={ctx.roles.eleve && seance.etat === "publiee" && mesPassages !== null}>
              <article className="panneau lecture max-w-none">
                <p className="meta m-0 mb-4 flex flex-wrap items-center gap-2">
                  <FileText size={14} strokeWidth={1.75} aria-hidden="true" />
                  Source : {seance.matiere ?? "cours"}
                  {seance.versionNumero ? ` · version ${seance.versionNumero}` : ""}
                  {seance.publieeLe ? ` · publiée le ${dateLisible(seance.publieeLe)}` : ""}
                  {seance.etat !== "publiee" ? <Etiquette ton="attention">Aperçu enseignant — non publiée</Etiquette> : null}
                </p>
                {seance.document ? (
                  <RenduDocument document={seance.document.document} reglages={seance.document.reglages} revisionId={seance.versionId ?? undefined} />
                ) : null}
                {seance.blocs.length > 0 ? (
                  <VueSeance
                    seance={{
                      id: seance.id,
                      title: seance.titre,
                      objective: null,
                      state: seance.etat as "publiee",
                      scheduled_for: null,
                      published_at: seance.publieeLe,
                      updated_at: seance.majLe,
                      teaching_space_id: seance.coursId,
                      chapter_id: null,
                    }}
                    blocs={[...seance.blocs]}
                    libelleCours={seance.matiere ?? "Cours"}
                    sansEntete
                  />
                ) : null}
                {seance.document === null && seance.blocs.length === 0 ? (
                  <p className="m-0 text-[color:var(--color-encre-faible)]">Cette séance ne contient pas encore de contenu écrit.</p>
                ) : null}
              </article>
            </LectureSeance>
            {trigonometrieAbordee ? <section className="mt-5 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6" aria-labelledby="methode-trigo">
              <p className="m-0 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">Méthode de révision complémentaire</p>
              <h2 id="methode-trigo" className="mb-3 mt-2 text-lg font-bold">Trigonométrie : comprendre point par point</h2>
              <ol className="m-0 grid gap-3 pl-5 text-sm leading-6">
                <li><strong>Repère le triangle rectangle.</strong> Choisis l&apos;angle aigu étudié et identifie l&apos;hypoténuse, le côté opposé et le côté adjacent.</li>
                <li><strong>Choisis la formule.</strong> Sinus = opposé ÷ hypoténuse ; cosinus = adjacent ÷ hypoténuse ; tangente = opposé ÷ adjacent.</li>
                <li><strong>Remplace les valeurs connues.</strong> Isole la longueur cherchée avant de calculer, sans confondre les côtés.</li>
                <li><strong>Vérifie ton résultat.</strong> Mets ta calculatrice en degrés si l&apos;angle est donné en degrés, puis arrondis seulement à la fin.</li>
              </ol>
              <p className="mb-0 mt-3 text-xs text-[color:var(--color-encre-faible)]">Ce rappel de méthode complète la leçon de ton professeur ; il ne la remplace pas.</p>
            </section> : null}
            <section className="mt-5 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
              <h2 className="m-0 flex items-center gap-2 text-lg font-bold"><Dumbbell size={20} className="text-[color:var(--color-accent)]" aria-hidden="true" /> Pour t&apos;entraîner après la leçon</h2>
              <p className="my-3 text-sm leading-6 text-[color:var(--color-encre-faible)]">{propositionsAdaptees.length > 0 ? `${propositionsAdaptees.length} questions complémentaires ont été construites à partir du texte de cette séance, sans modifier les exercices du professeur.` : ressourceAssociee ? `La banque propose un parcours complémentaire sur « ${ressourceAssociee.titre} ».` : "Retrouve les exercices publiés par ton professeur ou explore la banque de ta matière."}</p>
              <Link href={`/app/seances/${id}?onglet=exercices`} className="bouton bouton-secondaire"><Dumbbell size={17} aria-hidden="true" /> Voir les exercices de cette leçon</Link>
            </section>
            </>
          ) : onglet === "exercices" ? (
            <div className="grid gap-5">
            {exercices.length === 0 ? (
              <EtatVide
                icone={Dumbbell}
                titre="Pas d'exercice publié pour cette séance"
                texte={propositionsAdaptees.length ? "Ton professeur n'a pas encore publié d'exercice noté ici. Tu peux essayer l'entraînement complémentaire ci-dessous." : "Ton professeur n'a pas encore publié d'exercice dans cette séance. Tu peux explorer les ressources de ta matière."}
              />
            ) : (
              <Panneau titre="S'entraîner sur cette séance">
                <ol className="m-0 grid list-decimal gap-3 pl-5">
                  {exercices.map((e) => (
                    <li key={e.versionId}>
                      <p className="m-0 font-medium">{e.enonce}</p>
                      <p className="meta m-0 mt-1">
                        {e.kind === "qcm" ? "Choix multiple" : e.kind === "numerique" ? "Réponse numérique" : "Réponse rédigée"}
                        {e.notion ? ` · ${e.notion}` : ""} · version {e.version}
                      </p>
                    </li>
                  ))}
                </ol>
                <form action={sEntrainer} className="mt-5">
                  <input type="hidden" name="titre" value={seance.titre} />
                  {exercices.map((e) => (
                    <input key={e.versionId} type="hidden" name="version" value={e.versionId} />
                  ))}
                  <button type="submit" className="bouton bouton-primaire">
                    <Dumbbell {...ICONE} /> Commencer l&apos;entraînement
                  </button>
                </form>
              </Panneau>
            )}
            {propositionsAdaptees.length > 0 ? <section aria-label="Entraînement à partir de la leçon">
              <EntrainementAdapte exercices={propositionsAdaptees} />
            </section> : null}
            <section className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6">
              <p className="m-0 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">Complément de la banque d&apos;informations</p>
              <h2 className="mb-2 mt-2 text-lg font-bold">{ressourceAssociee ? ressourceAssociee.titre : "Comprendre avant de s'entraîner"}</h2>
              <p className="mb-4 mt-0 text-sm leading-6 text-[color:var(--color-encre-faible)]">{ressourceAssociee ? `Cette fiche publique propose ${parcoursPourRessource(ressourceAssociee.id)?.exercices.length ?? 1} exercices corrigés et les explications correspondantes. Elle complète les exercices du professeur sans les modifier.` : "Recherche les explications et les exercices d'un chapitre de ta matière dans la banque."}</p>
              <div className="flex flex-wrap gap-2">
                <Link href={lienLecon} className="bouton bouton-secondaire"><BookOpen size={17} aria-hidden="true" /> {ressourceAssociee ? "Revoir la leçon" : "Trouver une leçon"}</Link>
                {ressourceAssociee ? <Link href={lienExercices} className="bouton bouton-primaire"><Dumbbell size={17} aria-hidden="true" /> Exercices complémentaires</Link> : null}
              </div>
            </section>
            </div>
          ) : (
            <div className="grid gap-8">
              <QuestionsDeLaSeance questions={questionsClasse} salonLien={salonLien} seance={id} />
              <Entraide seance={id} fils={fils} moi={ctx.personne.profileId} signales={[...signales]} />
            </div>
          )}
        </div>

        <aside className="grid content-start gap-4" aria-label="Outils de la séance">
          <section className="panneau">
            <h2 className="titre-bloc mb-3">Outils</h2>
            <div className="grid gap-2">
              <Link href={`/app/fiches/nouvelle?seance=${id}`} className="bouton bouton-primaire justify-between">
                <span className="inline-flex items-center gap-2">
                  <Sparkles {...ICONE} /> Créer ma fiche
                </span>
                <span aria-hidden="true">›</span>
              </Link>
              <Link href={`/app/aide?seance=${id}`} className="bouton bouton-secondaire justify-start">
                <HandHelping {...ICONE} /> Débloque-moi
              </Link>
              {exercices.length > 0 ? (
                <Link href={`/app/seances/${id}?onglet=exercices`} className="bouton bouton-secondaire justify-start">
                  <Dumbbell {...ICONE} /> M&apos;entraîner
                </Link>
              ) : null}
              <BoutonHorsLigne seance={id} autorise={ctx.copiesLocales && seance.etat === "publiee"} />
              {ctx.roles.eleve ? (
                <form action={basculerRepere}>
                  <input type="hidden" name="seance" value={id} />
                  <input type="hidden" name="kind" value="a_revoir" />
                  <input type="hidden" name="actif" value={reperes.aRevoir ? "non" : "oui"} />
                  <button type="submit" className="bouton bouton-discret w-full justify-start" aria-pressed={reperes.aRevoir}>
                    {reperes.aRevoir ? <BookmarkCheck {...ICONE} /> : <Bookmark {...ICONE} />}
                    {reperes.aRevoir ? "Marquée à revoir" : "Marquer à revoir"}
                  </button>
                </form>
              ) : null}
            </div>
          </section>
          <PassagesIncomprisClasse passages={passagesClasse} />
          {ctx.roles.eleve ? <MesPassagesIncompris seance={id} passages={mesPassages} /> : null}
          {ctx.roles.eleve ? (
            <section className="panneau">
              <NotePrivee key={ctx.personne.profileId} proprietaire={ctx.personne.profileId} autoriserBrouillon={ctx.copiesLocales} seance={id} initiale={note.corps} revision={note.revision} />
              <p className="meta m-0 mt-3">Ni tes professeurs ni l&apos;administration ne lisent cette note.</p>
            </section>
          ) : null}
        </aside>
      </div>
    </>
  );
}
