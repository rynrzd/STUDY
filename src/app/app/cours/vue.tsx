import Link from "next/link";
import { BookOpen, CalendarClock, ChevronRight, Search } from "lucide-react";
import { EtatVide, ICONE, dateLisible } from "@/components/study/ui";
import type { mesCours } from "@/lib/v6/cours";
import { RubriqueCoursEleve } from "@/components/study/Rubriques";

/** Vue de la page, rendue avec des données réelles (page.tsx) ou fictives (aperçu de développement). */
export function VueCours({ classes, filtre, visibles, listeAteliers }: {
  classes: readonly (readonly [string, string])[];
  filtre: string | null | undefined;
  visibles: NonNullable<Awaited<ReturnType<typeof mesCours>>>;
  listeAteliers: readonly { id: string; titre: string; kind: string; etat: string }[];
}) {
  return (
    <div className="eleve-page eleve-liste-cours">
      <RubriqueCoursEleve actif="/app/cours" />
      <header className="eleve-introduction">
        <div><p className="eleve-surtitre">TON ESPACE D’APPRENTISSAGE</p><h1>Mes cours</h1><p className="eleve-sous-titre">Tout est ici, au même endroit.</p></div>
        <Link href="/app/rattrapage" className="eleve-action-discrete"><CalendarClock {...ICONE} /> Rattraper une absence</Link>
      </header>

      <form action="/app/recherche" method="get" role="search" className="mb-5 flex max-w-[640px] items-center gap-2">
        <label htmlFor="recherche-cours" className="sr-only">
          Rechercher dans mes cours
        </label>
        <div className="flex h-12 flex-1 items-center gap-2 rounded-[var(--rayon-m)] border border-[color:var(--color-bordure-champ)] bg-[color:var(--color-surface)] px-3 focus-within:border-[color:var(--color-accent)]">
          <Search size={18} strokeWidth={1.75} aria-hidden="true" className="shrink-0 text-[color:var(--color-encre-faible)]" />
          <input id="recherche-cours" name="q" type="search" maxLength={500} placeholder="Un cours, un chapitre, une notion…" className="w-full border-0 bg-transparent text-[1rem] outline-none" />
        </div>
        <button type="submit" className="bouton bouton-primaire">
          Rechercher
        </button>
      </form>

      {classes.length > 1 ? (
        <nav aria-label="Filtrer par classe" className="mb-6 flex flex-wrap gap-2">
          {[["", "Toutes mes classes"] as const, ...classes].map(([id, libelle]) => {
            const actif = id === "" ? !filtre : filtre === id;
            return (
              <Link
                key={id || "toutes"}
                href={id ? `/app/cours?classe=${id}` : "/app/cours"}
                aria-current={actif ? "page" : undefined}
                className={`inline-flex min-h-[40px] items-center rounded-full border px-4 text-[0.9375rem] font-bold no-underline ${actif ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)] text-white" : "border-[color:var(--color-bordure-forte)] bg-[color:var(--color-surface)] text-[color:var(--color-encre)]"}`}
              >
                {libelle}
              </Link>
            );
          })}
        </nav>
      ) : null}

      {visibles.length === 0 ? (
        <EtatVide
          icone={BookOpen}
          titre="Aucun cours pour le moment"
          texte="Tes cours apparaîtront ici dès que ton établissement aura confirmé ton inscription dans une classe."
        />
      ) : (
        <ul className="eleve-grille-matieres">
          {visibles.map((c) => (
            <li key={c.id}>
              <Link
                href={`/app/cours/${c.id}`}
                className="eleve-verre eleve-carte-matiere"
              >
                <span aria-hidden="true" className="eleve-icone-matiere">{c.matiere.slice(0, 2).toUpperCase()}</span>
                <span><strong>{c.matiere}</strong><span className="eleve-meta">{[c.classe, c.enseignants].filter(Boolean).join(" · ") || "Cours"}</span></span>
                <span className="eleve-matiere-chapitre">{c.chapitreCourant ?? "Ton prochain chapitre sera bientôt disponible"}</span>
                <span className="eleve-meta">{c.seances === 0 ? "Aucune séance publiée" : `${c.seances} séance${c.seances > 1 ? "s" : ""} publiée${c.seances > 1 ? "s" : ""}`}{c.dernierePublication ? ` · dernière le ${dateLisible(c.dernierePublication, { day: "numeric", month: "short" })}` : ""}</span>
                <span className="eleve-carte-bas">Ouvrir le cours <ChevronRight size={18} aria-hidden="true" /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {listeAteliers.length > 0 ? (
        <section className="panneau mt-8" aria-labelledby="ateliers">
          <h2 id="ateliers" className="titre-section mb-3">
            Ateliers
          </h2>
          <ul className="m-0 list-none p-0">
            {listeAteliers.map((a) => (
              <li key={a.id} className="ligne">
                <Link href={`/app/ateliers/${a.id}`} className="min-w-0 flex-1">
                  {a.titre}
                </Link>
                <span className="meta">{a.kind === "actualite" ? "Actualité" : "Vérifier une réponse d'IA"}{a.etat === "clos" ? " · clos" : ""}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
