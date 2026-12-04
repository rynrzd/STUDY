import "server-only";

import { clientExploitation } from "./supabase-serveur.ts";

const DELAI_MS = 2500;
const CACHE_PUBLIC_MS = 15_000;
const CACHE_PANNE_MS = 3_000;
export const SEUIL_RETARD_MINUTES = 15;

type EtatFile =
  | { etat: "indisponible" | "lecture_file_impossible" }
  | { etat: "ok" | "file_en_retard"; enRetard: number; echecs24h: number };

let cachePublic: { ok: boolean; expireLe: number } | undefined;
let lectureEnCours: Promise<boolean> | undefined;

async function sonderBase(): Promise<boolean> {
  try {
    const { error } = await clientExploitation("tache_planifiee")
      .from("storage_buckets_attendus").select("nom").limit(1)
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
    cachePublic = { ok, expireLe: Date.now() + (ok ? CACHE_PUBLIC_MS : CACHE_PANNE_MS) };
    return ok;
  }).finally(() => { lectureEnCours = undefined; });
  return lectureEnCours;
}

export async function etatFile(): Promise<EtatFile> {
  if (!(await sonderBase())) return { etat: "indisponible" };
  try {
    const client = clientExploitation("tache_planifiee");
    const { data, error } = await client.rpc("travaux_etat")
      .abortSignal(AbortSignal.timeout(DELAI_MS));
    const { en_retard: retard, echecs_24h: echecs } = data?.[0] ?? {};
    if (error === null && typeof retard === "number" && Number.isSafeInteger(retard)
      && typeof echecs === "number" && Number.isSafeInteger(echecs)) {
      return {
        etat: retard > 0 ? "file_en_retard" : "ok",
        enRetard: retard,
        echecs24h: echecs,
      };
    }
  } catch {
    // Seul le résultat agrégé sort du serveur.
  }
  console.error(JSON.stringify({ niveau: "erreur", contexte: "etat.file" }));
  return { etat: "lecture_file_impossible" };
}
