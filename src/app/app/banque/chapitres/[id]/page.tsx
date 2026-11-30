import type { Metadata } from "next";
import { AccesIndisponible } from "@/components/study/ui";
import { RubriqueCoursEleve } from "@/components/study/Rubriques";
import { ChapitreInteractif } from "@/components/banque/ChapitreInteractif";
import { affectationsDeLaBanque, ressourcesPour } from "@/lib/banque-informations";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { mesCours } from "@/lib/v6/cours";
import { contexteApp } from "@/lib/v6/contexte";

export const metadata: Metadata = { title: "Leçon et exercices | Banque d'informations" };
export const dynamic = "force-dynamic";

/** L'identifiant de la fiche ne suffit jamais à ouvrir une autre matière. */
export default async function ChapitreEleve({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ selection?: string; onglet?: string }>;
}) {
  const ctx = await contexteApp();
  const [{ id }, query, cours] = await Promise.all([params, searchParams, mesCours(ctx.jeton)]);
  if (!ctx.roles.eleve || cours === null) return <AccesIndisponible retour="/app/banque" />;
  const affectations = affectationsDeLaBanque([], cours.filter((c) => !c.enseigne).map((c) => ({
    id: c.id, matiere: c.matiere, classe: c.classe, enseigne: true,
  })), []);
  const selection = affectations.find((a) => a.cle === query.selection && ressourcesPour(a).some((r) => r.id === id))
    ?? affectations.find((a) => ressourcesPour(a).some((r) => r.id === id));
  const ressource = selection ? ressourcesPour(selection).find((r) => r.id === id) : null;
  if (!ressource || !selection) return <AccesIndisponible retour="/app/banque" />;

  return <>
    <RubriqueCoursEleve actif="/app/banque" />
    <ChapitreInteractif ressource={ressource} parcours={parcoursPourRessource(id)} retour={`/app/banque?selection=${encodeURIComponent(selection.cle)}`} coursId={selection.coursId} modeInitial={query.onglet === "exercices" ? "exercices" : "lecon"} />
  </>;
}
