import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { RemiseCopie } from "@/components/eleve/RemiseCopie";
import { ApercuDevoirEleve } from "@/components/devoirs/ApercuDevoirEleve";
import { correctionCommune, devoir as lireDevoir, maRemise } from "@/lib/devoirs";
import { coursDeLEleve } from "@/lib/espace-eleve";
import { chapitresDuCoursPourDevoir } from "@/lib/banque-devoir";
import { parcoursPourRessource } from "@/lib/banque-parcours";
import { instantLisible, jourLisible } from "@/lib/horodatage";
import { pagePrivee } from "@/lib/metadonnees";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";

export const metadata: Metadata = pagePrivee({
  titre: "Devoir",
  description: "Le détail d'un devoir et la remise de la copie.",
});

/**
 * Le détail d'un devoir, côté élève — cahier V5, §3.1.
 *
 * Tout ce dont l'élève a besoin pour décider quoi faire est sur cet écran :
 * la consigne, l'échéance en heure de Paris, l'état de sa remise, et l'endroit
 * où déposer. Rien n'est caché derrière un second clic.
 *
 * L'écran ne montre une zone de dépôt que si le devoir en attend une. Un
 * travail papier ou un travail sans rien à rendre affiche ce qu'il est, et
 * pas un champ de fichier qui ne servirait à rien.
 */
export const dynamic = "force-dynamic";

const ETIQUETTES: Record<string, string> = {
  non_commence: "Pas encore remis",
  brouillon: "Pas encore remis",
  remis: "Remis",
  remis_en_retard: "Remis en retard",
  retour_disponible: "Corrigé",
  a_reprendre: "À reprendre",
};

export default async function PageDevoirEleve({
  params,
}: {
  params: Promise<{ devoir: string }>;
}) {
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");
  if (personne.activationRequise) redirect("/activation");

  const jeton = await jetonAccesDe(personne);
  if (jeton === null) redirect("/connexion");

  const { devoir: identifiant } = await params;
  const leDevoir = await lireDevoir(jeton, identifiant);

  // « Pas le droit » et « n'existe pas » donnent la même réponse : distinguer
  // les deux apprendrait quels devoirs existent ailleurs.
  if (leDevoir === null || leDevoir.etat === "brouillon" || leDevoir.etat === "archive") {
    notFound();
  }

  const [cours, remise, commune] = await Promise.all([
    coursDeLEleve(jeton),
    maRemise(jeton, identifiant),
    // Rend `null` avant publication : la politique RLS ne descend une
    // correction commune que publiée. L'élève n'apprend donc même pas qu'une
    // correction est en cours d'écriture.
    correctionCommune(jeton, identifiant),
  ]);
  const libelle = cours.find((unCours) => unCours.id === leDevoir.cours)?.libelle ?? "Cours";
  const coursDuDevoir = cours.find((unCours) => unCours.id === leDevoir.cours) ?? null;
  const chapitreBanque = coursDuDevoir && leDevoir.banqueId
    ? chapitresDuCoursPourDevoir(coursDuDevoir).find((chapitre) => chapitre.id === leDevoir.banqueId)
    : null;
  const exercicesBanque = chapitreBanque ? parcoursPourRessource(chapitreBanque.id)?.exercices.length ?? 0 : 0;

  const attendUnFichier = leDevoir.mode === "numerique" || leDevoir.mode === "mixte";
  // L echeance est passee ? On ne le recalcule pas ici : l etat vient du
  // serveur, et refaire le calcul avec l horloge de la machine de rendu
  // donnerait une seconde verite.
  const echu = leDevoir.etat === "publie_en_retard" || leDevoir.etat === "ferme";
  const dejaRemis = (remise?.versions.length ?? 0) > 0;

  return (
    <article className="max-w-[var(--spacing-lecture)]">
      <nav aria-label="Fil d'ariane" className="mb-6 print:hidden">
        <Link href="/app/devoirs" className="lien-fleche text-[length:var(--text-tableau)]">
          <span aria-hidden="true">←</span> À faire
        </Link>
      </nav>

      <ApercuDevoirEleve
        classe={libelle}
        titre={leDevoir.titre}
        consigne={leDevoir.consigne}
        echeance={leDevoir.echeance === null ? "Sans date limite" : `${instantLisible(leDevoir.echeance)} (heure de Paris)`}
        mode={leDevoir.mode}
        etat={ETIQUETTES[remise?.etat ?? "non_commence"] ?? "Pas encore remis"}
        codeEtat={remise?.etat ?? "non_commence"}
        echeancePassee={echu && leDevoir.etat === "publie_en_retard"}
      />

      {chapitreBanque ? <section className="mt-7 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-5 print:hidden sm:p-6" aria-labelledby="parcours-devoir-banque">
        <p className="m-0 text-xs font-bold uppercase tracking-wider text-[color:var(--color-accent)]">Pour réussir ce devoir</p>
        <h2 id="parcours-devoir-banque" className="mb-2 mt-2 text-xl font-bold">Un parcours pour comprendre et t&apos;entraîner</h2>
        <p className="m-0 mb-4 text-sm leading-6 text-[color:var(--color-encre-faible)]">Ton professeur a associé ce chapitre à ton devoir. Tu peux lire ses explications, puis faire {exercicesBanque} exercices avec des indices et des corrections détaillées. Les réponses d&apos;entraînement restent privées et ne remplacent pas une éventuelle copie à rendre.</p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/app/banque/chapitres/${chapitreBanque.id}`} className="bouton bouton-secondaire">Lire la leçon</Link>
          <Link href={`/app/banque/chapitres/${chapitreBanque.id}?onglet=exercices`} className="bouton bouton-primaire">Faire les {exercicesBanque} exercices</Link>
        </div>
      </section> : null}

      {/* ----------------------------------------------------- Ma remise -- */}

      <section className="mt-10 print:hidden">
        <h2 className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
          Ma remise
        </h2>

        {dejaRemis ? (
          <>
            <ul data-testid="mes-versions" className="m-0 mt-4 list-none space-y-2 p-0">
              {remise!.versions.map((version) => (
                <li
                  key={version.id}
                  data-testid="ma-version"
                  data-numero={version.numero}
                  data-courante={version.estLaDerniere ? "oui" : "non"}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-3"
                >
                  <span className="min-w-0 text-[length:var(--text-tableau)]">
                    Version {version.numero} — {instantLisible(version.remisLe)}
                    {version.enRetard ? (
                      <span className="ml-2 text-[color:var(--color-erreur)]">en retard</span>
                    ) : null}
                    <span className="mt-0.5 block font-mono text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
                      {version.reference}
                      {version.nomFichier !== null ? ` · ${version.nomFichier}` : ""}
                    </span>
                  </span>

                  {/* Seule la version courante se télécharge. Deux copies
                      téléchargeables, ce serait deux réponses à « qu'est-ce
                      que j'ai rendu ? » — et la ligne reste, elle, parce
                      qu'une copie remise ne s'efface pas. */}
                  {version.estLaDerniere && version.fichier !== null ? (
                    <a
                      href={`/documents/${version.fichier}`}
                      data-testid="telecharger-ma-copie"
                      className="bouton bouton-secondaire bouton-compact print:hidden"
                    >
                      Télécharger
                    </a>
                  ) : (
                    <span
                      data-testid="version-remplacee"
                      className="text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]"
                    >
                      Remplacée
                    </span>
                  )}
                </li>
              ))}
            </ul>

            <p className="m-0 mt-4 print:hidden">
              <Link
                href={`/app/devoirs/${identifiant}/preuve`}
                data-testid="voir-preuve"
                className="bouton bouton-secondaire bouton-compact"
              >
                Ma preuve de remise
              </Link>
            </p>
          </>
        ) : null}

        <div className="mt-5">
          {attendUnFichier ? (
            leDevoir.etat === "ferme" ? (
              <p className="m-0 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-4 text-[length:var(--text-tableau)]">
                La remise est fermée : l&apos;échéance est passée et ce devoir
                n&apos;accepte pas les retards.
              </p>
            ) : (
              <RemiseCopie
                devoir={leDevoir.id}
                titreDevoir={leDevoir.titre}
                remplacement={leDevoir.remplacementAutorise}
                dejaRemis={dejaRemis}
                enRetardSiRemisMaintenant={echu}
              />
            )
          ) : (
            <p
              data-testid="remise-sans-fichier"
              className="m-0 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-4 text-[length:var(--text-tableau)]"
            >
              {leDevoir.mode === "papier"
                ? "Ce devoir est à rendre sur papier. Votre professeur notera ici qu'il l'a reçu."
                : "Ce devoir n'attend rien à rendre."}
            </p>
          )}
        </div>
      </section>

      {/* ------------------------------------- Correction de la classe -- */}

      {commune !== null && commune.publieeLe !== null ? (
        <section className="mt-10" data-testid="correction-commune">
          <h2 className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
            Correction de la classe
          </h2>
          <p className="m-0 mt-1 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
            Publiée le {jourLisible(commune.publieeLe)} — la même pour tous ceux
            qui ont eu ce devoir.
          </p>

          {commune.texte !== "" ? (
            <p className="m-0 mt-3 whitespace-pre-line" data-testid="correction-commune-texte">
              {commune.texte}
            </p>
          ) : null}

          {commune.fichier !== null ? (
            <p className="m-0 mt-4 print:hidden">
              <a
                href={`/documents/${commune.fichier}`}
                data-testid="telecharger-correction-commune"
                className="bouton bouton-secondaire"
              >
                Télécharger le corrigé
              </a>
            </p>
          ) : null}
        </section>
      ) : null}

      {/* ------------------------------------------- Correction de ma copie */}
      {/* Elle vient après la correction commune : on lit d'abord ce qu'il   */}
      {/* fallait faire, ensuite ce qu'on a fait. L'ordre inverse oblige à   */}
      {/* deviner l'attendu depuis un commentaire.                           */}

      {remise?.retour !== null && remise?.retour !== undefined && remise.retour.publieLe !== null ? (
        <section className="mt-10" data-testid="correction-recue">
          <h2 className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
            {commune !== null && commune.publieeLe !== null ? "Votre copie" : "Correction"}
          </h2>
          <p className="m-0 mt-1 text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
            Publiée le {jourLisible(remise.retour.publieLe)}
          </p>

          {remise.retour.commentaire !== null && remise.retour.commentaire !== "" ? (
            <p className="m-0 mt-3 whitespace-pre-line" data-testid="correction-commentaire">
              {remise.retour.commentaire}
            </p>
          ) : null}

          {remise.retour.fichier !== null ? (
            <p className="m-0 mt-4">
              <a
                href={`/documents/${remise.retour.fichier}`}
                data-testid="telecharger-correction"
                className="bouton bouton-secondaire"
              >
                Télécharger {remise.retour.nomFichier ?? "la correction"}
              </a>
            </p>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}
