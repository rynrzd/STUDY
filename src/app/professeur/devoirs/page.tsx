import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { TitreEspace, Vide } from "@/components/app/Cadre";
import { devoirsDuProfesseur, type Devoir } from "@/lib/devoirs";
import { instantLisible } from "@/lib/horodatage";
import { prioritesDevoirs } from "@/lib/priorites-devoirs";
import { jetonAccesDe, sessionCourante } from "@/lib/session-serveur";
import { coursDuProfesseur } from "@/lib/studio";

export const metadata: Metadata = { title: "Devoirs" };

/**
 * Devoirs donnés — cahier V5, §2.
 *
 * Écran de suivi : les devoirs et les remises sont regroupés ici. La création
 * s'effectue désormais sur un écran dédié en trois étapes, pour ne pas mêler
 * une longue saisie à la liste des devoirs existants.
 *
 * Les brouillons sont en haut. C'est ce qu'on a commencé et pas fini — donc ce
 * qu'on risque d'oublier.
 */
export const dynamic = "force-dynamic";

const ETATS: Record<string, string> = {
  brouillon: "Brouillon",
  publie: "Publié",
  publie_en_retard: "Échéance passée",
  ferme: "Fermé",
  archive: "Archivé",
};

export default async function PageDevoirsProfesseur({ searchParams }: { searchParams: Promise<{ cours?: string }> }) {
  const parametres = await searchParams;
  const personne = await sessionCourante();
  if (personne === null) redirect("/connexion");

  const jeton = await jetonAccesDe(personne);
  if (jeton === null) redirect("/connexion");

  const [cours, devoirs] = await Promise.all([
    coursDuProfesseur(jeton),
    devoirsDuProfesseur(jeton),
  ]);

  const libelles = new Map(cours.map((c) => [c.id, c.libelle] as const));

  const rang: Record<string, number> = {
    brouillon: 0,
    publie: 1,
    publie_en_retard: 2,
    ferme: 3,
    archive: 4,
  };

  const tries = [...devoirs].sort(
    (a, b) =>
      (rang[a.etat] ?? 9) - (rang[b.etat] ?? 9) ||
      (a.echeance ?? "").localeCompare(b.echeance ?? ""),
  );
  const priorites = prioritesDevoirs(tries);
  const groupes = cours.map((unCours) => ({
    id: unCours.id,
    libelle: unCours.libelle,
    devoirs: tries.filter((devoir) => devoir.cours === unCours.id),
  })).filter((groupe) => groupe.devoirs.length > 0);
  const inconnus = tries.filter((devoir) => !libelles.has(devoir.cours));
  if (inconnus.length > 0) groupes.push({ id: "autres", libelle: "Autres cours", devoirs: inconnus });

  return (
    <>
      <TitreEspace
        titre="Devoirs et copies"
        sousTitre={
          devoirs.length === 0
            ? undefined
            : `${devoirs.length} devoir${devoirs.length > 1 ? "s" : ""}`
        }
      />

      {cours.length === 0 ? (
        <div className="mt-8">
          <Vide
            titre="Aucune classe ne vous est affectée."
            texte="Un devoir se donne à une classe. Demandez à l'administration de votre établissement de vous rattacher à vos cours."
          />
        </div>
      ) : (
        <>
          <section className="mt-8 print:hidden" aria-labelledby="devoirs-priorites-titre">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="devoirs-priorites-titre" className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">À suivre maintenant</h2>
              <Link href="/professeur/devoirs/nouveau" className="bouton bouton-primaire">Préparer un devoir</Link>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3" data-testid="devoirs-priorites">
              <Priorite titre="Brouillons à terminer" nombre={priorites.brouillons.length} description="À relire avant de publier" devoirs={priorites.brouillons.slice(0, 2)} />
              <Priorite titre="Échéances sous 7 jours" nombre={priorites.aRendreBientot.length} description="Devoirs publiés à surveiller" devoirs={priorites.aRendreBientot.slice(0, 2)} />
              <Priorite titre="Devoirs en cours" nombre={priorites.actifs.length} description="Publié ou en période de retard" devoirs={priorites.actifs.slice(0, 2)} />
            </div>
          </section>

          <section className="mt-10">
            <h2 className="m-0 text-[length:var(--text-h2-app)] leading-[var(--text-h2-app--line-height)]">
              Mes devoirs, par classe
            </h2>

            {tries.length === 0 ? (
              <p className="m-0 mt-4 text-[color:var(--color-encre-faible)]">
                Vous n&apos;avez encore donné aucun devoir.
              </p>
            ) : (
              <ul className="m-0 mt-4 list-none space-y-6 p-0" data-testid="liste-devoirs">
                {groupes.map((groupe) => (
                  <li key={groupe.id}>
                    <h3 className="m-0 mb-2 flex flex-wrap items-center gap-2 text-base font-bold">
                      {groupe.libelle}
                      <span className="text-sm font-normal text-[color:var(--color-encre-faible)]">({groupe.devoirs.length})</span>
                    </h3>
                    <ul className="m-0 list-none space-y-2 p-0">
                      {groupe.devoirs.map((devoir) => (
                        <li key={devoir.id}><Lien devoir={devoir} cours={groupe.libelle} /></li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="donner" className="mt-10 scroll-mt-24 rounded-2xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface-douce)] p-5 print:hidden">
            <h2 className="m-0 text-lg font-bold">Un nouveau devoir à préparer ?</h2>
            <p className="mb-4 mt-2 text-sm text-[color:var(--color-encre-faible)]">Trois étapes pour choisir la classe, écrire les consignes et vérifier le rendu côté élève.</p>
            <Link href={`/professeur/devoirs/nouveau${parametres.cours ? `?cours=${encodeURIComponent(parametres.cours)}` : ""}`} className="bouton bouton-primaire">Créer un devoir</Link>
          </section>
        </>
      )}
    </>
  );
}

function Priorite({ titre, nombre, description, devoirs }: {
  titre: string;
  nombre: number;
  description: string;
  devoirs: readonly Devoir[];
}) {
  return (
    <article className="min-w-0 rounded-xl border border-[color:var(--color-bordure)] bg-[color:var(--color-surface)] p-4">
      <p className="m-0 text-sm font-semibold text-[color:var(--color-encre-faible)]">{titre}</p>
      <p className="m-0 mt-2 text-3xl font-bold tabular-nums text-[color:var(--color-accent)]">{nombre}</p>
      <p className="m-0 mt-1 text-xs text-[color:var(--color-encre-faible)]">{description}</p>
      {devoirs.length > 0 ? (
        <ul className="m-0 mt-3 list-none space-y-1 border-t border-[color:var(--color-bordure)] pt-3">
          {devoirs.map((devoir) => (
            <li key={devoir.id}>
              <Link href={`/professeur/devoirs/${devoir.id}`} className="block min-w-0 truncate py-1 text-sm underline" title={devoir.titre}>{devoir.titre}</Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}

function Lien({ devoir, cours }: { devoir: Devoir; cours: string }) {
  return (
    <Link
      href={`/professeur/devoirs/${devoir.id}`}
      data-testid="devoir-lien"
      data-devoir={devoir.id}
      data-etat={devoir.etat}
      className="flex min-h-[44px] flex-wrap items-center justify-between gap-3 rounded-[var(--radius-carte)] border border-[color:var(--color-bordure)] p-4 no-underline hover:border-[color:var(--color-bordure-forte)]"
    >
      <span className="min-w-0">
        <span className="block font-semibold">{devoir.titre}</span>
        <span className="block text-[length:var(--text-aide)] text-[color:var(--color-encre-faible)]">
          {cours}
          {devoir.echeance === null ? "" : ` — ${instantLisible(devoir.echeance)}`}
        </span>
      </span>

      <span
        className={`pastille ${
          devoir.etat === "brouillon" ? "pastille-brouillon" : "pastille-publie"
        }`}
      >
        {ETATS[devoir.etat] ?? devoir.etat}
      </span>
    </Link>
  );
}
