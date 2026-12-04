"use client";

import { useActionState } from "react";
import { GraduationCap } from "lucide-react";
import { reglerNiveauClasse } from "./actions";

export function NiveauClasse({ classe, libelle, actuel, responsable }: {
  classe: string; libelle: string; actuel: string | null; responsable: boolean;
}) {
  const [etat, action, attente] = useActionState(reglerNiveauClasse, {});
  const nomNiveau = actuel === "premiere" ? "Première" : actuel === "terminale" ? "Terminale" : actuel === "seconde" ? "Seconde" : "À choisir";
  return <section className="mb-5 rounded-2xl border border-[light-dark(#ecd9e1,var(--color-bordure))] bg-[light-dark(#fff9fb,var(--color-surface-douce))] p-4 sm:p-5" aria-label="Niveau de la classe">
    <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[light-dark(#f0dbe4,var(--color-rose-clair))] text-[light-dark(#804761,var(--color-accent))]"><GraduationCap size={21} aria-hidden="true" /></span><div><h3 className="m-0 text-base font-bold">Niveau scolaire de {libelle}</h3><p className="m-0 text-xs text-[light-dark(#75636b,var(--color-encre-faible))]">Commun aux professeurs et aux élèves · {nomNiveau}</p></div></div>
    {responsable ? <form action={action} className="mt-4 flex flex-wrap items-end gap-2">
      <input type="hidden" name="classe" value={classe} />
      <label className="min-w-[170px] flex-1 text-sm font-bold">Niveau actuel
        <select className="champ mt-1.5 w-full bg-[color:var(--color-surface)]" name="niveau" defaultValue={actuel ?? ""} required><option value="" disabled>Choisir</option><option value="seconde">Seconde</option><option value="premiere">Première</option><option value="terminale">Terminale</option></select>
      </label>
      <button className="bouton bouton-primaire" disabled={attente}>{attente ? "Enregistrement…" : "Mettre à jour"}</button>
      {etat.message ? <p role={etat.ok ? "status" : "alert"} className="m-0 w-full text-sm text-[light-dark(#78435c,var(--color-accent))]">{etat.message}</p> : null}
    </form> : <p className="mb-0 mt-3 text-xs leading-5 text-[light-dark(#75636b,var(--color-encre-faible))]">Seul le responsable peut modifier le niveau partagé. Tes ressources pédagogiques suivront celui de la classe.</p>}
  </section>;
}
