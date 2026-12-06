"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { sessionCourante, jetonAccesDe } from "@/lib/session-serveur";
import { document as lireDocument, revision } from "@/lib/studio-documents";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { supportDepuisDocument } from "@/lib/revision/support-document";
import { REGLAGES_PAR_DEFAUT } from "@/lib/document-cours";

export async function preparerSupport(donnees: FormData): Promise<void> {
  const params = z.object({ source: z.string().uuid(), revision: z.string().uuid(), cle: z.string().uuid() }).safeParse(Object.fromEntries(donnees));
  if (!params.success) redirect("/professeur/studio");
  const personne = await sessionCourante();
  if (!personne?.roles.includes("professeur")) redirect("/connexion");
  const jeton = await jetonAccesDe(personne);
  if (!jeton) redirect("/connexion");
  const doc = await lireDocument(jeton, params.data.source);
  if (!doc || doc.revisionId !== params.data.revision) redirect("/professeur/studio");
  const courante = await revision(jeton, doc.revisionId);
  const support = courante ? supportDepuisDocument(courante.document, doc.revisionId) : null;
  if (!support) redirect(`/professeur/studio/${doc.id}?support=illisible`);
  const resultat = await clientUtilisateur(jeton).rpc("pedagogie_deriver", {
    p_source: doc.id, p_revision: doc.revisionId, p_cle: params.data.cle,
    p_corps: { document: support, reglages: { ...REGLAGES_PAR_DEFAUT, modele: "fiche" } },
  });
  if (resultat.error || !resultat.data) redirect(`/professeur/studio/${doc.id}?support=erreur`);
  redirect(`/professeur/studio/${String(resultat.data)}`);
}
