import type { Metadata } from "next";
import { AccesIndisponible } from "@/components/study/ui";
import { RubriqueCoursEleve } from "@/components/study/Rubriques";
import { ChapitreInteractif } from "@/components/banque/ChapitreInteractif";
import { affectationsDeLaBanque, ressourcesPour } from "@/lib/banque-informations";
import { choisirBanqueAutorisee } from "@/lib/banque-navigation";
import { lienVueBanque } from "@/lib/banque-rubriques";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { mesCours } from "@/lib/v6/cours";
import { contexteApp } from "@/lib/v6/contexte";
import { affectationsAvecNiveaux } from "@/lib/niveaux-banque-serveur";

export const metadata: Metadata = { title: "Leçon et exercices | Banque d'informations" };
export const dynamic = "force-dynamic";

/** L'identifiant de la fiche ne suffit jamais à ouvrir une autre matière. */
export default async function ChapitreEleve({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ cours?: string | string[]; selection?: string | string[]; onglet?: string | string[]; q?: string | string[] }>;
}) {
  const ctx = await contexteApp();
  const [{ id }, query, cours] = await Promise.all([params, searchParams, mesCours(ctx.jeton)]);
  if (!ctx.roles.eleve || cours === null) return <AccesIndisponible retour="/app/banque" />;
  const affectations = await affectationsAvecNiveaux(ctx.jeton, null, affectationsDeLaBanque([], cours.filter((c) => !c.enseigne).map((c) => ({
    id: c.id, matiere: c.matiere, classe: c.classe, enseigne: true,
  })), []));
  const autoriseesPourCetteFiche = affectations.filter((a) => ressourcesPour(a).some((r) => r.id === id));
  // Pour une URL moderne `?cours=`, l'absence de correspondance est un refus,
  // jamais un repli vers une autre classe de même matière.
  const selection = choisirBanqueAutorisee(autoriseesPourCetteFiche, query);
  const ressource = selection ? ressourcesPour(selection).find((r) => r.id === id) : null;
  if (!ressource || !selection) return <AccesIndisponible retour="/app/banque" />;

  return <>
    <RubriqueCoursEleve actif="/app/banque" />
    <ChapitreInteractif ressource={ressource} parcours={parcoursPourRessource(id)} retour={lienVueBanque(selection, "revisions", typeof query.q === "string" ? query.q : "")} coursId={selection.coursId} modeInitial={query.onglet === "exercices" ? "exercices" : "lecon"} />
  </>;
}
