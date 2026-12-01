import "server-only";

import { clientUtilisateur } from "@/lib/supabase-serveur";
import { type AffectationBanque, type NiveauBanque, niveauDeBanque, affectationsDeLaBanque } from "./banque-informations";

/** Le choix est privé au professeur : l'établissement n'a pas encore fixé le niveau. */
export async function affectationsAvecNiveaux(
  jeton: string,
  profileId: string | null,
  affectations: readonly AffectationBanque[],
): Promise<AffectationBanque[]> {
  if (!affectations.length) return [];
  const client = clientUtilisateur(jeton);
  const preferences = new Map<string, NiveauBanque>();
  const niveauxCommuns = new Set<string>();
  // Le niveau commun de la classe prime sur le choix privé, pour éviter que
  // l'élève et son professeur reçoivent des programmes contradictoires.
  const ids = affectations.flatMap((a) => a.coursId ? [a.coursId] : []);
  const [preferencesLues, espaces] = await Promise.all([
    profileId ? client.from("teacher_bank_levels").select("selection_key,level")
      .eq("profile_id", profileId).in("selection_key", affectations.map((a) => a.cle))
      : Promise.resolve({ data: [], error: null }),
    ids.length ? client.from("teaching_spaces").select("id,class_id").in("id", ids)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (!preferencesLues.error) for (const p of preferencesLues.data ?? []) {
    preferences.set(p.selection_key, p.level as NiveauBanque);
  }
  if (ids.length) {
    const classIds = [...new Set((espaces.data ?? []).flatMap((e) => e.class_id ? [e.class_id as string] : []))];
    if (classIds.length) {
      const { data: niveaux } = await client.from("class_level_settings").select("class_id,level").in("class_id", classIds);
      const niveauxParClasse = new Map((niveaux ?? []).map((n) => [n.class_id, n.level as NiveauBanque]));
      for (const affectation of affectations) {
        const espace = (espaces.data ?? []).find((e) => e.id === affectation.coursId);
        const niveau = espace?.class_id ? niveauxParClasse.get(espace.class_id) : null;
        if (niveau) {
          preferences.set(affectation.cle, niveau);
          niveauxCommuns.add(affectation.cle);
        }
      }
    }
  }
  return affectations.map((a) => ({
    ...niveauDeBanque(a, preferences), niveauCommun: niveauxCommuns.has(a.cle),
  }));
}

/** Les parcours communs de devoir utilisent le niveau de classe, pas une préférence privée.
 * Les cours fournis doivent déjà provenir d'une lecture authentifiée. Aucun droit n'est créé ici.
 */
export async function coursAvecNiveauxDeBanque<T extends { id: string; matiere: string; classe: string | null }>(
  jeton: string, cours: readonly T[],
): Promise<(T & { niveau: NiveauBanque })[]> {
  const affectations = affectationsDeLaBanque([], cours.map((c) => ({ ...c, enseigne: true })), []);
  const niveaux = await affectationsAvecNiveaux(jeton, null, affectations);
  const parCours = new Map(niveaux.map((a) => [a.coursId, a.niveau]));
  return cours.map((c) => ({ ...c, niveau: parCours.get(c.id) ?? "inconnu" }));
}
