/** Choisit un cours sans faire confiance aveuglément à un identifiant passé dans l'URL. */
export function selectionInitialeDevoir(idsCours: readonly string[], coursDemande?: string) {
  const coursValide = coursDemande !== undefined && idsCours.includes(coursDemande);
  return {
    cours: coursValide ? coursDemande : (idsCours[0] ?? ""),
    // Si la destination est déjà connue, inutile de faire valider un écran vide.
    passerChoixClasse: idsCours.length === 1 || coursValide,
  };
}

/** Ajoute des jours calendaires dans le fuseau du lycée, y compris au changement d'heure. */
export function dateDeRemiseRapide(jours: number, maintenant: Date = new Date()): string {
  const segments = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(maintenant);
  const valeur = (type: string) => Number(segments.find((segment) => segment.type === type)?.value ?? 0);
  return new Date(Date.UTC(valeur("year"), valeur("month") - 1, valeur("day") + jours))
    .toISOString().slice(0, 10);
}
