import type { Metadata } from "next";
import Link from "next/link";
import { BookOpenText, ClipboardPen, Mail, UserRoundPlus } from "lucide-react";
import { redirect } from "next/navigation";
import { TitreEspace } from "@/components/app/Cadre";
import { FormulaireInvitationEleve } from "@/components/study/classe-formulaires";
import { peutPreparerInvitationEleve } from "@/lib/eligibilite-invitation";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { coursDuProfesseur } from "@/lib/studio";
import { clientUtilisateur } from "@/lib/supabase-serveur";
import { projetDuProfesseur } from "@/lib/projet-professeur-serveur";
import { matiereDeclaree } from "@/lib/matieres-professeur";
import { cleSelectionBanque } from "@/lib/banque-informations";
import { matieresDeclareesDuProfesseur } from "@/lib/matieres-professeur-serveur";
import {
  classesDuProfesseur,
  effectifsParClasse,
  elevesDeLaClasse,
} from "@/lib/espace-professeur";
import { FormulaireCreationClasse } from "./FormulaireCreation";
import { EnseignementsSouhaites } from "./EnseignementsSouhaites";
import { NiveauClasse } from "./NiveauClasse";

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
  searchParams: Promise<{ classe?: string; niveau?: string }>;
}) {
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");

  const jeton = await jetonAccesDe(personne);
  if (jeton === null) redirect("/connexion");

  const cours = await coursDuProfesseur(jeton);
  const [classes, effectifs, projetInitial, organisation, matieresDeclarees, rattachement] = await Promise.all([
    classesDuProfesseur(jeton, cours),
    effectifsParClasse(jeton),
    projetDuProfesseur(jeton),
    personne.organizationId ? clientUtilisateur(jeton).from("organizations")
      .select("autonome").eq("id", personne.organizationId).maybeSingle() : Promise.resolve({ data: null }),
    matieresDeclareesDuProfesseur(jeton),
    clientUtilisateur(jeton).from("teacher_school_choices").select("organization_id")
      .eq("profile_id", personne.profileId).maybeSingle(),
  ]);
  const ecoleEnAttente = organisation.data?.autonome === true && Boolean(rattachement.data);
  const creationAutonome = organisation.data?.autonome === true && !ecoleEnAttente;
  const matieresAutorisees = creationAutonome ? matieresDeclarees : [...new Set(cours.map((c) => c.matiere))];
  const projet = { ...projetInitial, enseignements: projetInitial.enseignements.filter(
    (souhait) => matiereDeclaree(souhait.matiere, matieresAutorisees)) };

  if (classes.length === 0) {
    return (
      <>
        <TitreEspace titre={ecoleEnAttente ? "Ton lycée examine ton inscription" : creationAutonome ? "On crée ta première classe ?" : "Tes classes et tes matières"} sousTitre={ecoleEnAttente ? "Tes classes existent déjà dans le lycée choisi. Un responsable doit valider ta demande avant d'ouvrir tes cours." : creationAutonome ? "Choisis parmi les classes indiquées à l'inscription, ou ajoutes-en une nouvelle." : "Les classes de ton établissement doivent être ouvertes par un responsable habilité."} />
        {ecoleEnAttente ? <section className="mt-5 max-w-2xl rounded-2xl border border-[#eed3df] bg-[#fff8fb] p-5"><h2 className="m-0 text-lg font-bold">Tes cours peuvent commencer en privé</h2><p className="mt-2 text-sm leading-6 text-[#6b5660]">Pendant la validation, importe des leçons dans ton studio personnel et consulte la banque. Aucun élève n&apos;y a accès. Tu choisiras la classe partagée après l&apos;accord du responsable.</p><div className="mt-3 flex flex-wrap gap-2"><Link href="/professeur/studio" className="bouton bouton-primaire">Préparer un brouillon</Link><Link href="/acces-en-attente" className="bouton bouton-secondaire">Suivre mes demandes</Link></div></section> : null}
        <Link href="/rejoindre" className="bouton bouton-secondaire mt-4">J&apos;ai un code donné par un collègue</Link>
        <div className="mt-7"><EnseignementsSouhaites projet={projet} classes={classes} creationAutonome={creationAutonome} matieresAutorisees={matieresAutorisees} /></div>
        {creationAutonome ? (
        <div className="mt-7 grid items-start gap-6 max-w-2xl">
          <FormulaireCreationClasse classesExistantes={classes} matieresAutorisees={matieresAutorisees} />

        </div>
        ) : null}
        <p className="mt-6 text-sm"><Link href="/professeur/demarrage">← Revoir le guide de démarrage</Link></p>
      </>
    );
  }

  const parametres = await searchParams;
  const choisie = classes.find((classe) => classe.id === parametres.classe) ?? classes[0]!;
  const [eleves, niveauLu, classeLue] = await Promise.all([
    elevesDeLaClasse(jeton, choisie.id),
    clientUtilisateur(jeton).from("class_level_settings").select("level").eq("class_id", choisie.id).maybeSingle(),
    clientUtilisateur(jeton).from("classes").select("professeur_principal").eq("id", choisie.id).maybeSingle(),
  ]);
  const responsableNiveau = classeLue.data?.professeur_principal === personne.profileId || personne.roles.includes("admin");
  const enseignementUnique = choisie.enseignements.length === 1 ? choisie.enseignements[0] : null;

  return (
    <>
      <div className="hidden lg:block"><TitreEspace titre="Mes classes" sousTitre={`${classes.length} classe${classes.length > 1 ? "s" : ""}`} /></div>

      <section data-testid="classe-actions-mobile" className="atelier-classe-mobile lg:hidden" aria-label="Ma classe et ses actions rapides">
        <p className="m-0 text-sm font-medium text-[color:var(--color-encre-faible)]">Mes classes</p>
        <h1 className="mb-2 mt-1 break-words text-3xl font-bold tracking-tight">{choisie.label}</h1>
        <div className="flex flex-wrap items-center gap-2">
          {choisie.matieres.map((matiere) => <span key={matiere} className="rounded-full bg-[color:var(--color-rose-clair)] px-3 py-1 text-sm font-semibold text-[color:var(--color-accent)]">{matiere}</span>)}
          <span className="text-sm text-[color:var(--color-encre-faible)]">{eleves.length} élève{eleves.length > 1 ? "s" : ""}</span>
        </div>

        {classes.length > 1 ? <nav aria-label="Changer de classe" className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {classes.map((classe) => <Link key={classe.id} href={`/professeur/classes?classe=${classe.id}`} aria-current={classe.id === choisie.id ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm font-semibold no-underline ${classe.id === choisie.id ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)] text-[color:var(--color-sur-accent)]" : "border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] text-[color:var(--color-encre)]"}`}>{classe.label}</Link>)}
        </nav> : null}

        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            { titre: "Créer un devoir", href: enseignementUnique ? `/professeur/devoirs/nouveau?cours=${enseignementUnique.id}` : "#enseignements-classe", Icone: ClipboardPen },
            { titre: "Nouvelle séance", href: enseignementUnique ? `/studio?cours=${enseignementUnique.id}#creer-une-seance` : "#enseignements-classe", Icone: BookOpenText },
            { titre: "Ajouter un élève", href: `/professeur/classes/importer?classe=${choisie.id}`, Icone: UserRoundPlus },
            { titre: "Inviter un collègue", href: `/app/classes/${choisie.id}/membres#code`, Icone: Mail },
          ].map(({ titre, href, Icone }) => <Link key={titre} href={href} className="flex min-h-28 min-w-0 flex-col items-start justify-between rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-4 text-[color:var(--color-encre)] no-underline shadow-sm transition-colors hover:border-[color:var(--color-accent)] hover:bg-[color:var(--color-rose-clair)]">
            <Icone size={23} className="text-[color:var(--color-accent)]" aria-hidden="true" />
            <span className="text-sm font-bold leading-snug">{titre}</span>
          </Link>)}
        </div>
        {choisie.enseignements.length > 1 ? <p className="mt-3 text-sm text-[color:var(--color-encre-faible)]">Pour un cours ou un devoir, choisis ta matière plus bas.</p> : null}
        <div className="mt-5 rounded-2xl bg-[color:var(--color-rose-clair)] p-4">
          <p className="m-0 text-base font-bold">Ta classe en un coup d’œil</p>
          <p className="mb-0 mt-2 text-sm">{eleves.length} élèves · {choisie.enseignements.length} matière{choisie.enseignements.length > 1 ? "s" : ""} enseignée{choisie.enseignements.length > 1 ? "s" : ""}</p>
          <Link href={`/app/classes/${choisie.id}/membres`} className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[color:var(--color-accent)] px-3 text-sm font-semibold text-[color:var(--color-sur-accent)] no-underline">Voir les élèves et les invitations</Link>
        </div>
      </section>

      <div className="flex flex-col">
      <section className="order-2 mt-8 border-t border-[color:var(--color-bordure)] pt-6 lg:order-1 lg:mt-0 lg:border-0 lg:pt-0" aria-label="Gestion des classes et des matières">
      <Link href="/rejoindre" className="bouton bouton-secondaire">J&apos;ai un code donné par un collègue</Link>
      <div className="mt-6"><EnseignementsSouhaites projet={projet} classes={classes} creationAutonome={creationAutonome} matieresAutorisees={matieresAutorisees} /></div>

      {creationAutonome ? (
        <details className="mt-3 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5">
          <summary className="cursor-pointer font-bold text-[color:var(--color-accent)]">Créer une autre classe</summary>
          <p className="mt-4 text-sm text-[color:var(--color-encre-faible)]">Pour qu&apos;un autre professeur ajoute sa matière à une classe existante, il doit la rejoindre avec un code puis être accepté.</p>
          <FormulaireCreationClasse classesExistantes={classes} matieresAutorisees={matieresAutorisees} />
        </details>
      ) : null}
      </section>

      <div className="order-1 mt-6 grid gap-8 lg:order-2 lg:mt-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <nav aria-label="Mes classes" className="atelier-classes-navigation panneau hidden lg:block">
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
          {parametres.niveau === "erreur" ? <p role="alert" className="mb-4 rounded-xl border border-[#e8bccf] bg-[#fff3f7] p-4 text-sm">La classe a bien été créée, mais l&apos;enregistrement de son niveau n&apos;a pas abouti. Réessaie ci-dessous : ne recrée pas la classe.</p> : null}
          <NiveauClasse classe={choisie.id} libelle={choisie.label} actuel={niveauLu.data?.level ?? null} responsable={responsableNiveau} />
          <div className="hidden flex-wrap items-baseline justify-between gap-3 border-b border-[color:var(--color-bordure)] pb-2 lg:flex">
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
                <Link className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4" href={`/professeur/classes/importer?classe=${choisie.id}`}>
                {eleves.length ? "Gérer l’effectif" : "Ajouter les élèves"}
              </Link>
            </div>
            <div className="flex min-w-0 flex-col gap-2 border-t border-[color:var(--color-bordure)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">02 · Le cours</span>
              <strong className="break-words text-sm">Préparer ta séance</strong>
              {choisie.enseignements[0] ? (
                <Link className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4" href={`/studio?cours=${choisie.enseignements[0].id}#creer-une-seance`}>Ouvrir le Studio</Link>              ) : <span className="text-xs text-[color:var(--color-encre-faible)]">Rejoins d&apos;abord ta matière.</span>}
            </div>
            <div className="flex min-w-0 flex-col gap-2 border-t border-[color:var(--color-bordure)] pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
              <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">03 · Le travail</span>
              <strong className="break-words text-sm">Donner et suivre un devoir</strong>
              {choisie.enseignements[0] ? (
                <Link className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4" href={`/professeur/devoirs?cours=${choisie.enseignements[0].id}#donner`}>Créer un devoir</Link>              ) : <span className="text-xs text-[color:var(--color-encre-faible)]">Choisis un enseignement.</span>}
            </div>
          </section>
          {eleves.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-[#e7cad6] bg-[#fff3f7] p-5">
              <p className="m-0 text-xs font-bold uppercase tracking-[0.12em] text-[#874b62]">Ta prochaine étape</p>
              <h3 className="mb-1 mt-2 text-lg font-bold text-[#44333d]">Ajoute les élèves de {choisie.label}.</h3>
              <p className="mt-0 text-sm leading-6 text-[#65545e]">Ajoute tes élèves ou importe leur liste : ils seront directement rattachés à cette classe. Le lien ou QR code personnel sert seulement à activer leur compte. Aucun code de classe à saisir.</p>
              <div className="flex flex-wrap gap-2">
                <Link className="bouton bouton-primaire" href={`/professeur/classes/importer?classe=${choisie.id}`}>Ajouter mes élèves</Link>
                <Link className="bouton bouton-secondaire" href="/studio">Préparer un cours</Link>
              </div>
            </div>
          ) : null}
          <div className="mt-4 hidden flex-wrap gap-3 lg:flex">
            {creationAutonome && eleves.some((eleve) => peutPreparerInvitationEleve(eleve.etatCompte)) ? <Link className="bouton bouton-primaire" href="#inviter-eleves">Inviter mes élèves</Link> : null}
            <Link className="bouton bouton-secondaire" href={`/professeur/classes/importer?classe=${choisie.id}`}>Ajouter des élèves</Link>
            <Link className="bouton bouton-secondaire" href={`/app/classes/${choisie.id}/membres#code`}>Inviter un autre professeur</Link>
          </div>

          <section id="enseignements-classe" aria-label="Enseignements de la classe" className="my-6 scroll-mt-24">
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
                    <Link className="bouton bouton-secondaire bouton-compact justify-center text-center" href={`/app/prof/banque?selection=${encodeURIComponent(cleSelectionBanque(matiere, choisie.label))}`}>Banque d&apos;informations</Link>
                    <Link className="bouton bouton-secondaire bouton-compact justify-center text-center" href={`/studio?cours=${id}#creer-une-seance`}>Préparer une séance</Link>
                    <Link className="bouton bouton-discret bouton-compact justify-center text-center" href={`/professeur/devoirs/nouveau?cours=${id}`}>Donner un devoir</Link>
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
      </div>
    </>
  );
}
