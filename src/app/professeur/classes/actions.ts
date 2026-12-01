"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { document as lireDocument } from "@/lib/studio-documents";
import { matiereDeclaree } from "@/lib/matieres-professeur";
import { matieresDeclareesDuProfesseur } from "@/lib/matieres-professeur-serveur";
import { revalidatePath } from "next/cache";

export interface EtatCreationClasse { readonly ok?: boolean; readonly message?: string }

const schema = z.object({ classe: z.string().trim().min(2).max(80), matiere: z.string().trim().min(2).max(80), niveau: z.enum(["seconde", "premiere", "terminale"]) });

export async function creerClasse(_precedent: EtatCreationClasse, donnees: FormData): Promise<EtatCreationClasse> {
  const personne = await sessionCourante();
  if (!personne) redirect("/connexion");
  const jeton = await jetonAccesDe(personne);
  if (!jeton) redirect("/connexion?motif=expiree");
  const saisie = schema.safeParse({ classe: donnees.get("classe"), matiere: donnees.get("matiere"), niveau: donnees.get("niveau") || undefined });
  if (!saisie.success) return { ok: false, message: "Indique le nom de la classe, ta matière et son niveau réel (Seconde, Première ou Terminale)." };
  if (!matiereDeclaree(saisie.data.matiere, await matieresDeclareesDuProfesseur(jeton))) {
    return { ok: false, message: "Cette matière ne fait pas partie de celles déclarées sur ton compte professeur." };
  }
  const retour = z.object({ document: z.uuid(), revision: z.uuid() }).safeParse({
    document: donnees.get("document"),
    revision: donnees.get("revision"),
  });
  if (retour.success) {
    const brouillon = await lireDocument(jeton, retour.data.document);
    if (brouillon?.revisionId !== retour.data.revision) {
      return { ok: false, message: "Le brouillon a changé. Rechargez sa publication avant de créer la classe." };
    }
  }
  const { data, error } = await clientUtilisateur(jeton).rpc("classe_autonome_creer", {
    p_organisation: personne.organizationId,
    p_libelle: saisie.data.classe,
    p_matiere: saisie.data.matiere,
  });
  if (error) {
    if (error.message?.includes("MATIERE_NON_AUTORISEE")) return { ok: false, message: "Cette matière n'est pas autorisée pour ton compte." };
    if (error.message?.includes("CLASSE_EXISTANTE_REJOINDRE")) {
      return { ok: false, message: "Cette classe existe déjà. Demande un code au professeur responsable : chaque enseignant rejoint sa matière sans toucher aux cours de ses collègues." };
    }
    if (error.code === "23505" || error.message?.includes("classes_alias_niveau_annee")) {
      return { ok: false, message: "Cette classe existe peut-être déjà sous une autre écriture (par exemple « 1STI2D2 » et « Première STI2D 2 »). Rejoins-la avec le code du collègue responsable." };
    }
    return { ok: false, message: "La classe n’a pas pu être créée. Vérifie les informations puis réessaie." };
  }
  const classe = ((data ?? []) as { classe: string }[])[0]?.classe;
  if (classe) {
    const { error: niveauErreur } = await clientUtilisateur(jeton).from("class_level_settings").upsert({
      class_id: classe, level: saisie.data.niveau,
      updated_by: personne.profileId, updated_at: new Date().toISOString(),
    }, { onConflict: "class_id" });
    // La classe existe déjà : ne jamais relancer l'action après un échec
    // de préférence de niveau, sinon on créerait une demande en double.
    if (niveauErreur) redirect(`/professeur/classes?classe=${classe}&niveau=erreur`);
  }
  if (retour.success) {
    redirect(`/professeur/studio/${retour.data.document}/publication?revision=${retour.data.revision}`);
  }
  redirect(classe ? `/professeur/classes?classe=${classe}` : "/professeur/classes");
}

/** Le niveau commun est modifiable uniquement par le responsable de classe,
 * vérifié en RLS. Jamais de mutation sur une classe issue d'un simple ID d'URL. */
export async function reglerNiveauClasse(
  _precedent: EtatCreationClasse,
  donnees: FormData,
): Promise<EtatCreationClasse> {
  const personne = await sessionCourante();
  if (!personne || !personne.roles.includes("professeur")) redirect("/connexion");
  const jeton = await jetonAccesDe(personne);
  if (!jeton) redirect("/connexion?motif=expiree");
  const classe = z.string().uuid().safeParse(donnees.get("classe"));
  const niveau = z.enum(["seconde", "premiere", "terminale"]).safeParse(donnees.get("niveau"));
  if (!classe.success || !niveau.success) return { ok: false, message: "Choisis une classe et un niveau valides." };
  const { error } = await clientUtilisateur(jeton).from("class_level_settings").upsert({
    class_id: classe.data, level: niveau.data,
    updated_by: personne.profileId, updated_at: new Date().toISOString(),
  }, { onConflict: "class_id" });
  if (error) return { ok: false, message: "Impossible de modifier le niveau. Seul le professeur responsable ou l'administration peut le faire." };
  revalidatePath("/professeur/classes");
  revalidatePath("/app/prof/banque");
  revalidatePath("/app/banque");
  return { ok: true, message: "Niveau enregistré pour toute la classe : chaque matière et chaque élève utiliseront ce programme." };
}
