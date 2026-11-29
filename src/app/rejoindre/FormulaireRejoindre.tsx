"use client";

import Link from "next/link";
import { useActionState } from "react";
import { BoutonEnvoi, Champ, RetourFormulaire, type EtatFormulaire } from "@/components/study/formulaire";
import { rejoindre } from "./actions";

export function FormulaireRejoindre({ codeInitial, professeur = false, matieresAutorisees = [] }: { codeInitial?: string; professeur?: boolean; matieresAutorisees?: readonly string[] }) {
  const [etat, action] = useActionState<EtatFormulaire, FormData>(rejoindre, {});
  return (
    <form action={action} noValidate>
      <RetourFormulaire etat={etat} />
      {etat.ok ? (
        <Link href="/app" className="bouton bouton-primaire w-full">
          Ouvrir mon espace
        </Link>
      ) : (
        <>
          <Champ
            libelle="Code de classe"
            nom="code"
            requis
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={14}
            valeur={etat.valeurs?.code ?? codeInitial}
            erreurs={etat.champs?.code?.filter(Boolean)}
            aide="10 lettres ou chiffres, donnés par le responsable de la classe."
            className="champ font-mono uppercase tracking-[0.2em]"
          />
          {professeur ? <div>
            <label className="etiquette" htmlFor="matiere-rejoindre">Matière enseignée</label>
            <select className="champ" id="matiere-rejoindre" name="matiere" required defaultValue={etat.valeurs?.matiere ?? matieresAutorisees[0] ?? ""}>
              {matieresAutorisees.map((matiere) => <option key={matiere} value={matiere}>{matiere}</option>)}
            </select>
            <p className="aide-champ">Choisis une matière déjà déclarée sur ton compte.</p>
            {matieresAutorisees.length === 0 ? <p role="alert" className="aide-champ text-[color:var(--color-erreur)]">Déclare d&apos;abord tes matières depuis l&apos;espace professeur.</p> : null}
            {etat.champs?.matiere?.map((message) => <p key={message} role="alert" className="aide-champ">{message}</p>)}
          </div> : null}
          <BoutonEnvoi enCours="Vérification…" className="w-full">
            Envoyer ma demande
          </BoutonEnvoi>
        </>
      )}
    </form>
  );
}
