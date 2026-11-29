"use client";

import { useActionState, useState } from "react";
import { MATIERES_PROFESSEUR, MAX_MATIERES_PROFESSEUR } from "@/lib/matieres-professeur";
import { declarerMatieres, type EtatDeclarationMatieres } from "./matieres-actions";

export function DeclarationMatieres() {
  const [etat, action, attente] = useActionState<EtatDeclarationMatieres, FormData>(declarerMatieres, {});
  const [choix, setChoix] = useState<string[]>([]);
  const casesMatieres = (liste: readonly string[]) => liste.map((matiere) => {
    const selectionnee = choix.includes(matiere);
    return (
      <label key={matiere} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm leading-5 ${selectionnee ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] font-semibold" : "border-[color:var(--color-bordure)]"}`}>
        <input name="matieres" type="checkbox" value={matiere} checked={selectionnee} disabled={!selectionnee && choix.length >= MAX_MATIERES_PROFESSEUR} onChange={(e) => setChoix((liste) => e.target.checked ? [...liste, matiere] : liste.filter((m) => m !== matiere))} className="h-4 w-4 shrink-0 accent-[color:var(--color-accent)]" />
        {matiere}
      </label>
    );
  });
  return (
    <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 sm:p-8">
      <p className="m-0 mb-2 text-xs font-bold uppercase tracking-[0.1em] text-[color:var(--color-accent)]">Ton compte professeur</p>
      <h1 className="m-0 text-2xl font-semibold">Quelles matières enseignes-tu ?</h1>
      <p className="mt-3 text-sm leading-6 text-[color:var(--color-encre-faible)]">
        Pour protéger les cours de tes collègues, sélectionne tes matières avant de continuer. Tu pourras créer autant de classes que nécessaire, mais uniquement dans ces matières. Ce choix est enregistré une seule fois.
      </p>
      <form action={action} className="mt-6 grid gap-5">
        <fieldset className="grid min-w-0 grid-cols-2 gap-2 border-0 p-0 sm:grid-cols-3">
          <legend className="sr-only">Matières enseignées</legend>
          {casesMatieres(MATIERES_PROFESSEUR.slice(0, 15))}
        </fieldset>
        <details className="rounded-xl border border-[color:var(--color-bordure)] p-3">
          <summary className="cursor-pointer text-sm font-semibold">Voir les autres matières et spécialités</summary>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">{casesMatieres(MATIERES_PROFESSEUR.slice(15))}</div>
        </details>
        <p className="m-0 text-sm text-[color:var(--color-encre-faible)]">{choix.length} matière{choix.length > 1 ? "s" : ""} sélectionnée{choix.length > 1 ? "s" : ""}</p>
        {etat.message ? <p role="alert" className="m-0 text-sm text-[color:var(--color-erreur)]">{etat.message}</p> : null}
        <button className="bouton bouton-primaire justify-self-start" disabled={attente || choix.length === 0}>
          {attente ? "Enregistrement…" : "Confirmer mes matières"}
        </button>
      </form>
    </section>
  );
}
