import "server-only";

import { z } from "zod";
import { baseConfiguree, clientExploitation } from "@/lib/supabase-serveur";
import { MAX_ENSEIGNEMENTS_SOUHAITES } from "@/lib/projet-professeur";
import { matiereDeclaree } from "@/lib/matieres-professeur";

export interface ClasseInscription {
  id: string;
  label: string;
}

export interface EtablissementInscription {
  id: string;
  nom: string;
  classes: ClasseInscription[];
}

export interface AffectationInscription {
  classeId: string;
  matiere: string;
}

const uuid = z.string().uuid();

/** Annuaire public restreint aux noms des lycées et de leurs classes actuelles.
 * Aucun élève, professeur, e-mail ou code d'accès n'est exposé. */
export async function annuaireInscriptionProfesseur(): Promise<EtablissementInscription[]> {
  if (!baseConfiguree()) return [];
  const client = clientExploitation("decouverte_etablissement");
  const { data: ecoles, error } = await client.from("organizations")
    .select("id, name")
    .eq("autonome", false).in("state", ["actif", "preparation"])
    .order("name").limit(150);
  if (error || !ecoles?.length) return [];
  const ids = ecoles.map((ecole) => ecole.id);
  const { data: annees, error: erreurAnnees } = await client.from("academic_years")
    .select("id, organization_id")
    .in("organization_id", ids).eq("is_current", true).is("archived_at", null);
  if (erreurAnnees || !annees?.length) return [];
  const { data: classes, error: erreurClasses } = await client.from("classes")
    .select("id, organization_id, academic_year_id, label")
    .in("academic_year_id", annees.map((annee) => annee.id)).is("archived_at", null)
    .order("label").limit(1000);
  if (erreurClasses) return [];
  const anneesCourantes = new Set(annees.map((annee) => `${annee.organization_id}|${annee.id}`));
  return ecoles.map((ecole) => ({
    id: ecole.id,
    nom: ecole.name,
    classes: (classes ?? []).filter((c) => c.organization_id === ecole.id &&
      anneesCourantes.has(`${c.organization_id}|${c.academic_year_id}`))
      .map((c) => ({ id: c.id, label: c.label })),
  }));
}

/** Revalidation serveur, indépendante des identifiants postés par le navigateur. */
export async function validerAffectationsInscription(
  organisation: unknown,
  entrees: unknown,
  matieresDeclarees: readonly string[],
): Promise<{ ecole: EtablissementInscription; affectations: AffectationInscription[] } | null> {
  if (!uuid.safeParse(organisation).success || !Array.isArray(entrees) ||
      entrees.length < 1 || entrees.length > MAX_ENSEIGNEMENTS_SOUHAITES) return null;
  const annuaire = await annuaireInscriptionProfesseur();
  const ecole = annuaire.find((item) => item.id === organisation);
  if (!ecole) return null;
  const affectations: AffectationInscription[] = [];
  const uniques = new Set<string>();
  for (const entree of entrees) {
    if (!entree || typeof entree !== "object") return null;
    const { classeId, matiere } = entree as Record<string, unknown>;
    if (typeof classeId !== "string" || typeof matiere !== "string" ||
        !ecole.classes.some((classe) => classe.id === classeId) ||
        !matiereDeclaree(matiere, matieresDeclarees)) return null;
    const cle = `${classeId}|${matiere}`;
    if (uniques.has(cle)) return null;
    uniques.add(cle);
    affectations.push({ classeId, matiere });
  }
  return { ecole, affectations };
}
