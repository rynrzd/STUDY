import Link from "next/link";
import { exigerExploitantPourLecture } from "@/lib/garde-exploitation";
import { FicheEtablissement } from "@/components/administration/FicheEtablissement";
import { FormulaireEtablissement } from "@/components/administration/FormulaireEtablissement";
import { listerEtablissements, listerMembres, proposerCode } from "@/lib/administration";

/**
 * Établissements.
 *
 * Un établissement naît à l'état « préparation » : il existe, son
 * administrateur peut être créé, mais personne ne s'y connecte tant qu'il n'est
 * pas passé à « actif ». C'est ce qui permet de préparer une rentrée sans
 * ouvrir l'accès trop tôt.
 */
export const dynamic = "force-dynamic";

function numeroPage(valeur: string | undefined) {
  return /^\d{1,5}$/u.test(valeur ?? "") ? Math.max(1, Number(valeur)) : 1;
}

export default async function PageEtablissements({ searchParams }: {
  searchParams: Promise<{ page?: string; etablissement?: string; comptes?: string; pageComptes?: string }>;
}) {
  await exigerExploitantPourLecture();
  const filtres = await searchParams;
  const page = numeroPage(filtres.page);
  const pageComptes = numeroPage(filtres.pageComptes);
  const liste = await listerEtablissements(page);
  if (liste === null) return <p role="alert">La liste des établissements est temporairement indisponible.</p>;
  const { etablissements } = liste;
  const selection = etablissements.find(({ etablissement }) => etablissement.id === filtres.comptes);
  const comptes = selection ? await listerMembres(selection.etablissement.id, pageComptes) : null;

  return (
    <>
      <h1 className="text-[length:var(--text-h1-app)] leading-[var(--text-h1-app--line-height)]">
        Établissements
      </h1>
      <p className="m-0 mt-2 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
        {etablissements.length === 0
          ? "Aucun établissement sur cette page."
          : `Page ${page} · ${etablissements.length} établissement${etablissements.length > 1 ? "s" : ""}.`}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div>
          {etablissements.length === 0 ? (
            <div className="carte p-8 text-center">
              <p className="m-0 font-semibold">Rien à afficher pour l&apos;instant.</p>
              <p className="m-0 mt-2 text-[length:var(--text-tableau)] text-[color:var(--color-encre-faible)]">
                Créez le premier établissement avec le formulaire ci-contre.
              </p>
            </div>
          ) : (
            <ul className="m-0 list-none space-y-4 p-0">
              {etablissements.map((entree) => (
                <li key={entree.etablissement.id}>
                  <FicheEtablissement
                    etablissement={entree.etablissement}
                    nombreComptes={entree.nombreComptes}
                    page={page}
                    pageComptes={pageComptes}
                    afficherEtat={selection === undefined && filtres.etablissement === entree.etablissement.id}
                    afficherComptes={selection === entree}
                    comptes={selection === entree ? comptes : null}
                  />
                </li>
              ))}
            </ul>
          )}
          {(page > 1 || liste.suite) && (
            <nav aria-label="Pages des établissements" className="mt-4 flex flex-wrap gap-3">
              {page > 1 && <Link prefetch={false} className="bouton bouton-secondaire" href={`?page=${page - 1}`}>Précédente</Link>}
              {liste.suite && <Link prefetch={false} className="bouton bouton-secondaire" href={`?page=${page + 1}`}>Suivante</Link>}
            </nav>
          )}
        </div>

        <FormulaireEtablissement codePropose={proposerCode("Lycée")} />
      </div>
    </>
  );
}
