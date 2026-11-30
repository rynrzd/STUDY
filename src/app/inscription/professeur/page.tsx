import Link from "next/link";
import { CadreConnexion } from "@/components/study/connexion/CadreConnexion";
import { pagePrivee } from "@/lib/metadonnees";
import { FormulaireInscriptionEtapes } from "./FormulaireEtapes";

export const metadata = pagePrivee({ titre: "Créer un compte professeur", description: "Créer son espace de classe AvecStudy." });

export default function Page() {
  return <CadreConnexion maquetteMobile="inscription" titre="Crée ton espace professeur." publicCible="professeur" enteteDansContenu><FormulaireInscriptionEtapes /><p className="mt-5 text-center text-[0.9375rem]"><Link className="font-semibold text-[color:var(--color-accent)]" href="/connexion">J’ai déjà un compte</Link></p></CadreConnexion>;
}
