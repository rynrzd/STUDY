import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FormulaireDevoir } from "@/components/professeur/FormulaireDevoir";
import { Coque } from "@/components/study/Coque";
import { CONTEXTE_FICTIF } from "@/app/apercu/fictif";

export const metadata: Metadata = {
  title: "Expérience de création de devoir — AvecStudy",
  robots: { index: false, follow: false },
};

/**
 * Démonstration en accès libre sur les seuls déploiements de prévisualisation.
 * Aucune session, aucun appel de sauvegarde, aucune donnée scolaire réelle.
 */
export default function ExperienceCreationDevoir() {
  if (process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview") notFound();

  return (
    <Coque ctx={{
      ...CONTEXTE_FICTIF,
      personne: {
        ...CONTEXTE_FICTIF.personne,
        prenom: "Camille",
        nom: "Exemple",
        organisation: "Lycée de démonstration",
        roles: ["professeur"],
      },
      chemin: "/professeur/devoirs/nouveau",
      roles: { ...CONTEXTE_FICTIF.roles, professeur: true, eleve: false },
      contextes: [],
      classeActive: null,
    }}>
      <div className="mx-auto max-w-[1250px]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-widest text-[color:var(--color-accent)]">Nouvelle expérience · maquette interactive</p>
            <h1 className="mb-0 mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Préparer un devoir</h1>
          </div>
          <span className="rounded-full border border-[color:var(--color-bordure)] bg-white px-4 py-2 text-sm text-[color:var(--color-encre-faible)]">Données fictives · rien n’est publié</span>
        </div>
        <FormulaireDevoir
          demonstration
          coursInitial="00000000-0000-4000-8000-0000000000a1"
          cours={[
            { id: "00000000-0000-4000-8000-0000000000a1", libelle: "Terminale STI2D · Mathématiques", classe: "Terminale STI2D", matiere: "Mathématiques" },
            { id: "00000000-0000-4000-8000-0000000000a2", libelle: "Première 1 · Mathématiques", classe: "Première 1", matiere: "Mathématiques" },
            { id: "00000000-0000-4000-8000-0000000000a3", libelle: "Terminale STI2D · Anglais", classe: "Terminale STI2D", matiere: "Anglais" },
          ]}
          seances={[
            { id: "00000000-0000-4000-8000-0000000000b1", cours: "00000000-0000-4000-8000-0000000000a1", titre: "Les fonctions de référence" },
          ]}
          idempotenceCreation="00000000-0000-4000-8000-0000000000c1"
        />
      </div>
    </Coque>
  );
}
