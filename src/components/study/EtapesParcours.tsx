/** Repères de progression communs au Studio et à la création des devoirs. */
export function EtapesParcours({
  etapes,
  active,
  titre,
  compact = false,
}: {
  etapes: readonly string[];
  active: number;
  titre: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <ol className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-4" aria-label={titre}>
        {etapes.map((libelle, index) => {
          const faite = index < active;
          const courante = index === active;
          return (
            <li key={`${index}-${libelle}`} aria-current={courante ? "step" : undefined} className="min-w-0">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${courante ? "bg-[color:var(--color-accent)] text-[color:var(--color-sur-accent)]" : faite ? "bg-[color:var(--color-rose-clair)] text-[color:var(--color-accent)]" : "border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] text-[color:var(--color-encre-faible)]"}`}>
                  {faite ? "✓" : index + 1}
                </span>
                <span className={`hidden min-w-0 text-sm sm:inline ${courante ? "font-bold text-[color:var(--color-accent)]" : "text-[color:var(--color-encre-faible)]"}`}>{libelle}</span>
              </div>
              <div aria-hidden="true" className={`mt-2 h-1 rounded-full ${courante || faite ? "bg-[color:var(--color-accent)]" : "bg-[color:var(--color-bordure)]"}`} />
              <p className={`m-0 mt-2 text-[0.8125rem] leading-snug sm:hidden ${courante ? "font-bold text-[color:var(--color-accent)]" : "text-[color:var(--color-encre-faible)]"}`}>{libelle}</p>
            </li>
          );
        })}
      </ol>
    );
  }
  return (
    <ol className="m-0 grid list-none grid-cols-3 gap-2 p-0" aria-label={titre}>
      {etapes.map((libelle, index) => {
        const faite = index < active;
        const courante = index === active;
        return (
          <li
            key={`${index}-${libelle}`}
            aria-current={courante ? "step" : undefined}
            className={`flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-2 py-3 text-center text-xs transition-colors sm:flex-row sm:justify-center sm:text-sm ${
              courante
                ? "parcours-etape-active border-[color:var(--color-accent)] bg-[color:var(--color-rose-clair)] font-bold text-[color:var(--color-accent)]"
                : faite
                  ? "border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] font-semibold"
                  : "border-[color:var(--color-bordure)] text-[color:var(--color-encre-faible)]"
            }`}
          >
            <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              courante ? "bg-[color:var(--color-accent)] text-[color:var(--color-sur-accent)]" : faite ? "bg-[color:var(--color-succes-fond)] text-[color:var(--color-succes)]" : "bg-[color:var(--color-survol)]"
            }`}>
              {faite ? "✓" : index + 1}
            </span>
            <span className="min-w-0 break-words">{libelle}</span>
          </li>
        );
      })}
    </ol>
  );
}
