"use client";

import { useActionState, useState } from "react";
import { enregistrerNotions } from "@/app/professeur/devoirs/actions";
import { ETAT_DEVOIR_INITIAL } from "@/app/professeur/devoirs/etats";

export function NotionsDevoir({ devoir, notions, selection, suggestions = [] }: {
  devoir: string;
  notions: readonly { id: string; label: string }[];
  selection: readonly string[];
  suggestions?: readonly string[];
}) {
  const [etat, action, attente] = useActionState(enregistrerNotions, ETAT_DEVOIR_INITIAL);
  const [choisies, setChoisies] = useState<readonly string[]>(selection);
  return <form action={action} className="panneau mt-6">
    <input type="hidden" name="devoir" value={devoir} />
    <fieldset className="border-0 p-0">
      <legend className="titre-section">Notions à réviser</legend>
      <p>Choisissez les notions utiles au devoir. Cette sélection détermine les exercices de révision proposés à la classe.</p>
      {suggestions.length > 0 ? <div className="mb-4 rounded-xl bg-[color:var(--color-rose-clair)] p-4">
        <p className="m-0 text-sm font-semibold">Repérées dans votre titre ou vos consignes : {notions.filter(n => suggestions.includes(n.id)).map(n => n.label).join(" · ")}</p>
        <p className="my-2 text-sm">Ce sont des propositions à vérifier : rien ne s&apos;ajoute sans votre enregistrement.</p>
        <button type="button" className="bouton bouton-secondaire bouton-compact" onClick={() => setChoisies((avant) => [...new Set([...avant, ...suggestions])])}>Sélectionner ces notions</button>
      </div> : null}
      {notions.map(n => <label key={n.id} className="flex min-h-12 items-center gap-3">
        <input type="checkbox" name="notion" value={n.id} checked={choisies.includes(n.id)} onChange={(e) => setChoisies((avant) => e.target.checked ? [...avant, n.id] : avant.filter((id) => id !== n.id))} />{n.label}
      </label>)}
      {notions.length === 0 ? <p>Aucune notion associée à cet enseignement.</p> : null}
    </fieldset>
    <button className="bouton bouton-secondaire" disabled={attente}>Enregistrer les notions</button>
    {etat.etat !== "vierge" ? <p role={etat.etat === "erreur" ? "alert" : "status"}>{etat.message}</p> : null}
  </form>;
}
