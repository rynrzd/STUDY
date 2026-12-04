/** Paramètres produit explicables, sans note scolaire ni modèle externe. */
export const VERSION_ADAPTATIVE = "adaptatif-1";
export type Difficulte = 1 | 2 | 3;
export type Duree = 5 | 10 | 20;
export interface Observation {
  id: string;
  versionId: string;
  notionId: string;
  correct: boolean | null;
  aide: boolean;
  difficulte: Difficulte;
  date: string;
}
export interface Activite {
  versionId: string;
  exerciceId: string;
  notionId: string;
  difficulte: Difficulte;
  kind: string;
  essais?: number;
  derniereTentative?: string | null;
}
export interface Evidence {
  evaluees: number;
  nonEvaluees: number;
  reussitesSansAide: number;
  erreurs: number;
  incertitude: "pas_evalue" | "forte" | "moderee";
  difficulteConseillee: Difficulte;
  derniere: string | null;
  /** Repère interne pondéré par récence, jamais une note. */
  maitrise: number | null;
  raison: string;
}
const JOUR = 86_400_000;

export function notionAProposer(etat: { statut: string; prochaine: string | null; rappels: boolean } | null, evaluees: number, maintenant: number): boolean {
  if (etat?.rappels === false) return false;
  if (!etat || etat.statut !== "consolide" || evaluees === 0) return true;
  const jour = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(maintenant));
  return etat.prochaine !== null && etat.prochaine <= jour;
}

/** Déduplique avant de borner ; ignore dates invalides/futures et réponses rédigées. */
export function evidenceNotion(observations: readonly Observation[], maintenant: number): Evidence {
  const uniques = new Map<string, Observation>();
  for (const o of observations) {
    const date = Date.parse(o.date);
    if (Number.isFinite(date) && date <= maintenant && !uniques.has(o.id)) uniques.set(o.id, o);
  }
  const recentes = [...uniques.values()].sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
  const evaluees = recentes.filter(o => o.correct !== null).slice(0, 8);
  const n = evaluees.length;
  let poids = 0, points = 0;
  for (const o of evaluees) {
    const p = 2 ** (-(maintenant - Date.parse(o.date)) / (30 * JOUR));
    poids += p;
    points += p * (o.correct ? o.aide ? 0.5 : 1 : 0);
  }
  const dernieres = evaluees.slice(0, 3);
  const repetee = dernieres.length >= 2 && dernieres.slice(0, 2).every(o => o.correct && !o.aide);
  const difficulte: Difficulte = evaluees[0]?.correct === false ? Math.max(1, evaluees[0].difficulte - 1) as Difficulte
    : repetee ? Math.min(3, Math.min(...dernieres.slice(0, 2).map(o => o.difficulte)) + 1) as Difficulte
    : evaluees[0]?.difficulte ?? 1;
  const erreurs = evaluees.filter(o => o.correct === false).length;
  const incertitude = n === 0 ? "pas_evalue" : n < 4 || new Set(evaluees.map(o => o.versionId)).size < 2 || maintenant - Date.parse(evaluees[0]!.date) > 30 * JOUR ? "forte" : "moderee";
  return {
    evaluees: n, nonEvaluees: recentes.filter(o => o.correct === null).length,
    erreurs, reussitesSansAide: evaluees.filter(o => o.correct && !o.aide).length,
    incertitude, difficulteConseillee: difficulte, derniere: recentes[0]?.date ?? null,
    maitrise: n && poids > 0 ? points / poids : null,
    raison: n === 0 ? "Aucune réponse évaluée récente pour ce contenu : commence par une activité de découverte."
      : evaluees[0]?.correct === false ? `${erreurs} réponse${erreurs > 1 ? "s" : ""} à revoir parmi ${n} évaluée${n > 1 ? "s" : ""} : reprends un exemple, puis une activité ciblée.`
      : repetee ? "Deux réussites récentes sans aide : essaie une difficulté supérieure si elle est disponible."
      : "Continue à cette difficulté ; quelques réponses ne suffisent pas à établir une maîtrise.",
  };
}

/** Dates civiles Paris (changement d'heure inclus), échéances de la base seules. */
export function retardRevision(date: string | null, maintenant: number): number {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/u.test(date)) return 0;
  const jour = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(maintenant));
  const retard = Math.floor((Date.parse(`${jour}T00:00:00Z`) - Date.parse(`${date}T00:00:00Z`)) / JOUR);
  return Number.isFinite(retard) ? Math.max(0, retard) : 0;
}

/** Un exercice au plus une fois ; priorité aux inédits, pause 30 min après un essai.
 * Les entrées ont déjà été filtrées par RLS et sur la dernière version publiée.
 * Les variantes épuisées ne provoquent jamais de boucle ni de remplissage.
 */
export function choisirActivites(activites: readonly Activite[], observations: readonly Observation[], maintenant: number, duree: Duree): Activite[] {
  const limite = duree === 5 ? 2 : duree === 10 ? 5 : 10;
  const parNotion = new Map<string, Observation[]>();
  const parVersion = new Map<string, Observation[]>();
  const uniques = new Map(observations.filter(o => Number.isFinite(Date.parse(o.date)) && Date.parse(o.date) <= maintenant).map(o => [o.id, o]));
  for (const o of uniques.values()) {
    parNotion.set(o.notionId, [...(parNotion.get(o.notionId) ?? []), o]);
    parVersion.set(o.versionId, [...(parVersion.get(o.versionId) ?? []), o]);
  }
  const preuves = new Map([...parNotion].map(([id, obs]) => [id, evidenceNotion(obs, maintenant)]));
  const scores = new Map<string, number>();
  for (const a of activites) {
    const essais = parVersion.get(a.versionId) ?? [];
    const derniere = a.derniereTentative ? Date.parse(a.derniereTentative) : Math.max(...essais.map(o => Date.parse(o.date)));
    if (maintenant - derniere < 30 * 60_000) continue;
    const cible = preuves.get(a.notionId)?.difficulteConseillee ?? 1;
    scores.set(a.versionId, Math.abs(a.difficulte - cible) * 10 + Math.min(a.essais ?? essais.length, 5) * 2 + (a.kind === "texte" ? 0.5 : 0));
  }
  const triees = activites.filter(a => scores.has(a.versionId)).sort((a, b) => scores.get(a.versionId)! - scores.get(b.versionId)! || a.versionId.localeCompare(b.versionId));
  const sortie: Activite[] = [], exercices = new Set<string>();
  // Entrelacement des notions : un tour de chacune avant de poursuivre.
  while (sortie.length < limite) {
    const notions = new Set<string>();
    let ajoute = false;
    for (const a of triees) {
      if (exercices.has(a.exerciceId) || notions.has(a.notionId)) continue;
      sortie.push(a); exercices.add(a.exerciceId); notions.add(a.notionId); ajoute = true;
      if (sortie.length >= limite) break;
    }
    if (!ajoute) break;
  }
  return sortie;
}
