"use client";

import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { NiveauBanque } from "@/lib/banque-informations";
import { reglerNiveauBanque } from "./actions";

export function ChoixNiveau({ selection, actuel, classe }: { selection: string; actuel: NiveauBanque; classe: string | null }) {
  const [etat, action, attente] = useActionState(reglerNiveauBanque, {});
  return <form action={action} className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-[#ebd9e1] bg-[#fff9fb] p-4">
    <input type="hidden" name="selection" value={selection} />
    <div className="min-w-[170px] flex-1">
      <label htmlFor="choix-niveau-banque" className="mb-1.5 block text-sm font-bold text-[#72394f]">Quel niveau pour {classe || "tes élèves"} ?</label>
      <select id="choix-niveau-banque" className="champ w-full bg-[color:var(--color-surface)]" name="niveau" defaultValue={actuel === "inconnu" ? "" : actuel} required>
        {actuel === "inconnu" ? <option value="" disabled>Choisir le niveau</option> : null}
        <option value="seconde">Seconde</option>
        <option value="premiere">Première</option>
        <option value="terminale">Terminale</option>
      </select>
    </div>
    <button className="bouton bouton-primaire" disabled={attente}>{attente ? "Enregistrement…" : "Enregistrer"}</button>
    {etat.message ? <p role={etat.ok ? "status" : "alert"} className="m-0 flex w-full items-center gap-2 text-sm text-[#72394f]">{etat.ok ? <CheckCircle2 size={16} aria-hidden="true" /> : null}{etat.message}</p> : null}
    <p className="m-0 w-full text-xs leading-5 text-[#735d67]">Le chiffre dans « STI2D2 » est souvent le numéro du groupe, pas le niveau. Ton choix filtre seulement ta banque ; il ne modifie pas la classe de tes collègues.</p>
  </form>;
}
