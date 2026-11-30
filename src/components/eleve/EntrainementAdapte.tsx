"use client";

import { useState } from "react";
import type { PropositionExercice } from "@/lib/revision/propositions-depuis-cours";

/** Entraînement facultatif fondé sur une source publiée, distinct des exercices notés. */
export function EntrainementAdapte({ exercices }: { exercices: readonly PropositionExercice[] }) {
  const [numero, setNumero] = useState(0);
  const [reponse, setReponse] = useState("");
  const [indiceVisible, setIndiceVisible] = useState(false);
  const [correctionVisible, setCorrectionVisible] = useState(false);
  if (exercices.length === 0) return null;

  const question = exercices[numero]!;
  const estRedaction = question.kind === "texte";
  const correctionAuto = !estRedaction && reponse.trim().length > 0
    ? question.kind === "qcm"
      ? reponse === question.bonne
      : Number.isFinite(Number(reponse.replace(",", "."))) &&
        Math.abs(Number(reponse.replace(",", ".")) - Number(question.bonne.replace(",", "."))) <=
          Math.max(Number(question.tolerance.replace(",", ".")) || 0, 0.0000001)
    : null;

  function suivante() {
    setNumero((actuel) => (actuel + 1) % exercices.length);
    setReponse("");
    setIndiceVisible(false);
    setCorrectionVisible(false);
  }

  return (
    <div className="rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-6" data-testid="entrainement-adapte">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="m-0 text-sm font-bold text-[color:var(--color-accent)]">Entraînement complémentaire · {numero + 1}/{exercices.length}</p>
        <span className="rounded-full border border-[color:var(--color-bordure)] px-3 py-1 text-xs">Non noté</span>
      </div>
      <h3 className="m-0 mb-4 text-lg font-semibold leading-relaxed">{question.enonce}</h3>

      {question.kind === "qcm" ? (
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm text-[color:var(--color-encre-faible)]">Choisis une réponse</legend>
          {question.choix.map((choix, index) => (
            <label key={`${question.id}-${index}`} className="flex cursor-pointer items-start gap-3 rounded-xl border border-[color:var(--color-bordure)] p-3">
              <input type="radio" name={`exercice-${numero}`} checked={reponse === String(index + 1)} onChange={() => { setReponse(String(index + 1)); setCorrectionVisible(false); }} className="mt-1" />
              <span>{choix}</span>
            </label>
          ))}
        </fieldset>
      ) : estRedaction ? (
        <label className="block text-sm font-medium">
          Ta réponse
          <textarea value={reponse} onChange={(event) => setReponse(event.target.value)} rows={4} className="mt-2 block w-full rounded-xl border border-[color:var(--color-bordure)] bg-transparent p-3" placeholder="Rédige ta réponse en t'appuyant sur le cours…" />
        </label>
      ) : (
        <label className="block text-sm font-medium">
          Ton résultat
          <input type="text" inputMode="decimal" value={reponse} onChange={(event) => { setReponse(event.target.value); setCorrectionVisible(false); }} className="mt-2 block w-full rounded-xl border border-[color:var(--color-bordure)] bg-transparent p-3" placeholder="Ex. 12,5" />
        </label>
      )}

      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" className="bouton bouton-secondaire" onClick={() => setIndiceVisible((visible) => !visible)}>{indiceVisible ? "Masquer l'indice" : "Un indice"}</button>
        <button type="button" className="bouton bouton-primaire" onClick={() => setCorrectionVisible(true)} disabled={!reponse.trim()}>{estRedaction ? "Comparer avec le cours" : "Vérifier"}</button>
        <button type="button" className="bouton bouton-discret" onClick={suivante}>{numero === exercices.length - 1 ? "Recommencer" : "Question suivante"}</button>
      </div>

      {indiceVisible ? <p className="mt-4 rounded-xl bg-[color:var(--color-surface-douce)] p-3 text-sm">{question.indice}</p> : null}
      {correctionVisible ? (
        <section className="mt-4 rounded-xl border border-[color:var(--color-bordure)] p-4" aria-live="polite">
          <p className="m-0 font-semibold">
            {estRedaction ? "À comparer avec la source — pas de correction automatique" : correctionAuto ? "Bonne réponse !" : "À revoir avec l'explication"}
          </p>
          <p className="mb-0 mt-2 text-sm leading-6">{question.explication}</p>
        </section>
      ) : null}
      <p className="mb-0 mt-5 border-t border-[color:var(--color-bordure)] pt-3 text-xs leading-5 text-[color:var(--color-encre-faible)]">
        Source : {question.source}. Questions d&apos;entraînement créées à partir des passages publiés ; elles ne sont pas validées ni notées par ton professeur.
      </p>
    </div>
  );
}
