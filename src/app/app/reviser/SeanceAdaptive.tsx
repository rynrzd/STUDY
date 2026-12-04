import Link from "next/link";
import { randomUUID } from "node:crypto";
import type { Suggestion } from "@/lib/v6/revision";
import type { mesSeancesAdaptatives } from "@/lib/v6/adaptatif";
import type { Duree } from "@/lib/revision/adaptatif";
import { lancerSeanceAdaptive, preferencesAdaptatives } from "./actions";

export function SeanceAdaptive({ suggestions, suivi, duree, indisponible }: {
  suggestions: readonly Suggestion[]; suivi: Awaited<ReturnType<typeof mesSeancesAdaptatives>>;
  duree: Duree; indisponible: boolean;
}) {
  return <section className="panneau mb-6" aria-labelledby="seance-adaptive">
    <h2 id="seance-adaptive" className="titre-section">Ma séance à mon rythme</h2>
    <p>Un entraînement personnel, séparé des devoirs à rendre. La durée est une estimation : tu peux t&apos;arrêter et reprendre.</p>
    {suivi.sessions.length ? <details className="mb-4">
      <summary className="min-h-11 cursor-pointer py-3 font-semibold">Reprendre une séance</summary>
      <ul>{suivi.sessions.map(s => <li key={s.id}><Link className="inline-flex min-h-11 items-center" href={`/app/entrainements/${s.id}`}>{s.titre} · {s.position}/{s.total} activités parcourues</Link></li>)}</ul>
    </details> : null}
    {indisponible || suivi.indisponible ? <p role="status">Les suggestions ne peuvent pas être chargées. Tes cours et tes entraînements libres restent accessibles.</p> : suivi.suggestions ? <>
      {suggestions[0] ? <div className="mb-4 rounded-2xl bg-[color:var(--color-surface-douce)] p-4">
        <h3 className="m-0 text-base font-semibold">{suggestions[0].notion}</h3>
        <p className="mb-0 mt-2 text-sm leading-6">{suggestions[0].explication}</p>
      </div> : <p>Aucune activité à conseiller maintenant. Choisis librement une matière plus bas ou reprends ton cours.</p>}
      <form action={lancerSeanceAdaptive} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <input type="hidden" name="cle" value={randomUUID()} />
        <label className="grid min-w-0 gap-1">Mon temps disponible
          <select className="champ w-full" name="duree" defaultValue={duree}>
            <option value="5">5 minutes · jusqu&apos;à 2 activités</option>
            <option value="10">10 minutes · jusqu&apos;à 5 activités</option>
            <option value="20">20 minutes · jusqu&apos;à 10 activités</option>
          </select>
        </label>
        <label className="grid min-w-0 gap-1">Mon objectif de séance
          <select name="notion" className="champ w-full">
            <option value="">Varier les notions conseillées</option>
            {suggestions.map(s => <option key={s.notionId} value={s.notionId}>{s.cours} · {s.notion}</option>)}
          </select>
        </label>
        <button className="bouton bouton-primaire sm:col-span-2" disabled={!suggestions.length}>Commencer ma séance</button>
      </form>
      <p className="meta">Les activités récentes ne sont pas reproposées pendant 30 minutes. Une séance peut être plus courte si les activités disponibles sont épuisées.</p>
    </> : <p>Suggestions désactivées. Tu peux toujours choisir ta matière et tes exercices librement.</p>}
    <form action={preferencesAdaptatives} className="mt-4 flex flex-wrap items-end gap-3">
      <input type="hidden" name="suggestions" value={suivi.suggestions ? "non" : "oui"} />
      <input type="hidden" name="duree" value={duree} />
      <button className="bouton bouton-secondaire">{suivi.suggestions ? "Désactiver les suggestions" : "Activer les suggestions"}</button>
    </form>
  </section>;
}
