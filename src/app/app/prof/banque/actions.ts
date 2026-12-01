"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { affectationsDeLaBanque } from "@/lib/banque-informations";
import { matieresDeclareesDuProfesseur } from "@/lib/matieres-professeur-serveur";
import { projetDuProfesseur } from "@/lib/projet-professeur-serveur";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { contexteApp } from "@/lib/v6/contexte";

export async function reglerNiveauBanque(
  _precedent: { message?: string; ok?: boolean },
  donnees: FormData,
): Promise<{ message?: string; ok?: boolean }> {
  const ctx = await contexteApp();
  if (!ctx.roles.professeur) redirect("/app");
  const cle = String(donnees.get("selection") ?? "");
  const niveau = String(donnees.get("niveau") ?? "");
  if (!["seconde", "premiere", "terminale"].includes(niveau)) {
    return { message: "Choisis Seconde, Première ou Terminale." };
  }
  const [declarations, projet, coursLus] = await Promise.all([
    matieresDeclareesDuProfesseur(ctx.jeton),
    projetDuProfesseur(ctx.jeton),
    clientUtilisateur(ctx.jeton).rpc("mes_cours"),
  ]);
  const cours = ((coursLus.data ?? []) as { id: string; matiere: string; classe: string | null; enseigne: boolean }[])
    .filter((c) => c.enseigne);
  const permis = affectationsDeLaBanque(declarations, cours, projet.enseignements).some((a) => a.cle === cle);
  if (!permis) return { message: "Cet enseignement n'est pas associé à ton compte." };
  const { error } = await clientUtilisateur(ctx.jeton).from("teacher_bank_levels").upsert({
    profile_id: ctx.personne.profileId,
    selection_key: cle,
    level: niveau,
    updated_at: new Date().toISOString(),
  }, { onConflict: "profile_id,selection_key" });
  if (error) return { message: "Impossible d'enregistrer ce niveau pour le moment. Tes cours restent accessibles." };
  revalidatePath("/app/prof/banque");
  return { ok: true, message: "Niveau enregistré. La banque affiche maintenant les chapitres correspondants." };
}
