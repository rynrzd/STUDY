/** Recette visuelle locale, sans authentification ni données personnelles.
 * Le layout /apercu est inaccessible aux utilisateurs en production. */
import Link from "next/link";
import { ChapitreInteractif } from "@/components/banque/ChapitreInteractif";
import { RESSOURCES_BANQUE } from "@/lib/banque-informations";
import { parcoursPourRessource } from "@/lib/banque-parcours";

export default async function ApercuRefonte({ searchParams }: {
  searchParams: Promise<{ sujet?: string; onglet?: string }>;
}) {
  const { sujet, onglet } = await searchParams;
  const id = sujet === "histoire" ? "geo-tech-1-rotterdam" : sujet === "francais" ? "francais-1-figures-styles" : "maths-fonctions-affines";
  const ressource = RESSOURCES_BANQUE.find((r) => r.id === id);
  if (!ressource) return null;
  return <main id="contenu" tabIndex={-1} className="min-h-screen bg-[color:var(--color-fond)] px-4 py-8 sm:px-8">
    <nav className="mx-auto mb-4 flex max-w-6xl flex-wrap gap-3 text-sm">
      <Link href="/apercu/refonte?sujet=maths">Mathématiques</Link>
      <Link href="/apercu/refonte?sujet=histoire">Histoire-géographie</Link>
      <Link href="/apercu/refonte?sujet=francais">Français</Link>
    </nav>
    <ChapitreInteractif ressource={ressource} parcours={parcoursPourRessource(id)} retour="/apercu/refonte" modeInitial={onglet === "exercices" ? "exercices" : "lecon"} />
  </main>;
}
