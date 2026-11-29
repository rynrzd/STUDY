import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Cadre } from "@/components/app/Cadre";
import { LIENS_PROFESSEUR } from "@/components/app/espaces";
import { IntroConnexion } from "@/components/study/IntroConnexion";
import { estEnseignant, jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { matieresDeclareesDuProfesseur } from "@/lib/matieres-professeur-serveur";
import { DeclarationMatieres } from "./DeclarationMatieres";

export const metadata: Metadata = {
  title: { default: "Espace professeur", template: "%s — AvecStudy" },
  robots: { index: false, follow: false },
};

/**
 * Espace professeur — cahier V2, §8.
 *
 * Le contrôle de rôle est fait ici pour toute la section. Il évite d'ouvrir un
 * écran vide à quelqu'un qui n'a rien à y faire ; il ne protège pas les données
 * à lui seul : chaque lecture passe ensuite par le jeton de la personne, et
 * c'est RLS qui décide.
 */
export const dynamic = "force-dynamic";

export default async function GabaritProfesseur({ children }: { children: React.ReactNode }) {
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");
  if (personne.activationRequise) redirect("/activation");
  if (!estEnseignant(personne)) redirect("/app");

  const jeton = await jetonAccesDe(personne);
  if (!jeton) redirect("/connexion");
  const { data: organisation } = personne.organizationId
    ? await clientUtilisateur(jeton).from("organizations").select("autonome").eq("id", personne.organizationId).maybeSingle()
    : { data: null };
  // Les comptes antérieurs choisissent leurs matières une fois avant tout
  // accès aux écrans d'enseignement. Aucun accès automatique n'est hérité.
  const declarationRequise = organisation?.autonome === true &&
    (await matieresDeclareesDuProfesseur(jeton)).length === 0;

  if (declarationRequise) {
    return <Cadre liens={LIENS_PROFESSEUR} personne={personne} contexte={personne.organisation}>
      <DeclarationMatieres />
    </Cadre>;
  }

  return (
    <>
      <IntroConnexion />
      <Cadre liens={LIENS_PROFESSEUR} personne={personne} contexte={personne.organisation}>
        {children}
      </Cadre>
    </>
  );
}
