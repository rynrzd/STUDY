import type { Metadata } from "next";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FormulaireDevoir } from "@/components/professeur/FormulaireDevoir";
import { chapitresDuCoursPourDevoir } from "@/lib/banque-devoir";
import { coursAvecNiveauxDeBanque } from "@/lib/niveaux-banque-serveur";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { chapitresDuCours, coursDuProfesseur, seancesDuCours } from "@/lib/studio";

export const metadata: Metadata = { title: "Préparer un devoir" };
export const dynamic = "force-dynamic";

export default async function NouveauDevoir({ searchParams }: { searchParams: Promise<{ cours?: string; banque?: string }> }) {
  const personne = await sessionCourante();
  if (!personne) redirect("/connexion");
  const jeton = await jetonAccesDe(personne);
  if (!jeton) redirect("/connexion");

  const cours = await coursDuProfesseur(jeton);
  const seances = (await Promise.all(cours.map(async (unCours) =>
    (await seancesDuCours(jeton, unCours.id)).map((seance) => ({ id: seance.id, titre: seance.title, cours: unCours.id })),
  ))).flat();
  const chapitresPrives = (await Promise.all(cours.map(async (unCours) =>
    (await chapitresDuCours(jeton, unCours.id)).map((chapitre) => ({ cours: unCours.id, titre: chapitre.label })),
  ))).flat();
  const { cours: coursInitial, banque: banqueDemandee } = await searchParams;
  const coursBanque = await coursAvecNiveauxDeBanque(jeton, cours.map((unCours) => ({
    id: unCours.id, matiere: unCours.matiere, classe: unCours.classe ?? unCours.groupe,
  })));
  const banquesParCours = coursBanque.flatMap((unCours) => chapitresDuCoursPourDevoir(unCours)
    .map((ressource) => ({ cours: unCours.id, id: ressource.id, titre: ressource.titre })));
  // Ne jamais accepter un chapitre non autorisé simplement parce que l'URL le demande.
  const banqueInitiale = banquesParCours.find((item) => item.cours === coursInitial && item.id === banqueDemandee) ?? null;
  const suggestionsChapitre = [...chapitresPrives, ...banquesParCours.map((b) => ({ cours: b.cours, titre: b.titre }))];

  return (
    <div className="mx-auto max-w-[1250px]">
      <Link href="/professeur/devoirs" className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[color:var(--color-accent)] no-underline hover:underline">
        <ArrowLeft size={18} aria-hidden="true" /> Retour aux devoirs
      </Link>
      <h1 className="m-0 text-3xl font-bold tracking-tight sm:text-4xl">Préparer un devoir</h1>
      <p className="mb-6 mt-2 text-[color:var(--color-encre-faible)]">Écris les consignes, règle la remise et vérifie ce que les élèves verront avant de publier.</p>
      {cours.length > 0 ? (
        <FormulaireDevoir
          key={coursInitial ?? "sans-cours-preselectionne"}
          cours={cours.map((c) => ({ id: c.id, libelle: c.libelle, matiere: c.matiere, classe: c.classe ?? c.groupe }))}
          seances={seances}
          coursInitial={coursInitial}
          chapitresParCours={suggestionsChapitre}
          chapitreInitial={banqueInitiale?.titre ?? ""}
          idempotenceCreation={randomUUID()}
        />
      ) : (
        <p className="rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">Tu n&apos;as pas encore de cours attribué. <Link href="/professeur/classes">Voir mes classes</Link>.</p>
      )}
    </div>
  );
}
