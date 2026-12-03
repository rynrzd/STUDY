import "server-only";

import { clientExploitation } from "./supabase-serveur.ts";

const DELAI_MS = 2500;
const CACHE_PUBLIC_MS = 15_000;
export const SEUIL_RETARD_MINUTES = 15;

type EtatFile =
  | { etat: "indisponible" | "lecture_file_impossible" }
  | { etat: "ok" | "file_en_retard"; enRetard: number; echecs24h: number };

let cachePublic: { ok: boolean; expireLe: number } | undefined;
let lectureEnCours: Promise<boolean> | undefined;

async function sonderBase(): Promise<boolean> {
  try {
    const { error } = await clientExploitation("tache_planifiee")
      .from("jobs").select("id").limit(1)
      .abortSignal(AbortSignal.timeout(DELAI_MS));
    if (error === null) return true;
  } catch {
    // Réponse identique si la configuration ou le réseau est indisponible.
  }
  console.error(JSON.stringify({ niveau: "erreur", contexte: "etat.base" }));
  return false;
}

export async function etatPublic(): Promise<boolean> {
  if (cachePublic && Date.now() < cachePublic.expireLe) return cachePublic.ok;
  lectureEnCours ??= sonderBase().then((ok) => {
    cachePublic = { ok, expireLe: Date.now() + CACHE_PUBLIC_MS };
    return ok;
  }).finally(() => { lectureEnCours = undefined; });
  return lectureEnCours;
}

export async function etatFile(): Promise<EtatFile> {
  if (!(await sonderBase())) return { etat: "indisponible" };
  try {
    const client = clientExploitation("tache_planifiee");
    const finAttente = new Date(Date.now() - SEUIL_RETARD_MINUTES * 60_000).toISOString();
    const veille = new Date(Date.now() - 24 * 3_600_000).toISOString();
    const signal = AbortSignal.timeout(DELAI_MS);
    const [retard, echecs] = await Promise.all([
      client.from("jobs").select("id", { count: "exact" }).limit(1).eq("state", "en_attente")
        .lt("run_after", finAttente).abortSignal(signal),
      client.from("jobs").select("id", { count: "exact" }).limit(1).eq("state", "echoue")
        .gt("finished_at", veille).abortSignal(signal),
    ]);
    if (retard.error === null && echecs.error === null
      && typeof retard.count === "number" && Number.isSafeInteger(retard.count)
      && typeof echecs.count === "number" && Number.isSafeInteger(echecs.count)) {
      return {
        etat: retard.count > 0 ? "file_en_retard" : "ok",
        enRetard: retard.count,
        echecs24h: echecs.count,
      };
    }
  } catch {
    // Seul le résultat agrégé sort du serveur.
  }
  console.error(JSON.stringify({ niveau: "erreur", contexte: "etat.file" }));
  return { etat: "lecture_file_impossible" };
}
