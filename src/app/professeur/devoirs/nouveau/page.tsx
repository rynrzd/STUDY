import type { Metadata } from "next";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { FormulaireDevoir } from "@/components/professeur/FormulaireDevoir";
import { chapitresDuCoursPourDevoir, propositionDevoirBanque } from "@/lib/banque-devoir";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { coursDuProfesseur, seancesDuCours } from "@/lib/studio";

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
  const { cours: coursInitial, banque: banqueDemandee } = await searchParams;
  const banquesParCours = cours.flatMap((unCours) => chapitresDuCoursPourDevoir({
    id: unCours.id, matiere: unCours.matiere, classe: unCours.classe ?? unCours.groupe,
  }).map((ressource) => ({ cours: unCours.id, id: ressource.id, titre: ressource.titre })));
  // Ne jamais accepter un chapitre non autorisé simplement parce que l'URL le demande.
  const banqueInitiale = banquesParCours.find((item) => item.cours === coursInitial && item.id === banqueDemandee) ?? null;
  const coursSelectionne = cours.find((c) => c.id === coursInitial) ?? null;
  const chapitreSelectionne = coursSelectionne && banqueInitiale
    ? chapitresDuCoursPourDevoir({ id: coursSelectionne.id, matiere: coursSelectionne.matiere, classe: coursSelectionne.classe ?? coursSelectionne.groupe })
      .find((ressource) => ressource.id === banqueInitiale.id)
    : null;
  const proposition = chapitreSelectionne ? propositionDevoirBanque(chapitreSelectionne) : null;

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
          banquesParCours={banquesParCours}
          banqueInitiale={banqueInitiale?.id ?? null}
          propositionBanque={proposition}
          idempotenceCreation={randomUUID()}
        />
      ) : (
        <p className="rounded-xl border border-[color:var(--color-bordure)] bg-white p-5">Tu n&apos;as pas encore de cours attribué. <Link href="/professeur/classes">Voir mes classes</Link>.</p>
      )}
    </div>
  );
}
