"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { creerClasse, type EtatCreationClasse } from "./actions";
import { nomNormalise, type EnseignementSouhaite } from "@/lib/projet-professeur";
import { contexteDeClasse } from "@/lib/banque-informations";

export function FormulaireCreationClasse({ retour, proposition, classesExistantes = [], matieresAutorisees }: {
  retour?: { document: string; revision: string };
  proposition?: EnseignementSouhaite;
  classesExistantes?: readonly { label: string; matieres: readonly string[] }[];
  matieresAutorisees: readonly string[];
}) {
  const [etat, action, attente] = useActionState<EtatCreationClasse, FormData>(creerClasse, {});
  const [classe, setClasse] = useState("");
  const [matiere, setMatiere] = useState(matieresAutorisees[0] ?? "");
  const classeExistante = classe.trim().length >= 2 ? classesExistantes.find((c) => nomNormalise(c.label) === nomNormalise(classe)) : undefined;
  const niveauPropose = proposition ? contexteDeClasse(proposition.classe).niveau : "inconnu";
  if (proposition) return (
    <form action={action} className="flex flex-wrap items-center gap-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-4" noValidate>
      <input type="hidden" name="classe" value={proposition.classe} />
      <input type="hidden" name="matiere" value={proposition.matiere} />
      {niveauPropose === "inconnu" ? <label className="etiquette">Niveau réel
        <select name="niveau" className="champ" defaultValue="" required><option value="" disabled>Choisir</option><option value="seconde">Seconde</option><option value="premiere">Première</option><option value="terminale">Terminale</option></select>
      </label> : <input type="hidden" name="niveau" value={niveauPropose} />}
      <div className="min-w-0 flex-1">
        <span className="block font-bold">{proposition.classe}</span>
        <span className="text-sm text-[color:var(--color-encre-faible)]">{proposition.matiere}</span>
      </div>
      <button className="bouton bouton-primaire" disabled={attente}>{attente ? "Création…" : "Créer"}</button>
      {etat.message ? <p role="alert" className="w-full text-sm text-[color:var(--color-erreur)]">{etat.message}</p> : null}
    </form>
  );
  return <form action={action} className="grid gap-5 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-6 sm:p-8" noValidate>
    {retour ? <><input type="hidden" name="document" value={retour.document} /><input type="hidden" name="revision" value={retour.revision} /></> : null}
    {classesExistantes.length > 0 ? <p className="m-0 rounded-xl bg-[color:var(--color-rose-clair)] p-3 text-sm">Tu crées une <strong>nouvelle classe</strong>. Pour qu&apos;un collègue enseigne le français dans ta classe de maths, invite-le à rejoindre la même classe : chacun conservera l&apos;accès à sa propre matière.</p> : null}
    <label className="etiquette">Classe
      <input name="classe" className="champ" placeholder="Ex. Première STI2D G1" minLength={2} maxLength={80} value={classe} onChange={(e) => setClasse(e.target.value)} required />
    </label>
    <label className="etiquette">Niveau de la classe
      <select className="champ" name="niveau" required defaultValue=""><option value="" disabled>Sélectionner le niveau réel</option><option value="seconde">Seconde</option><option value="premiere">Première</option><option value="terminale">Terminale</option></select>
      <span className="aide-champ">Ex. « STI2D2 » est un nom de groupe. Indique Première ou Terminale séparément : toute la classe aura le bon programme.</span>
    </label>
    <div><label className="etiquette" htmlFor="matiere">Dans quelle matière ?</label><select id="matiere" name="matiere" className="champ" value={matiere} onChange={(e) => setMatiere(e.target.value)} required>{matieresAutorisees.map((valeur) => <option key={valeur} value={valeur}>{valeur}</option>)}</select><p className="aide-champ mb-0">Seules les matières déclarées à ton inscription sont proposées.</p></div>
    {classeExistante ? <p role="status" className="m-0 rounded-lg bg-[color:var(--color-rose-clair)] p-3 text-sm">La classe « {classeExistante.label} » existe déjà. Pour y enseigner une autre matière, passe par l&apos;invitation d&apos;un collègue. <Link href="/rejoindre" className="font-semibold underline">Rejoindre une classe</Link>.</p> : null}
    {etat.message ? <p role="alert" className="m-0 text-[color:var(--color-erreur)]">{etat.message}</p> : null}
    <button className="bouton bouton-primaire" disabled={attente || Boolean(classeExistante) || matieresAutorisees.length === 0}>{attente ? "Création…" : "Créer ma classe et continuer"}</button>
    <p className="aide-champ m-0">Aucun lycée ni code établissement n&apos;est demandé. Rien n&apos;est envoyé aux élèves à cette étape.</p>
  </form>;
}
