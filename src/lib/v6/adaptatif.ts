import "server-only";
import { clientUtilisateur } from "../supabase-serveur.ts";
import type { Duree } from "../revision/adaptatif.ts";
import { blocsPublies } from "../studio.ts";

export async function mesSeancesAdaptatives(jeton: string, moi: string) {
  const client = clientUtilisateur(jeton);
  const [preferences, sessions] = await Promise.all([
    client.from("pedagogie_preferences").select("suggestions, duree").eq("owner_id", moi).maybeSingle(),
    client.from("sessions_entrainement").select("id, titre, position_courante, versions, created_at")
      .eq("owner_id", moi).is("finished_at", null).order("created_at", { ascending: false }).limit(5),
  ]);
  return {
    indisponible: preferences.error !== null || sessions.error !== null,
    suggestions: preferences.data?.suggestions !== false,
    duree: (preferences.data?.duree ?? 10) as Duree,
    sessions: (sessions.data ?? []).map(s => ({ id: String(s.id), titre: String(s.titre), position: Number(s.position_courante), total: (s.versions as string[]).length })),
  };
}

/** Extrait court d'une leçon publiée, sans lire les corrigés avant réponse. */
export async function coursCourtPourVersion(jeton: string, version: string) {
  const client = clientUtilisateur(jeton);
  const v = await client.from("exercice_versions").select("exercices(lesson_id)").eq("id", version).maybeSingle();
  const exercice = v.data?.exercices as unknown as { lesson_id: string | null } | null;
  if (!exercice?.lesson_id) return null;
  const [lecon, textes] = await Promise.all([
    client.from("lessons").select("id, title").eq("id", exercice.lesson_id).eq("state", "publiee").is("archived_at", null).maybeSingle(),
    blocsPublies(jeton, exercice.lesson_id),
  ]);
  if (!lecon.data || lecon.error || textes === null) return null;
  const texte = textes.find(b => b.kind === "texte")?.contenu?.texte;
  return { id: String(lecon.data.id), titre: String(lecon.data.title), texte: typeof texte === "string" ? texte.slice(0, 900) : null };
}

export async function seanceRecommencable(jeton:string,moi:string,session:string):Promise<boolean>{
  const r=await clientUtilisateur(jeton).from("sessions_entrainement").select("pedagogie_duree,finished_at")
    .eq("id",session).eq("owner_id",moi).maybeSingle();
  return !r.error&&Boolean(r.data?.finished_at)&&[5,10,20].includes(r.data?.pedagogie_duree);
}
