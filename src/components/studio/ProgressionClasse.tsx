export interface MesureNotion {
  notion_id: string; notion: string; effectif: number; participants: number | null;
  evaluees: number | null; reussies: number | null; non_evaluees: number | null; a_revoir: number | null; masque: boolean;
}
/** Aucun drill-down : les tentatives individuelles restent privées. */
export function ProgressionClasse({ mesures }: { mesures: readonly MesureNotion[] | null }) {
  return <section className="panneau mt-4" aria-labelledby="progression-classe">
    <h2 className="titre-section" id="progression-classe">Notions travaillées dans la classe</h2>
    <p className="meta">90 derniers jours, élèves actuellement inscrits. La réussite rapporte les réponses justes aux réponses évaluées, avec ou sans indice. Les rédactions non évaluées ne sont pas des échecs. Les données sont masquées sous cinq participants.</p>
    {mesures === null ? <p role="status">Les mesures n&apos;ont pas pu être chargées.</p> : mesures.length === 0 ? <p>Aucune notion rattachée à ce cours.</p> : <ul className="m-0 list-none space-y-4 p-0">
      {mesures.map(m => <li key={m.notion_id} className="border-t border-[color:var(--color-bordure)] pt-3">
        <h3 className="m-0 text-base font-semibold">{m.notion}</h3>
        {m.masque ? <p className="meta">Moins de cinq participants : mesures non affichées, aucun échec déduit.</p> : <>
          <p>{m.participants}/{m.effectif} élèves ont travaillé cette notion.</p>
          <p>{m.evaluees ? `${m.reussies}/${m.evaluees} réponses évaluées justes (${Math.round((m.reussies ?? 0) / m.evaluees * 100)} %)` : "Aucune réponse évaluée"} · {m.non_evaluees} réponse(s) non évaluée(s).</p>
          {m.a_revoir !== null ? <p>Reprise conseillée pour {m.a_revoir} élèves. Tu peux adapter les exercices et les explications de cette notion.</p> : <p className="meta">Besoin de reprise : effectif inférieur au seuil d&apos;affichage.</p>}
        </>}
      </li>)}
    </ul>}
  </section>;
}
