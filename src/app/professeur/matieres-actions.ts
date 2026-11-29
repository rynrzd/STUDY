"use server";

import { redirect } from "next/navigation";
import { validerMatieresProfesseur } from "@/lib/matieres-professeur";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { clientUtilisateur } from "@/lib/supabase-serveur";

export interface EtatDeclarationMatieres { message?: string }

export async function declarerMatieres(_etat: EtatDeclarationMatieres, donnees: FormData): Promise<EtatDeclarationMatieres> {
  const personne = await sessionCourante();
  if (!personne || !personne.roles.includes("professeur")) return { message: "Compte professeur requis." };
  const jeton = await jetonAccesDe(personne);
  if (!jeton) return { message: "La session a expiré. Reconnecte-toi." };
  const matieres = validerMatieresProfesseur(donnees.getAll("matieres"));
  if (!matieres) return { message: "Choisis au moins une matière parmi la liste proposée." };

  const { error } = await clientUtilisateur(jeton).rpc("professeur_declarer_matieres", { p_matieres: matieres });
  if (error) {
    return { message: error.message?.includes("MATIERES_DEJA_DEFINIES")
      ? "Tes matières sont déjà enregistrées. Recharge la page."
      : "Impossible d’enregistrer tes matières pour le moment. Réessaie." };
  }
  redirect("/professeur");
}
