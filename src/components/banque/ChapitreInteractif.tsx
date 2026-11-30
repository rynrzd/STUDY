"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Dumbbell, ExternalLink, Lightbulb, RotateCcw } from "lucide-react";
import type { RessourceInformation } from "@/lib/banque-informations";
import type { ExerciceBanque, ParcoursBanque } from "@/lib/banque-parcours";

interface Props {
  ressource: RessourceInformation;
  parcours: ParcoursBanque | null;
  retour: string;
  modeInitial: "lecon" | "exercices";
  coursId?: string | null;
  professeur?: boolean;
}

export function ChapitreInteractif({ ressource, parcours, retour, modeInitial, coursId, professeur }: Props) {
  const [mode, setMode] = useState<"lecon" | "exercices">(modeInitial);
  const [reponses, setReponses] = useState<Record<string, string>>({});
  const [corriges, setCorriges] = useState<Record<string, boolean>>({});
  const [indices, setIndices] = useState<Record<string, boolean>>({});
  const [partieCible, setPartieCible] = useState<string | null>(null);
  const [partieARelire, setPartieARelire] = useState<string | null>(null);
  const exercices: readonly ExerciceBanque[] = parcours?.exercices ?? [{
    id: `${ressource.id}-repere`, partieId: "reperes", rubrique: "Vérifier sa compréhension", niveau: "Découvrir", type: "redaction", enonce: ressource.question,
    indice: "Relis les repères de la leçon et relève les mots importants.", correction: ressource.reponse,
  }];
  const partieDe = (id: string) => parcours?.parties.find((p) => p.id === id)?.titre ?? "Repères de la leçon";
  const reponseSaisie = (exercice: ExerciceBanque) => (reponses[exercice.id] ?? "").trim();
  const exercicesTermines = exercices.filter((exercice) => corriges[exercice.id]).length;
  const exercicesAffiches = partieCible ? exercices.filter((exercice) => exercice.partieId === partieCible) : exercices;

  useEffect(() => {
    if (mode !== "lecon" || !partieARelire) return;
    // Au changement d'onglet, React doit d'abord réinsérer la section cible.
    const frame = requestAnimationFrame(() => {
      const reduireAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById(partieARelire)?.scrollIntoView({ behavior: reduireAnimations ? "auto" : "smooth", block: "start" });
      setPartieARelire(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [mode, partieARelire]);

  return (
    <div className="mx-auto max-w-5xl">
      <Link href={retour} className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[color:var(--color-accent)] no-underline hover:underline"><ArrowLeft size={18} aria-hidden="true" /> Retour à ma banque</Link>
      <header className="mb-6 rounded-[1.4rem] border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-6 sm:p-8">
        <p className="m-0 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">{ressource.type === "geographie" ? "Géographie" : ressource.type === "histoire" ? "Histoire" : ressource.matiere} · {parcours ? "Chapitre avec exercices" : "Fiche de révision"}</p>
        <h1 className="mb-3 mt-2 text-2xl font-extrabold leading-tight sm:text-4xl">{ressource.titre}</h1>
        <p className="m-0 max-w-3xl leading-7 text-[color:var(--color-encre-faible)]">{ressource.resume}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-[color:var(--color-encre-faible)]">
          <span>{parcours?.parties.length ?? 1} partie{(parcours?.parties.length ?? 1) > 1 ? "s" : ""} à lire</span>
          <span aria-hidden="true">·</span>
          <span>{exercices.length} exercice{exercices.length > 1 ? "s" : ""} avec correction</span>
        </div>
      </header>

      <nav aria-label="Choisir le contenu du chapitre" className="mb-6 grid grid-cols-2 gap-2 rounded-2xl bg-[color:var(--color-rose-clair)] p-1.5">
        <button type="button" onClick={() => setMode("lecon")} aria-pressed={mode === "lecon"} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition-all sm:text-base ${mode === "lecon" ? "bg-[color:var(--color-surface)] text-[color:var(--color-accent)] shadow-sm" : "text-[color:var(--color-encre)] hover:bg-white/50"}`}><BookOpen size={19} aria-hidden="true" /> La leçon</button>
        <button type="button" onClick={() => { setPartieCible(null); setMode("exercices"); }} aria-pressed={mode === "exercices"} className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-sm font-bold transition-all sm:text-base ${mode === "exercices" ? "bg-[color:var(--color-surface)] text-[color:var(--color-accent)] shadow-sm" : "text-[color:var(--color-encre)] hover:bg-white/50"}`}><Dumbbell size={19} aria-hidden="true" /> Exercices ({exercices.length})</button>
      </nav>

      {mode === "lecon" ? (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_250px]">
          <div className="grid min-w-0 content-start gap-4">
            {parcours ? parcours.parties.map((partie) => (
              <section key={partie.id} id={partie.id} className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-7">
                <h2 className="m-0 mb-4 text-xl font-extrabold">{partie.titre}</h2>
                <div className="space-y-4 text-base leading-8">{partie.paragraphes.map((texte) => <p key={texte} className="m-0">{texte}</p>)}</div>
                <button type="button" onClick={() => { setPartieCible(partie.id); setMode("exercices"); }} className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[color:var(--color-accent)] underline"><Dumbbell size={17} aria-hidden="true" /> S&apos;entraîner sur cette notion</button>
              </section>
            )) : (
              <section className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-7">
                <h2 className="m-0 mb-4 text-xl font-bold">Les repères essentiels</h2>
                <ul className="m-0 grid list-disc gap-3 pl-5 leading-7">{ressource.points.map((point) => <li key={point}>{point}</li>)}</ul>
              </section>
            )}
            <section className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-7">
              <h2 className="m-0 mb-3 text-xl font-extrabold">Vérifie ce que tu as compris</h2>
              <p className="mt-0 text-sm leading-6 text-[color:var(--color-encre-faible)]">{parcours ? "Chaque exercice renvoie à un passage précis de cette leçon, avec indice et correction détaillée." : "Cette fiche propose une question corrigée. Le chapitre complet est encore en préparation."}</p>
              <button type="button" onClick={() => { setPartieCible(null); setMode("exercices"); }} className="bouton bouton-primaire">Commencer les exercices</button>
            </section>
          </div>
          <aside className="grid content-start gap-4">
            {parcours ? <section className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
              <h2 className="m-0 mb-3 text-base font-extrabold">À retenir</h2>
              <ul className="m-0 grid list-disc gap-2 pl-4 text-sm leading-6">{parcours.objectifs.map((objectif) => <li key={objectif}>{objectif}</li>)}</ul>
            </section> : null}
            {parcours?.vocabulaire.length ? <section className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
              <h2 className="m-0 mb-4 text-base font-extrabold">Les mots du chapitre</h2>
              <dl className="m-0 grid gap-3 text-sm leading-6">{parcours.vocabulaire.map(({ terme, definition }) => <div key={terme}><dt className="font-bold">{terme}</dt><dd className="m-0 text-[color:var(--color-encre-faible)]">{definition}</dd></div>)}</dl>
            </section> : null}
          </aside>
        </div>
      ) : (
        <div className="grid max-w-3xl gap-5">
          <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
            <h2 className="m-0 text-xl font-extrabold">À toi de jouer</h2>
            <p className="mb-0 mt-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">Commence par une réponse, demande un indice si besoin, puis compare avec la correction. Les réponses restent sur cet écran et ne sont pas notées par ton professeur.</p>
            <div className="mt-4 flex items-center justify-between text-sm font-bold"><span>Ta progression</span><span>{exercicesTermines} sur {exercices.length}</span></div>
            <div role="progressbar" aria-label="Exercices corrigés" aria-valuemin={0} aria-valuemax={exercices.length} aria-valuenow={exercicesTermines} className="mt-2 h-2.5 overflow-hidden rounded-full bg-[color:var(--color-rose-clair)]">
              <div className="h-full rounded-full bg-[color:var(--color-accent)] transition-[width] duration-300" style={{ width: `${exercicesTermines / exercices.length * 100}%` }} />
            </div>
          </div>
          {partieCible && parcours ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-rose-clair)] p-4 text-sm">
            <p className="m-0 font-semibold">Tu t&apos;entraînes sur : {partieDe(partieCible)}</p>
            <button type="button" className="font-bold text-[color:var(--color-accent)] underline" onClick={() => setPartieCible(null)}>Voir tous les exercices</button>
          </div> : null}
          {exercicesAffiches.map((exercice) => {
            const i = exercices.findIndex((a) => a.id === exercice.id);
            const revele = corriges[exercice.id] === true;
            const correcte = exercice.type === "qcm" && revele && Number(reponses[exercice.id]) === exercice.bonneReponse;
            return <section key={exercice.id} className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
                <span className="text-[color:var(--color-accent)]">Exercice {i + 1} · {exercice.rubrique}</span>
                <span className="rounded-lg bg-[color:var(--color-rose-clair)] px-2.5 py-1 text-[color:var(--color-encre)]">{exercice.niveau}</span>
              </div>
              <h3 className="m-0 text-lg font-bold leading-relaxed">{exercice.enonce}</h3>
              <p className="mb-4 mt-2 text-xs text-[color:var(--color-encre-faible)]">Lié à : {partieDe(exercice.partieId)}</p>
              {exercice.type === "qcm" && exercice.choix ? <fieldset disabled={revele} className="m-0 grid gap-2 border-0 p-0">
                <legend className="sr-only">Choisis ta réponse</legend>
                {exercice.choix.map((choix, index) => <label key={choix} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm leading-6 ${reponses[exercice.id] === String(index) ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)]" : "border-[color:var(--color-bordure)]"}`}>
                  <input type="radio" name={exercice.id} value={index} checked={reponses[exercice.id] === String(index)} onChange={() => { setReponses((p) => ({ ...p, [exercice.id]: String(index) })); setCorriges((p) => ({ ...p, [exercice.id]: false })); }} className="mt-1 accent-[color:var(--color-accent)]" />{choix}
                </label>)}
              </fieldset> : <label className="mt-3 block text-sm font-semibold">Ta réponse
                <textarea rows={3} value={reponses[exercice.id] ?? ""} onChange={(e) => { setReponses((p) => ({ ...p, [exercice.id]: e.target.value })); setCorriges((p) => ({ ...p, [exercice.id]: false })); }} placeholder="Écris ton raisonnement ici…" className="champ mt-2 w-full resize-y text-base font-normal" />
              </label>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={() => setIndices((p) => ({ ...p, [exercice.id]: !p[exercice.id] }))} className="bouton bouton-secondaire text-sm"><Lightbulb size={17} aria-hidden="true" /> {indices[exercice.id] ? "Masquer l'indice" : "Un indice"}</button>
                <button type="button" disabled={!reponseSaisie(exercice)} onClick={() => setCorriges((p) => ({ ...p, [exercice.id]: true }))} className="bouton bouton-primaire text-sm">{exercice.type === "qcm" ? "Vérifier" : "Comparer à la correction"}</button>
                {revele ? <button type="button" onClick={() => { setCorriges((p) => ({ ...p, [exercice.id]: false })); setReponses((p) => ({ ...p, [exercice.id]: "" })); }} className="bouton bouton-discret text-sm"><RotateCcw size={16} aria-hidden="true" /> Réessayer</button> : null}
              </div>
              {indices[exercice.id] ? <p className="mt-3 rounded-xl bg-[color:var(--color-rose-clair)] p-3 text-sm leading-6"><Lightbulb className="mr-2 inline text-[color:var(--color-accent)]" size={17} aria-hidden="true" />{exercice.indice}</p> : null}
              {revele ? <div role="status" className="mt-4 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-rose-clair)] p-4">
                {exercice.type === "qcm" ? <p className="m-0 mb-2 flex items-center gap-2 font-bold"><CheckCircle2 size={19} aria-hidden="true" />{correcte ? "Bonne réponse !" : "Regardons la correction"}</p> : <p className="m-0 mb-2 font-bold">Proposition de correction</p>}
                <p className="m-0 text-sm leading-7">{exercice.correction}</p>
                <button type="button" onClick={() => { setPartieARelire(exercice.partieId); setMode("lecon"); }} className="mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-bold text-[color:var(--color-accent)] underline"><BookOpen size={16} aria-hidden="true" /> Revoir la leçon : {partieDe(exercice.partieId)}</button>
              </div> : null}
            </section>;
          })}
          {exercicesTermines === exercices.length ? <section role="status" className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-rose-clair)] p-5 sm:p-6">
            <h2 className="m-0 flex items-center gap-2 text-xl font-bold"><CheckCircle2 size={22} aria-hidden="true" /> Parcours terminé !</h2>
            <p className="mt-3 text-sm leading-6">Tu as comparé tes réponses aux corrections des {exercices.length} exercices. Tu peux reprendre les questions difficiles ou relire le chapitre à ton rythme.</p>
            <button type="button" className="bouton bouton-primaire" onClick={() => setMode("lecon")}>Relire la leçon</button>
          </section> : null}
        </div>
      )}

      <footer className="mt-8 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 text-sm leading-6">
        <p className="m-0 text-[color:var(--color-encre-faible)]">{parcours?.precisionSource ?? "Fiche de repères éditoriale ; vérifie les notions avec le cours de ton professeur."}</p>
        <a href={ressource.source} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-10 items-center gap-2 font-bold text-[color:var(--color-accent)] underline">Programmes et ressources de référence <ExternalLink size={16} aria-hidden="true" /></a>
        {professeur && coursId ? <div className="mt-5 flex flex-wrap gap-2 border-t border-[color:var(--color-bordure)] pt-5"><Link href={`/studio?cours=${encodeURIComponent(coursId)}#creer-une-seance`} className="bouton bouton-secondaire">Préparer une séance</Link><Link href={`/professeur/devoirs/nouveau?cours=${encodeURIComponent(coursId)}&banque=${encodeURIComponent(ressource.id)}`} className="bouton bouton-primaire">Préparer un devoir sur ce chapitre</Link></div> : null}
      </footer>
    </div>
  );
}
