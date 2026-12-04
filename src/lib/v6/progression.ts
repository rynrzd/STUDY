import "server-only";

import { activitesDisponibles, lirePages, observationsParNotion } from "../revision/lectures.ts";
import { clientUtilisateur } from "../supabase-serveur.ts";
import { LIBELLE_STATUT } from "./revision.ts";
import { evidenceNotion, type Observation } from "../revision/adaptatif.ts";

/**
 * « Où j'en suis » — la progression d'un élève, notion par notion, lisible.
 *
 * Les notions consolidées sortaient des suggestions de révision et
 * n'apparaissaient plus nulle part : l'élève qui progressait ne voyait jamais
 * sa progression. Ici, chaque notion qui a un exercice publié est rangée par
 * matière avec son état écrit en toutes lettres, les réussites récentes sans
 * aide et la prochaine révision prévue. Ni note, ni pourcentage, ni
 * classement : des repères pour soi.
 *
 * Lectures sous le jeton de l'élève, filtrées en plus sur son identifiant :
 * un professeur peut lire certaines tentatives de ses élèves, et cette vue ne
 * doit jamais mélanger les siennes avec les leurs.
 */

export type Statut = "a_revoir" | "en_cours" | "a_decouvrir" | "consolide" | "inconnu";

export interface NotionSuivie {
  readonly id: string;
  readonly notion: string;
  readonly statut: Statut;
  readonly libelleStatut: string;
  /** Réussites sans aide parmi les 5 dernières tentatives. */
  readonly reussitesRecentes: number;
  readonly tentativesRecentes: number;
  readonly prochaineRevision: string | null;
  readonly rappelsActifs: boolean;
  readonly incertitude?: string;
  readonly nonEvaluees?: number;
}

export interface MatiereSuivie {
  readonly matiere: string;
  readonly notions: readonly NotionSuivie[];
  readonly compte: Readonly<Record<Statut, number>>;
}

const ORDRE: Record<Statut, number> = { a_revoir: 0, en_cours: 1, a_decouvrir: 2, inconnu: 3, consolide: 4 };

export async function maProgression(jeton: string, moi: string): Promise<MatiereSuivie[] | null> {
  const client = clientUtilisateur(jeton);
  const [notions, etats, exercices] = await Promise.all([
    lirePages<{id:string;label:string;teaching_spaces:{subjects:{label:string}|null}|null}>((debut,fin)=>client.from("notions").select("id, label, teaching_spaces(subjects(label))").is("archived_at", null).order("id").range(debut,fin).returns<{id:string;label:string;teaching_spaces:{subjects:{label:string}|null}|null}[]>()),
    lirePages<{notion_id:string;statut:Statut;prochaine_revision:string|null;rappels_actifs:boolean}>((debut,fin)=>client.from("etats_revision").select("notion_id, statut, prochaine_revision, rappels_actifs").eq("profile_id", moi).order("notion_id").range(debut,fin)),
    activitesDisponibles(jeton),
  ]);
  if(notions===null || etats===null || exercices===null)return null;
  const observations:Observation[]|null=await observationsParNotion(jeton,notions.map(n=>n.id),false);
  if(observations===null)return null;
  const observationsIndex=new Map<string,Observation[]>();
  for(const o of observations)observationsIndex.set(o.notionId,[...(observationsIndex.get(o.notionId)??[]),o]);
  const avecExercice = new Set(exercices.map(e=>e.notionId));
  const etatPar = new Map(
    (etats as { notion_id: string; statut: Statut; prochaine_revision: string | null; rappels_actifs: boolean }[]).map((e) => [e.notion_id, e]),
  );
  const recentesPar = new Map<string, { correct: boolean; aide: boolean }[]>();
  for (const t of [...observations].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id))) {
    if(t.correct===null)continue;
    const liste=recentesPar.get(t.notionId)??[];
    if(liste.length<5)liste.push({correct:t.correct,aide:t.aide});
    recentesPar.set(t.notionId,liste);
  }

  const parMatiere = new Map<string, NotionSuivie[]>();
  for (const n of notions as unknown as { id: string; label: string; teaching_spaces: { subjects: { label: string } | null } | null }[]) {
    const etat = etatPar.get(n.id);
    if (!avecExercice.has(n.id) && !etat) continue; // rien à travailler, rien à montrer
    const recentes = recentesPar.get(n.id) ?? [];
    const preuve = evidenceNotion(observationsIndex.get(n.id)??[], Date.now());
    const statut: Statut = etat?.statut ?? (recentes.length > 0 ? "en_cours" : "a_decouvrir");
    const matiere = n.teaching_spaces?.subjects?.label ?? "Autres";
    const liste = parMatiere.get(matiere) ?? [];
    parMatiere.set(matiere, liste);
    liste.push({
      id: n.id,
      notion: n.label,
      statut,
      libelleStatut: LIBELLE_STATUT[statut] ?? statut,
      reussitesRecentes: recentes.filter((r) => r.correct && !r.aide).length,
      tentativesRecentes: recentes.length,
      prochaineRevision: etat?.prochaine_revision ?? null,
      rappelsActifs: etat?.rappels_actifs ?? true,
      nonEvaluees: preuve.nonEvaluees,
      incertitude: preuve.incertitude === "pas_evalue" ? "Pas encore évalué" : preuve.incertitude === "forte" ? "Repère encore incertain" : "Repère fondé sur plusieurs réponses, à confirmer",
    });
  }

  return [...parMatiere.entries()]
    .map(([matiere, liste]) => {
      const compte = { a_revoir: 0, en_cours: 0, a_decouvrir: 0, consolide: 0, inconnu: 0 } as Record<Statut, number>;
      for (const n of liste) compte[n.statut] += 1;
      return {
        matiere,
        notions: [...liste].sort((a, b) => ORDRE[a.statut] - ORDRE[b.statut] || a.notion.localeCompare(b.notion, "fr")),
        compte,
      };
    })
    .sort((a, b) => a.matiere.localeCompare(b.matiere, "fr"));
}
