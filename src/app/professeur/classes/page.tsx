import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TitreEspace } from "@/components/app/Cadre";
import { FormulaireInvitationEleve } from "@/components/study/classe-formulaires";
import { peutPreparerInvitationEleve } from "@/lib/eligibilite-invitation";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { coursDuProfesseur } from "@/lib/studio";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { projetDuProfesseur } from "@/lib/projet-professeur-serveur";
import {
  classesDuProfesseur,
  effectifsParClasse,
  elevesDeLaClasse,
} from "@/lib/espace-professeur";
import { FormulaireCreationClasse } from "./FormulaireCreation";
import { EnseignementsSouhaites } from "./EnseignementsSouhaites";

export const metadata: Metadata = { title: "Mes classes" };

/**
 * Mes classes — cahier V2, §8.2.
 *
 * La classe sélectionnée passe par l'adresse plutôt que par un état de
 * composant : le professeur peut ainsi garder l'onglet « Seconde 4 » ouvert
 * pendant son cours, et la page fonctionne sans JavaScript.
 *
 * L'identifiant de classe vient donc du navigateur. Ce n'est pas un risque :
 * `elevesDeLaClasse` lit avec le jeton du professeur, et une classe où il
 * n'enseigne pas renvoie une liste vide — pas les élèves de quelqu'un d'autre.
 */
export const dynamic = "force-dynamic";

export default async function PageClasses({
  searchParams,
}: {
  searchParams: Promise<{ classe?: string }>;
}) {
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");

  const jeton = await jetonAccesDe(personne);
  if (jeton === null) redirect("/connexion");

  const cours = await coursDuProfesseur(jeton);
  const [classes, effectifs, projet, organisation] = await Promise.all([
    classesDuProfesseur(jeton, cours),
    effectifsParClasse(jeton),
    projetDuProfesseur(jeton),
    personne.organizationId ? clientUtilisateur(jeton).from("organizations")
      .select("autonome").eq("id", personne.organizationId).maybeSingle() : Promise.resolve({ data: null }),
  ]);
  const creationAutonome = organisation.data?.autonome === true;

  if (classes.length === 0) {
    return (
      <>
        <TitreEspace titre={creationAutonome ? "On crée ta première classe ?" : "Tes classes et tes matières"} sousTitre={creationAutonome ? "Choisis parmi les classes indiquées à l'inscription, ou ajoutes-en une nouvelle." : "Les classes de ton établissement doivent être ouvertes par un responsable habilité."} />
        <Link href="/rejoindre" className="bouton bouton-secondaire mt-4">Rejoindre la classe d’un collègue</Link>
        <div className="mt-7"><EnseignementsSouhaites projet={projet} classes={classes} creationAutonome={creationAutonome} /></div>
        {creationAutonome ? (
        <div className="mt-7 grid items-start gap-6 max-w-2xl">
          <FormulaireCreationClasse classesExistantes={classes} />

        </div>
        ) : null}
        <p className="mt-6 text-sm"><Link href="/professeur/demarrage">← Revoir le guide de démarrage</Link></p>
      </>
    );
  }

  const parametres = await searchParams;
  const choisie = classes.find((classe) => classe.id === parametres.classe) ?? classes[0]!;
  const eleves = await elevesDeLaClasse(jeton, choisie.id);

  return (
    <>
      <TitreEspace
        titre="Mes classes"
        sousTitre={`${classes.length} classe${classes.length > 1 ? "s" : ""}`}
      />

      <Link href="/rejoindre" className="bouton bouton-secondaire mt-4">Rejoindre la classe d’un collègue</Link>
      <div className="mt-6"><EnseignementsSouhaites projet={projet} classes={classes} creationAutonome={creationAutonome} /></div>

      {creationAutonome ? (
        <details className="mt-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
          <summary className="cursor-pointer font-bold text-[color:var(--color-accent)]">Créer une autre classe</summary>
          <p className="mt-4 text-sm text-[color:var(--color-encre-faible)]">Pour qu&apos;un autre professeur ajoute sa matière à une classe existante, il doit la rejoindre avec un code puis être accepté.</p>
          <FormulaireCreationClasse classesExistantes={classes} />
        </details>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Mes classes" className="atelier-classes-navigation panneau">
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0 lg:flex-col lg:gap-1">
            {classes.map((classe) => {
              const active = classe.id === choisie.id;
              return (
                <li key={classe.id} className="lg:w-full">
                  <Link
                    href={`/professeur/classes?classe=${classe.id}`}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[var(--spacing-cible)] items-center justify-between gap-3 rounded-[var(--radius-champ)] px-3.5 no-underline lg:w-full ${
                      active
                        ? "bg-[color:var(--color-rose-clair)] font-semibold text-[color:var(--color-accent)]"
                        : "text-[color:var(--color-encre-faible)] hover:bg-[color:var(--color-survol)]"
                    }`}
                  >
                    <span className="truncate">{classe.label}</span>
                    <span className="text-[length:var(--text-aide)]">
                      {effectifs.get(classe.id) ?? 0}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <section>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[color:var(--color-bordure)] pb-2">
            <h2 className="text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
              {choisie.label}
            </h2>
            <p className="m-0 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
              {choisie.matieres.join(" · ")}
            </p>
          </div>
          <section aria-label="Parcours de ta classe" className="mt-5 grid gap-3 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-4 sm:grid-cols-3 sm:p-5" data-testid="classe-parcours">
            <div className="flex min-w-0 flex-col gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">01 · Les élèves</span>
              <strong className="break-words text-sm">{eleves.length ? `${eleves.length} élève${eleves.length > 1 ? "s" : ""} inscrit${eleves.length > 1 ? "s" : ""}` : "Classe à compléter"}</strong>
                <Link className="text-sm font-semibold underline underline-offset-4" href={`/professeur/classes/importer?classe=${choisie.id}`}>
                {eleves.length ? "Gérer l’effectif" : "Ajouter les élèves"}
              </Link>
            </div>
            <div className="flex min-w-0 flex-col gap-2 border-t border-[color:var(--color-bordure)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">02 · Le cours</span>
              <strong className="break-words text-sm">Préparer ta séance</strong>
              {choisie.enseignements[0] ? (
                <Link className="text-sm font-semibold underline underline-offset-4" href={`/studio?cours=${choisie.enseignements[0].id}#creer-une-seance`}>Ouvrir le Studio</Link>
              ) : <span className="text-xs text-[color:var(--color-encre-faible)]">Rejoins d&apos;abord ta matière.</span>}
            </div>
            <div className="flex min-w-0 flex-col gap-2 border-t border-[color:var(--color-bordure)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">03 · Le travail</span>
              <strong className="break-words text-sm">Donner et suivre un devoir</strong>
              {choisie.enseignements[0] ? (
                <Link className="text-sm font-semibold underline underline-offset-4" href={`/professeur/devoirs?cours=${choisie.enseignements[0].id}#donner`}>Créer un devoir</Link>
              ) : <span className="text-xs text-[color:var(--color-encre-faible)]">Choisis un enseignement.</span>}
            </div>
          </section>
          {eleves.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#e7cad6] bg-[#fff3f7] p-5">
              <p className="m-0 text-xs font-bold uppercase tracking-[0.12em] text-[#874b62]">Ta prochaine étape</p>
              <h3 className="mb-1 mt-2 text-lg font-bold text-[#44333d]">Ajoute les élèves de {choisie.label}.</h3>
              <p className="mt-0 text-sm leading-6 text-[#65545e]">Ajoute un élève par son nom ou importe une liste, puis crée son invitation directement. Chacun recevra son propre lien ou QR code.</p>
              <div className="flex flex-wrap gap-2">
                <Link className="bouton bouton-primaire" href={`/professeur/classes/importer?classe=${choisie.id}`}>Ajouter mes élèves</Link>
                <Link className="bouton bouton-secondaire" href="/studio">Préparer un cours</Link>
              </div>
            </div>
          ) : null}
          <div className="mt-4 flex flex-wrap gap-3">
            {creationAutonome && eleves.some((eleve) => peutPreparerInvitationEleve(eleve.etatCompte)) ? <Link className="bouton bouton-primaire" href="#inviter-eleves">Inviter mes élèves</Link> : null}
            <Link className="bouton bouton-secondaire" href={`/professeur/classes/importer?classe=${choisie.id}`}>Ajouter des élèves</Link>
            <Link className="bouton bouton-secondaire" href={`/app/classes/${choisie.id}/membres`}>Gérer les invitations</Link>
          </div>

          <section aria-label="Enseignements de la classe" className="my-6">
            <h3 className="mb-2 text-lg font-bold">Préparer pour {choisie.label}</h3>
            <p className="mb-3 mt-0 text-sm leading-6 text-[color:var(--color-encre-faible)]">Tu ne peux préparer des contenus que dans les matières qui te sont attribuées. Les cours d&apos;un collègue restent dans son espace.</p>
            <ul className="m-0 grid list-none gap-3 p-0">
              {choisie.enseignements.map(({ id, matiere }) => (
                <li key={id} className="atelier-ligne-matiere grid min-w-0 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <span className="min-w-0">
                    <strong className="block break-words">{matiere}</strong>
                    <span className="meta block">Votre matière dans {choisie.label}</span>
                  </span>
                  <div className="grid min-w-0 gap-2 min-[430px]:grid-cols-2 sm:flex sm:flex-wrap">
                    <Link className="bouton bouton-secondaire bouton-compact justify-center text-center" href={`/studio?cours=${id}#creer-une-seance`}>Préparer une séance</Link>
                    <Link className="bouton bouton-discret bouton-compact justify-center text-center" href={`/professeur/devoirs?cours=${id}#donner`}>Donner un devoir</Link>
                  </div>
                </li>
              ))}
            </ul>
          </section>
          {eleves.length === 0 ? (
            <p className="m-0 mt-5 max-w-[var(--spacing-lecture)] text-[color:var(--color-encre-faible)]">
              Aucun élève n&apos;est inscrit. Ajoute un élève par son nom ou importe une liste.
            </p>
          ) : (
            <>
              <p id="inviter-eleves" className="m-0 mt-5 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
                {eleves.length} élève{eleves.length > 1 ? "s" : ""}
                {creationAutonome && eleves.some((eleve) => peutPreparerInvitationEleve(eleve.etatCompte)) ? " · Choisis « Préparer son invitation » à côté d'un compte à activer pour préparer un lien personnel." : ""}
              </p>
              <ul className="m-0 mt-3 grid list-none gap-3 p-0 sm:grid-cols-2">
                {eleves.map((eleve) => (
                  <li
                    key={eleve.id}
                    className="min-w-0 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-3"
                  >
                    <p className="m-0 truncate">
                      <span className="font-medium">{eleve.nom.toUpperCase()}</span>{" "}
                      {eleve.prenom}
                    </p>
                    {creationAutonome && peutPreparerInvitationEleve(eleve.etatCompte) ? (
                      <div className="mt-2 min-w-0">
                        <FormulaireInvitationEleve classe={choisie.id} profil={eleve.id} nom={`${eleve.prenom} ${eleve.nom}`} />
                      </div>
                    ) : creationAutonome && eleve.etatCompte === "actif" ? (
                      <p className="meta mt-2">Compte déjà activé : aucune invitation nécessaire.</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          )}

          <p className="m-0 mt-8 max-w-[var(--spacing-lecture)] text-[length:var(--text-aide)] leading-[var(--text-aide--line-height)] text-[color:var(--color-encre-tres-faible)]">
            Réimporter la même liste rapproche les élèves existants et ne crée pas de doublon.
          </p>
        </section>
      </div>
    </>
  );
}
