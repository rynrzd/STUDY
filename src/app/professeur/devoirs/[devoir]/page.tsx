import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileCheck2 } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { FormulaireDevoir } from "@/components/professeur/FormulaireDevoir";
import { ApercuDevoirEleve } from "@/components/devoirs/ApercuDevoirEleve";
import { champsEcheanceDevoir } from "@/lib/echeances-devoirs";
import { SuiviRemises } from "@/components/professeur/SuiviRemises";
import { BasculeDevoir } from "@/components/professeur/BasculeDevoir";
import { CorrectionCommune } from "@/components/professeur/CorrectionCommune";
import { correctionCommune, devoir as lireDevoir, suiviDuDevoir } from "@/lib/devoirs";
import { instantLisible } from "@/lib/horodatage";
import { pagePrivee } from "@/lib/metadonnees";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { chapitresDuCours, coursDuProfesseur } from "@/lib/studio";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { NotionsDevoir } from "@/components/professeur/NotionsDevoir";
import { notionsMentionneesDansDevoir } from "@/lib/revision/notions-de-devoir";
import { chapitresDuCoursPourDevoir } from "@/lib/banque-devoir";

export const metadata: Metadata = pagePrivee({
  titre: "Devoir",
  description: "Le suivi des remises et les corrections d'un devoir.",
});

/**
 * Un devoir, côté professeur — cahier V5, §2, §4 et §5.
 *
 * Trois moments sur un seul écran : ce que le devoir dit, qui a rendu, et ce
 * qu'on leur répond. Les séparer obligerait à revenir en arrière pour relire
 * la consigne pendant qu'on corrige.
 */
export const dynamic = "force-dynamic";

const ETATS: Record<string, string> = {
  brouillon: "Brouillon — vos élèves ne le voient pas",
  publie: "Publié",
  publie_en_retard: "Publié — échéance passée, les retards sont acceptés",
  ferme: "Fermé — l'échéance est passée et les retards sont refusés",
  archive: "Archivé",
};

export default async function PageDevoirProfesseur({
  params,
  searchParams,
}: {
  params: Promise<{ devoir: string }>;
  searchParams: Promise<{ publication?: string }>;
}) {
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");
  if (personne.activationRequise) redirect("/activation");
  if (!personne.roles.includes("professeur")) redirect("/app");

  const jeton = await jetonAccesDe(personne);
  if (jeton === null) redirect("/connexion");

  const { devoir: identifiant } = await params;
  const retour = (await searchParams).publication;
  const leDevoir = await lireDevoir(jeton, identifiant);
  if (leDevoir === null) notFound();

  const [cours, suivi, commune] = await Promise.all([
    coursDuProfesseur(jeton),
    suiviDuDevoir(jeton, identifiant),
    correctionCommune(jeton, identifiant),
  ]);

  const libelle = cours.find((unCours) => unCours.id === leDevoir.cours)?.libelle ?? "Cours";
  const banquesParCours = cours.flatMap((unCours) => chapitresDuCoursPourDevoir({
    id: unCours.id, matiere: unCours.matiere, classe: unCours.classe ?? unCours.groupe,
  }).map((ressource) => ({ cours: unCours.id, id: ressource.id, titre: ressource.titre })));
  const chapitresPrives = (await Promise.all(cours.map(async (unCours) =>
    (await chapitresDuCours(jeton, unCours.id)).map((chapitre) => ({ cours: unCours.id, titre: chapitre.label })),
  ))).flat();
  const banqueAssociee = banquesParCours.find((chapitre) => chapitre.cours === leDevoir.cours && chapitre.id === leDevoir.banqueId) ?? null;
  const client = clientUtilisateur(jeton);
  const [notions, choix] = await Promise.all([
    client.from("notions").select("id, label").eq("teaching_space_id", leDevoir.cours).is("archived_at", null).order("label"),
    client.from("assignments").select("revision_notions").eq("id", identifiant).single(),
  ]);
  const selection: string[] = choix.data?.revision_notions ?? [];
  const suggestions = notionsMentionneesDansDevoir(leDevoir.titre, leDevoir.consigne, notions.data ?? []);

  return (
    <article>
      <nav aria-label="Fil d'ariane" className="mb-6 print:hidden">
        <Link href="/professeur/devoirs" className="lien-fleche text-[length:var(--text-tableau)]">
          <span aria-hidden="true">←</span> Mes devoirs
        </Link>
      </nav>

      <p className="m-0 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
        {libelle}
      </p>

      <h1
        data-testid="devoir-titre"
        className="m-0 mt-1 text-[length:var(--text-h1-app)] leading-[var(--text-h1-app--line-height)]"
      >
        {leDevoir.titre}
      </h1>

      <p
        data-testid="devoir-etat"
        data-etat={leDevoir.etat}
        className="m-0 mt-2 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]"
      >
        {ETATS[leDevoir.etat] ?? leDevoir.etat}
        {leDevoir.echeance !== null ? ` — à rendre le ${instantLisible(leDevoir.echeance)}` : ""}
      </p>

      {retour === "publie" && leDevoir.etat !== "brouillon" ? (
        <section role="status" className="message-nouveau mt-6 overflow-hidden rounded-2xl border border-[color:var(--color-succes)] bg-[color:var(--color-succes-fond)] p-5 sm:p-7">
          <CheckCircle2 size={40} className="mb-3 text-[color:var(--color-succes)]" aria-hidden="true" />
          <h2 className="m-0 text-2xl font-bold text-[color:var(--color-succes)] sm:text-3xl">Ton devoir est publié !</h2>
          <p className="mb-5 mt-2 text-[color:var(--color-encre)]">Les élèves de {libelle} peuvent maintenant consulter « {leDevoir.titre} ».</p>
          <div className="flex flex-wrap items-center gap-3">
            <a className="bouton bouton-primaire inline-flex items-center gap-2" href="#apercu-devoir">Voir le devoir <ArrowRight size={17} aria-hidden="true" /></a>
            <Link href="/professeur/devoirs/nouveau" className="bouton bouton-secondaire">Créer un autre devoir</Link>
          </div>
        </section>
      ) : null}
      {retour === "brouillon" && leDevoir.etat === "brouillon" ? (
        <section role="status" className="message-nouveau mt-6 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-5 sm:p-6">
          <FileCheck2 size={31} className="mb-2 text-[color:var(--color-accent)]" aria-hidden="true" />
          <h2 className="m-0 text-xl font-bold">Brouillon enregistré</h2>
          <p className="mt-2">Il est privé : tes élèves ne voient pas encore ce devoir. Tu peux le retrouver dans Mes devoirs.</p>
          <div className="flex flex-wrap gap-3">
            <a href="#modifier-devoir" className="bouton bouton-primaire">Continuer mon devoir</a>
            <Link href="/professeur/devoirs" className="bouton bouton-secondaire">Mes devoirs</Link>
          </div>
        </section>
      ) : null}
      {retour === "echec" ? (
        <p role="alert" className="mt-4 rounded-xl border border-[color:var(--color-erreur)] bg-[color:var(--color-erreur-fond)] p-4 text-[color:var(--color-erreur)]">
          Le devoir est bien enregistré en brouillon, mais sa publication a échoué. Tu peux réessayer avec le bouton de publication ci-dessous, sans recréer le devoir.
        </p>
      ) : null}

      <div className="mt-5 rounded-2xl border border-[color:var(--color-bordure)] p-4 print:hidden sm:p-6">
        <h2 className="titre-section">Diffusion et aperçu</h2>
        <p>Destinataires · {libelle}</p>
        <p>À rendre · {leDevoir.echeance ? instantLisible(leDevoir.echeance) : "Sans échéance"}</p>
        <p>Notions · {(notions.data ?? []).filter(n => selection.includes(n.id)).map(n => n.label).join(", ") || "Aucune notion sélectionnée"}</p>
        {banqueAssociee ? <p className="mt-3 rounded-xl bg-[color:var(--color-rose-clair)] p-4 text-sm leading-6">
          <strong className="block">Leçon et exercices disponibles pour les élèves</strong>
          {banqueAssociee.titre}. <Link href={`/app/prof/banque/chapitres/${banqueAssociee.id}`} className="font-bold text-[color:var(--color-accent)] underline">Voir le parcours associé</Link>
        </p> : null}
        {leDevoir.seance ? <p className="mt-3">
          <Link href={`/studio/${leDevoir.seance}/exercices?devoir=${leDevoir.id}`} className="bouton bouton-secondaire bouton-compact">
            Préparer des exercices à partir de la séance
          </Link>
        </p> : <p className="mt-3"><Link href="/studio" className="bouton bouton-secondaire bouton-compact">Choisir une séance et créer des exercices</Link></p>}
        <details id="apercu-devoir" open={retour === "publie" && leDevoir.etat !== "brouillon"} className="mb-4 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-4" data-testid="devoir-apercu-eleve">
          <summary className="cursor-pointer font-bold text-[color:var(--color-accent)]">Voir exactement la fiche côté élève</summary>
          <div className="mt-5 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-4 sm:p-6">
            <ApercuDevoirEleve
              classe={libelle}
              titre={leDevoir.titre}
              consigne={leDevoir.consigne}
              mode={leDevoir.mode}
              echeance={leDevoir.echeance ? `${instantLisible(leDevoir.echeance)} (heure de Paris)` : "Sans date limite"}
              etat="Pas encore remis"
              simulation
              publie={leDevoir.etat !== "brouillon" && leDevoir.etat !== "archive"}
            />
          </div>
        </details>
        <BasculeDevoir
          devoir={leDevoir.id}
          publie={leDevoir.etat !== "brouillon" && leDevoir.etat !== "archive"}
          archive={leDevoir.etat === "archive"}
        />
      </div>
      <NotionsDevoir key={selection.join(",")} devoir={identifiant} notions={notions.data ?? []} selection={selection} suggestions={suggestions} />

      <section id="modifier-devoir" className="mt-10 print:hidden">
        <h2 className="m-0 mb-4 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
          Le devoir
        </h2>
        <FormulaireDevoir
          cours={cours.map((unCours) => ({ id: unCours.id, libelle: unCours.libelle, matiere: unCours.matiere, classe: unCours.classe ?? unCours.groupe }))}
          seances={[]}
          coursInitial={leDevoir.cours}
          chapitresParCours={[...chapitresPrives, ...banquesParCours.map((b) => ({ cours: b.cours, titre: b.titre }))]}
          valeurs={{
            id: leDevoir.id,
            titre: leDevoir.titre,
            consigne: leDevoir.consigne,
            ...champsEcheanceDevoir(leDevoir.echeance),
            mode: leDevoir.mode,
            remplacement: leDevoir.remplacementAutorise,
            retard: leDevoir.politiqueRetard,
            banqueId: leDevoir.banqueId,
            chapitreNom: leDevoir.chapitreNom ?? banqueAssociee?.titre ?? "",
          }}
        />
      </section>

      {/* Une liste vide ressemble à « personne n'a rendu » et non à « la
          lecture a échoué ». L'écran doit pouvoir dire la panne, sinon le
          professeur conclut que sa classe n'a rien fait. */}
      {suivi.ok ? (
        <SuiviRemises
          devoir={leDevoir.id}
          organisation={personne.organizationId ?? ""}
          mode={leDevoir.mode}
          lignes={suivi.lignes}
        />
      ) : (
        <section className="mt-12">
          <h2 className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
            Remises
          </h2>
          <p
            role="alert"
            data-testid="suivi-erreur"
            className="m-0 mt-4 rounded-[var(--radius-carte)] border border-[color:var(--color-erreur)] bg-[color:var(--color-erreur-fond)] p-4 text-[length:var(--text-tableau)]"
          >
            {suivi.message}
          </p>
        </section>
      )}

      <CorrectionCommune
        devoir={leDevoir.id}
        organisation={personne.organizationId ?? ""}
        correction={commune}
        nombreEleves={suivi.ok ? suivi.lignes.length : 0}
      />
    </article>
  );
}
