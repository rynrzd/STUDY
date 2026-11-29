import "server-only";

import { clientUtilisateur } from "./supabase-serveur.ts";

/** Lecture de la déclaration figée en base, jamais depuis user_metadata. */
export async function matieresDeclareesDuProfesseur(jeton: string): Promise<string[]> {
  const { data, error } = await clientUtilisateur(jeton)
    .from("teacher_subject_declarations")
    .select("label")
    .order("label")
    .limit(12);
  if (error) {
    console.error(JSON.stringify({ niveau: "erreur", contexte: "professeur.matieres", code: error.code }));
    return [];
  }
  return ((data ?? []) as { label: string }[]).map((ligne) => ligne.label);
}
