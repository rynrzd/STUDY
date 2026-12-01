import Link from "next/link";
import { CadreConnexion } from "@/components/study/connexion/CadreConnexion";
import { pagePrivee } from "@/lib/metadonnees";
import { annuaireInscriptionProfesseur } from "@/lib/annuaire-inscription-professeur";
import { FormulaireInscriptionEtapes } from "./FormulaireEtapes";

export const metadata = pagePrivee({ titre: "Créer un compte professeur", description: "Créer son espace de classe AvecStudy." });
export const dynamic = "force-dynamic";

export default async function Page() {
  const etablissements = await annuaireInscriptionProfesseur();
  return <CadreConnexion maquetteMobile="inscription" titre="Crée ton espace professeur." publicCible="professeur" enteteDansContenu><FormulaireInscriptionEtapes etablissements={etablissements} /><p className="mt-5 text-center text-[0.9375rem]"><Link className="font-semibold text-[color:var(--color-accent)]" href="/connexion">J’ai déjà un compte</Link></p></CadreConnexion>;
}
