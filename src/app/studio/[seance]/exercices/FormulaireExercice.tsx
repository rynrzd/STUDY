"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { BoutonEnvoi, Champ, Liste, RetourFormulaire, ZoneTexte, type EtatFormulaire } from "@/components/study/formulaire";
import { EchangeExercice } from "./EchangeExercice";
import { creerExercice } from "./actions";
import { lireExercice } from "@/lib/revision/validation-exercice";
import { TestExercice, type ExerciceATester } from "./TestExercice";
import type { PropositionExercice } from "@/lib/revision/propositions-depuis-cours";
import { VARIANTES_PAR_RELATION } from "@/lib/revision/propositions-depuis-cours";

export function FormulaireExercice({
  seance,
  notions,
  base,
  propositions = [],
  lot = 0,
  passagesLus = 0,
  capacite = 0,
  relationsReconnues = 0,
  devoir = null,
  notionParDefaut = null,
}: {
  seance: string;
  notions: readonly { id: string; label: string }[];
  propositions?: readonly PropositionExercice[];
  lot?: number;
  passagesLus?: number;
  capacite?: number;
  relationsReconnues?: number;
  devoir?: string | null;
  notionParDefaut?: string | null;
  /** Pour créer la version suivante d'un exercice existant. */
  base?: { exercice: string; kind: string; enonce: string; choix: readonly string[]; notion: string | null };
}) {
  const [etat, action] = useActionState<EtatFormulaire, FormData>(creerExercice.bind(null, seance), {});
  const [importe, setImporte] = useState<{ valeurs: Record<string, string>; numero: number } | null>(null);
  const v = importe?.valeurs ?? etat.valeurs ?? {};
  const [kind, setKind] = useState(v.kind ?? base?.kind ?? "qcm");
  const [nbChoix, setNbChoix] = useState(Math.max(3, base?.choix.length ?? 0));
  const choix = (v.choix ?? base?.choix.join("\n") ?? "").split("\n");
  const formulaire = useRef<HTMLFormElement>(null);
  const [test, setTest] = useState<{ exercice: ExerciceATester; numero: number } | null>(null);
  const [selection, setSelection] = useState<string | null>(null);
  const variantesCalcul = relationsReconnues * VARIANTES_PAR_RELATION;
  const activitesSupport = Math.max(0, capacite - variantesCalcul);

  return (
    <form action={action} ref={formulaire} key={importe?.numero ?? 0} className="min-w-0">
      <RetourFormulaire etat={etat} />
      {!base ? (
        <section aria-label="Propositions à partir du cours" className="mb-6 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-4">
          <h3 className="m-0 text-base font-bold">Des idées tirées de ta séance</h3>
          <p className="my-2 text-sm leading-6 text-[color:var(--color-encre-faible)]">
            {passagesLus === 0
              ? "Ajoute du texte lisible à cette séance ou importe un cours pour obtenir des propositions."
              : `${passagesLus} passages lisibles · ${activitesSupport.toLocaleString("fr-FR")} activités de compréhension fondées sur le texte${variantesCalcul ? ` · ${variantesCalcul.toLocaleString("fr-FR")} variantes numériques issues de ${relationsReconnues} formule${relationsReconnues > 1 ? "s" : ""}` : ""}. Choisis une proposition et vérifie son contenu avant de publier.`}
          </p>
          {passagesLus > 0 ? <p className="mb-3 text-sm text-[color:var(--color-encre-faible)]">Les variantes numériques reprennent une même méthode avec d&apos;autres valeurs : ce ne sont pas des milliers de corrections pédagogiques différentes. Pour une autre notion, ajoute un passage explicatif précis ; tu peux toujours créer ton exercice librement.</p> : null}
          {propositions.length > 0 ? <div className="grid max-h-[380px] gap-2 overflow-y-auto pr-1">
            {propositions.map((proposition) => <button
              key={proposition.id}
              type="button"
              onClick={() => {
                setKind(proposition.kind);
                setNbChoix(Math.max(3, proposition.choix.length));
                setSelection(proposition.id);
                setTest(null);
                setImporte((precedent) => ({
                  valeurs: {
                    kind: proposition.kind,
                    enonce: proposition.enonce,
                    choix: proposition.choix.join("\n"),
                    bonne: proposition.bonne,
                    tolerance: proposition.tolerance,
                    explication: proposition.explication,
                    indice: proposition.indice,
                    exemple: "",
                    notion: notionParDefaut ?? "",
                    nouvelleNotion: "",
                  },
                  numero: (precedent?.numero ?? 0) + 1,
                }));
              }}
              aria-pressed={selection === proposition.id}
              className={`rounded-xl border p-3 text-left transition-colors ${selection === proposition.id ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)]" : "border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] hover:border-[color:var(--color-accent)]"}`}
            >
              <span className="mb-1 block text-xs font-bold text-[color:var(--color-accent)]">{proposition.kind === "numerique" ? "Calcul" : proposition.kind === "qcm" ? "QCM" : "Explication"} · {proposition.source}</span>
              <span className="block text-sm font-medium leading-5">{proposition.enonce}</span>
            </button>)}
          </div> : null}
          {capacite > (lot + 1) * 12 ? <Link href={`/studio/${seance}/exercices?lot=${lot + 1}${devoir ? `&devoir=${devoir}` : ""}`} className="bouton bouton-secondaire bouton-compact mt-3">Voir d&apos;autres variantes</Link> : null}
          {lot > 0 ? <Link href={`/studio/${seance}/exercices?lot=0${devoir ? `&devoir=${devoir}` : ""}`} className="bouton bouton-discret bouton-compact mt-3">Revenir aux premières propositions</Link> : null}
          <p className="meta m-0 mt-3">Chaque question doit être relue par un professeur. Une question rédigée n&apos;est pas notée automatiquement. Aucun texte n&apos;est envoyé à une IA externe.</p>
        </section>
      ) : null}
      {base ? <input type="hidden" name="exercice" value={base.exercice} /> : null}
      <fieldset className="mb-5 min-w-0">
        <legend className="mb-3 font-bold">1. Quel type de question ?</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {[
            { valeur: "qcm", titre: "QCM", description: "Plusieurs choix, une bonne réponse" },
            { valeur: "vrai_faux", titre: "Vrai ou faux", description: "Deux réponses possibles" },
            { valeur: "numerique", titre: "Un nombre", description: "Correction automatique" },
            { valeur: "texte", titre: "Réponse rédigée", description: "À lire par le professeur" },
          ].map((format) => (
            <label key={format.valeur} className={`flex min-h-20 cursor-pointer items-start gap-3 rounded-[var(--radius-carte)] border p-3 transition-colors ${kind === format.valeur ? "border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)]" : "border-[color:var(--color-bordure)] hover:border-[color:var(--color-bordure-forte)]"}`}>
              <input
                type="radio"
                name="format"
                value={format.valeur}
                checked={kind === format.valeur}
                onChange={() => { setKind(format.valeur); setTest(null); }}
                className="mt-1 h-4 w-4 shrink-0 accent-[color:var(--color-accent)]"
              />
              <span className="min-w-0">
                <span className="block font-semibold">{format.titre}</span>
                <span className="mt-0.5 block text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">{format.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <input type="hidden" name="kind" value={kind === "vrai_faux" ? "qcm" : kind} />
      <h3 className="mb-3 text-base font-bold">2. Écris ta question et sa réponse</h3>
      <ZoneTexte libelle="Question posée aux élèves" nom="enonce" requis lignes={3} maxLength={4000} valeur={v.enonce ?? base?.enonce} erreurs={etat.champs?.enonce} placeholder="Ex. Quelle est la capitale de l'Italie ?" />
      {kind === "vrai_faux" ? (
        <fieldset className="mb-4">
          <legend className="mb-2 text-sm font-semibold">Quelle est la bonne réponse ?</legend>
          <input type="hidden" name="choix" value="Vrai" />
          <input type="hidden" name="choix" value="Faux" />
          <div className="grid grid-cols-2 gap-2">
            {[{ valeur: "1", titre: "Vrai" }, { valeur: "2", titre: "Faux" }].map((option) => (
              <label key={option.valeur} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-3">
                <input type="radio" name="bonne" value={option.valeur} defaultChecked={(v.bonne ?? "1") === option.valeur} required className="h-4 w-4 accent-[color:var(--color-accent)]" />
                {option.titre}
              </label>
            ))}
          </div>
        </fieldset>
      ) : kind === "qcm" ? (
        <fieldset className="mb-4">
          <legend className="mb-2 text-sm font-semibold">Propose les réponses et coche la bonne</legend>
          <p className="m-0 mb-3 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
            Écris au moins deux réponses différentes. La bonne sera utilisée pour la correction.
          </p>
          {Array.from({ length: nbChoix }, (_, i) => (
            <div key={i} className="mb-2 flex min-w-0 items-center gap-2 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-2">
              <input type="radio" name="bonne" value={String(i + 1)} defaultChecked={v.bonne === String(i + 1)} required aria-label={`La réponse ${i + 1} est correcte`} className="h-5 w-5 shrink-0 accent-[color:var(--color-accent)]" />
              <label className="sr-only" htmlFor={`choix-${i}`}>
                Réponse possible {i + 1}
              </label>
              <input id={`choix-${i}`} name="choix" className="champ min-w-0 flex-1" defaultValue={choix[i] ?? ""} maxLength={300} placeholder={`Réponse ${i + 1}`} />
            </div>
          ))}
          {nbChoix < 8 ? (
            <button type="button" className="bouton bouton-discret bouton-compact" onClick={() => setNbChoix((n) => n + 1)}>
              Ajouter un choix
            </button>
          ) : null}
          {etat.champs?.choix ? <p className="m-0 mt-1 text-[0.8125rem] text-[color:var(--color-erreur)]">{etat.champs.choix.join(" ")}</p> : null}
          {etat.champs?.bonne ? <p className="m-0 mt-2 text-[0.8125rem] text-[color:var(--color-erreur)]">{etat.champs.bonne.join(" ")}</p> : null}
        </fieldset>
      ) : kind === "numerique" ? (
        <div className="grid gap-x-3 sm:grid-cols-2">
          <Champ libelle="Nombre attendu" nom="bonne" requis inputMode="decimal" valeur={v.bonne} aide="Tu peux utiliser une virgule ou un point." erreurs={etat.champs?.bonne} />
          <Champ libelle="Tolérance" nom="tolerance" inputMode="decimal" valeur={v.tolerance ?? "0"} aide="Écart accepté (0 = valeur exacte)." erreurs={etat.champs?.tolerance} />
        </div>
      ) : <p className="m-0 mb-4 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">Les élèves rédigent librement leur réponse. Elle n&apos;est pas corrigée automatiquement.</p>}

      <h3 className="mb-3 text-base font-bold">3. Aide les élèves à comprendre</h3>
      <ZoneTexte libelle="Explication de la réponse" nom="explication" requis lignes={3} maxLength={4000} valeur={v.explication} erreurs={etat.champs?.explication} aide="Affichée après leur réponse, même quand ils se trompent." placeholder="Ex. Rome est la capitale de l'Italie. Milan est une grande ville du nord." />

      <div className="mb-5 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] bg-[color:var(--color-rose-clair)] p-3">
        <p className="m-0 mb-3 text-sm font-semibold">Associe cet exercice à une notion pour qu&apos;il soit proposé aux élèves quand ils préparent un devoir.</p>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <Liste
            libelle="Notion du cours"
            nom="notion"
            requis={false}
            valeur={v.notion ?? base?.notion ?? notionParDefaut ?? ""}
            options={[{ valeur: "", libelle: "Nouvelle notion ou à définir" }, ...notions.map((n) => ({ valeur: n.id, libelle: n.label }))]}
          />
          <Champ libelle="Créer une notion" nom="nouvelle_notion" maxLength={120} valeur={v.nouvelleNotion} aide="À utiliser si la notion n'existe pas encore." />
        </div>
      </div>
      <details className="mb-5 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-3" open={Boolean(etat.champs?.indice || etat.champs?.exemple) || undefined}>
        <summary className="cursor-pointer font-semibold">Pour aller plus loin (facultatif)</summary>
        <p className="meta m-0 mt-2 mb-3">Ajoute un indice, un exemple similaire ou la notion à retravailler. Tu pourras aussi le faire plus tard.</p>
        <ZoneTexte libelle="Indice pour débloquer l'élève" nom="indice" lignes={2} maxLength={2000} valeur={v.indice} />
        <ZoneTexte libelle="Exemple similaire" nom="exemple" lignes={2} maxLength={4000} valeur={v.exemple} />
      </details>

      <button type="button" className="bouton bouton-secondaire mb-4 w-full sm:w-auto" onClick={() => {
        if (!formulaire.current) return;
        const exercice = lireExercice(new FormData(formulaire.current));
        setTest((precedent) => ({ exercice, numero: (precedent?.numero ?? 0) + 1 }));
      }}>Voir ce que l&apos;élève verra</button>
      {test && <TestExercice key={test.numero} exercice={test.exercice} />}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <BoutonEnvoi className="w-full sm:w-auto" enCours="Enregistrement…">
          Enregistrer en brouillon
        </BoutonEnvoi>
        <BoutonEnvoi name="publier" value="oui" variante="secondaire" className="w-full sm:w-auto" enCours="Publication…">
          {base ? "Publier cette version" : "Publier maintenant"}
        </BoutonEnvoi>
      </div>
      <p className="meta m-0 mt-2">En brouillon, l&apos;exercice est invisible pour les élèves.</p>

      <div className="mt-5 border-t border-[color:var(--color-bordure)] pt-4">
        <EchangeExercice autoriserImport={!base} lire={() => formulaire.current ? lireExercice(new FormData(formulaire.current)) : null} appliquer={(e) => {
          setKind(e.valeurs.kind);
          setNbChoix(Math.max(3, e.choix.length));
          setTest(null);
          setImporte((precedent) => ({ valeurs: e.valeurs, numero: (precedent?.numero ?? 0) + 1 }));
        }} />
      </div>
    </form>
  );
}
