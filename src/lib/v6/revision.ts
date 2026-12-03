import "server-only";

import { expliquerPriorite, revisionPriority, VERSION_PARAMETRES } from "../revision/algorithmes.ts";
import { clientUtilisateur } from "../supabase-serveur.ts";
import { choisirActivites, evidenceNotion, notionAProposer, retardRevision, type Activite, type Difficulte, type Evidence, type Observation } from "../revision/adaptatif.ts";

/**
 * Priorités de révision — dossier Study V6, §8.3.
 *
 * P = 0,40·urgence + 0,35·fragilité + 0,15·retard + 0,10·objectif, avec les
 * données de l'élève seulement (RLS : ses états, ses tentatives) et les
 * contrôles annoncés dans l'agenda de ses cours. L'explication affichée cite
 * les faits, jamais le score. Maximum cinq notions par séance, par défaut.
 */

export interface Suggestion {
  readonly notionId: string;
  readonly notion: string;
  readonly cours: string | null;
  readonly espaceId: string;
  readonly statut: string;
  readonly score: number;
  readonly explication: string;
  readonly prochaine: string | null;
  readonly versions: readonly string[];
  readonly evidence?: Evidence;
  readonly activites?: readonly Activite[];
}

interface LigneNotion {
  id: string;
  label: string;
  teaching_space_id: string;
  chapter_id: string | null;
  teaching_spaces: { subjects: { label: string } | null } | null;
}

const JOUR = 86_400_000;

function joursEntre(depuis: Date, vers: Date): number {
  return Math.round((vers.getTime() - depuis.getTime()) / JOUR);
}

export async function suggestionsDeRevision(
  jeton: string,
  options: { limite?: number; objectif?: readonly string[] } = {},
): Promise<{ suggestions: Suggestion[]; parametres: string; indisponible?: boolean }> {
  const client = clientUtilisateur(jeton);
  const maintenant = new Date();
  const [notions, etats, tentatives, controles, exercices, prerequis] = await Promise.all([
    client
      .from("notions")
      .select("id, label, teaching_space_id, chapter_id, teaching_spaces(subjects(label))")
      .is("archived_at", null)
      .limit(200),
    client.from("etats_revision").select("notion_id, statut, stade, prochaine_revision, rappels_actifs"),
    client
      .from("tentatives")
      .select("id, exercice_version_id, correct, aide_utilisee, created_at, exercice_versions(difficulte, exercices(notion_id))")
      .order("created_at", { ascending: false })
      .limit(400),
    client
      .from("agenda_evenements")
      .select("teaching_space_id, chapter_id, debut")
      .eq("kind", "controle")
      .gte("debut", maintenant.toISOString())
      .lte("debut", new Date(maintenant.getTime() + 21 * JOUR).toISOString()),
    client.from("exercices")
      .select("id, notion_id, teaching_spaces!inner(archived_at, academic_years!inner(is_current, archived_at)), exercice_versions(id, version, published_at, difficulte, kind)")
      .is("archived_at", null).is("teaching_spaces.archived_at", null)
      .eq("teaching_spaces.academic_years.is_current", true).is("teaching_spaces.academic_years.archived_at", null).limit(400),
    client.from("notion_prerequis").select("notion_id, prerequis_id").limit(600),
  ]);
  if ([notions, etats, tentatives, controles, exercices, prerequis].some(r => r.error !== null)) {
    return { suggestions: [], parametres: VERSION_PARAMETRES, indisponible: true };
  }

  const etatsParNotion = new Map(
    ((etats.data ?? []) as { notion_id: string; statut: string; prochaine_revision: string | null; rappels_actifs: boolean }[]).map((e) => [e.notion_id, e]),
  );

  const observations: Observation[] = ((tentatives.data ?? []) as unknown as {
    id: string; exercice_version_id: string; correct: boolean | null; aide_utilisee: boolean; created_at: string;
    exercice_versions: { difficulte: Difficulte; exercices: { notion_id: string | null } | null } | null;
  }[]).flatMap(t => t.exercice_versions?.exercices?.notion_id ? [{
    id: t.id, versionId: t.exercice_version_id, notionId: t.exercice_versions.exercices.notion_id,
    correct: t.correct, aide: t.aide_utilisee, date: t.created_at, difficulte: t.exercice_versions.difficulte,
  }] : []);
  const activitesParNotion = new Map<string, Activite[]>();

  for (const e of (exercices.data ?? []) as unknown as {
    id: string; notion_id: string | null;
    exercice_versions: { id: string; version: number; published_at: string | null; difficulte: Difficulte; kind: string }[];
  }[]) {
    if (!e.notion_id) continue;
    const derniere = [...(e.exercice_versions ?? [])].filter((v) => v.published_at).sort((a, b) => b.version - a.version)[0];
    if (!derniere) continue;
    activitesParNotion.set(e.notion_id, [...(activitesParNotion.get(e.notion_id) ?? []), { versionId: derniere.id, exerciceId: e.id, notionId: e.notion_id, difficulte: derniere.difficulte, kind: derniere.kind }]);
  }

  // Une ancienne version ne pilote pas le conseil après modification du contenu.
  const versionsCourantes = new Set([...activitesParNotion.values()].flat().map(a => a.versionId));
  const observationsCourantes = observations.filter(o => versionsCourantes.has(o.versionId));
  const preuves = new Map((notions.data ?? []).map(n => [n.id, evidenceNotion(observationsCourantes.filter(o => o.notionId === n.id), maintenant.getTime())]));
  const controlesLus = (controles.data ?? []) as { teaching_space_id: string | null; chapter_id: string | null; debut: string }[];
  const objectif = new Set(options.objectif ?? []);

  const suggestions: Suggestion[] = [];
  for (const n of (notions.data ?? []) as unknown as LigneNotion[]) {
    const activites = activitesParNotion.get(n.id) ?? [];
    const versions = choisirActivites(activites, observationsCourantes, maintenant.getTime(), 20).map(a => a.versionId);
    if (versions.length === 0) continue; // rien à proposer sans exercice publié
    const etat = etatsParNotion.get(n.id);
    if (!notionAProposer(etat ? { statut: etat.statut, prochaine: etat.prochaine_revision, rappels: etat.rappels_actifs } : null, preuves.get(n.id)?.evaluees ?? 0, maintenant.getTime())) continue;

    const controle = controlesLus
      .filter((c) => c.teaching_space_id === n.teaching_space_id && (c.chapter_id === null || c.chapter_id === n.chapter_id))
      .map((c) => joursEntre(maintenant, new Date(c.debut)))
      .sort((a, b) => a - b)[0];
    const retard = retardRevision(etat?.prochaine_revision ?? null, maintenant.getTime());
    const recentes = observationsCourantes.filter(o => o.notionId === n.id && o.correct !== null && Date.parse(o.date) <= maintenant.getTime())
      .sort((a,b) => a.date.localeCompare(b.date)).map(o => ({ correct: o.correct === true, usedHint: o.aide }));
    const p = revisionPriority({
      daysUntilExam: controle ?? null,
      recentAttempts: recentes,
      daysOverdue: retard,
      inChosenGoal: objectif.has(n.id),
    });
    const aRevoir = recentes.slice(-5).filter((a) => !a.correct || a.usedHint).length;

    const fragiles = ((prerequis.data ?? []) as { notion_id: string; prerequis_id: string }[])
      .filter(p => p.notion_id === n.id && (preuves.get(p.prerequis_id)?.erreurs ?? 0) >= 2)
      .map(p => (notions.data ?? []).find(x => x.id === p.prerequis_id)?.label).filter(Boolean);
    suggestions.push({
      notionId: n.id,
      notion: n.label,
      cours: n.teaching_spaces?.subjects?.label ?? null,
      espaceId: n.teaching_space_id,
      statut: (preuves.get(n.id)?.evaluees ?? 0) === 0 ? "a_decouvrir" : etat?.statut ?? "en_cours",
      score: p.score,
      prochaine: etat?.prochaine_revision ?? null,
      versions,
      activites,
      evidence: preuves.get(n.id),
      explication: expliquerPriorite({
        joursAvantControle: controle ?? null,
        reponsesARevoir: aRevoir,
        joursDeRetard: retard,
        dansObjectif: objectif.has(n.id),
        sansDonnees: !p.hasEvidence,
      }) + ` ${preuves.get(n.id)?.raison ?? ""}` + (fragiles.length ? ` Tu peux d'abord reprendre : ${fragiles.join(", ")}.` : ""),
    });
  }

  // À score égal, on alterne les notions plutôt que de répéter la même.
  suggestions.sort((a, b) => b.score - a.score || a.notion.localeCompare(b.notion, "fr"));
  return { suggestions: suggestions.slice(0, options.limite ?? 5), parametres: VERSION_PARAMETRES };
}

export const LIBELLE_STATUT: Record<string, string> = {
  inconnu: "Inconnue",
  a_decouvrir: "À découvrir",
  en_cours: "En cours",
  a_revoir: "À revoir",
  consolide: "Consolidée",
};
