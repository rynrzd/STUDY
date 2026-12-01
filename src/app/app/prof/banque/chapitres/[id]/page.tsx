import type { Metadata } from "next";
import { AccesIndisponible } from "@/components/study/ui";
import { ChapitreInteractif } from "@/components/banque/ChapitreInteractif";
import { affectationsDeLaBanque, ressourcesPour } from "@/lib/banque-informations";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { matieresDeclareesDuProfesseur } from "@/lib/matieres-professeur-serveur";
import { projetDuProfesseur } from "@/lib/projet-professeur-serveur";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { contexteApp } from "@/lib/v6/contexte";
import { affectationsAvecNiveaux } from "@/lib/niveaux-banque-serveur";

export const metadata: Metadata = { title: "Chapitre pédagogique | Banque professeur" };
export const dynamic = "force-dynamic";

export default async function ChapitreProfesseur({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ selection?: string; onglet?: string }>;
}) {
  const ctx = await contexteApp();
  if (!ctx.roles.professeur) return <AccesIndisponible retour="/app/prof/banque" />;
  const [{ id }, query, declarations, projet, coursLus] = await Promise.all([
    params, searchParams,
    matieresDeclareesDuProfesseur(ctx.jeton),
    projetDuProfesseur(ctx.jeton),
    clientUtilisateur(ctx.jeton).rpc("mes_cours"),
  ]);
  const cours = ((coursLus.data ?? []) as { id: string; matiere: string; classe: string | null; enseigne: boolean }[])
    .filter((c) => c.enseigne);
  const affectations = await affectationsAvecNiveaux(ctx.jeton, ctx.personne.profileId,
    affectationsDeLaBanque(declarations, cours, projet.enseignements));
  const selection = affectations.find((a) => a.cle === query.selection && ressourcesPour(a).some((r) => r.id === id))
    ?? affectations.find((a) => ressourcesPour(a).some((r) => r.id === id));
  const ressource = selection ? ressourcesPour(selection).find((r) => r.id === id) : null;
  if (!ressource || !selection) return <AccesIndisponible retour="/app/prof/banque" />;

  return <ChapitreInteractif ressource={ressource} parcours={parcoursPourRessource(id)} retour={`/app/prof/banque?selection=${encodeURIComponent(selection.cle)}`} coursId={selection.coursId} modeInitial={query.onglet === "exercices" ? "exercices" : "lecon"} professeur />;
}
