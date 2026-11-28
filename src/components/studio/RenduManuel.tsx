import type { BlocCours, DocumentCours, ReglagesPresentation } from "@/lib/document-cours";
import { sommaire } from "@/lib/document-cours";
import { urlImageStudio } from "@/lib/images-studio-reference";

/**
 * Maquette « manuel scolaire » : on compose les blocs d'origine, sans réécrire
 * leur contenu et sans fabriquer des illustrations. La largeur des colonnes
 * s'adapte à la feuille A4 comme au téléphone.
 */
type Groupe =
  | { type: "texte"; blocs: Extract<BlocCours, { type: "paragraphe" | "brut" }>[] }
  | { type: "autre"; bloc: BlocCours };

function groupesDuDocument(blocs: readonly BlocCours[]): Groupe[] {
  const groupes: Groupe[] = [];
  for (const bloc of blocs) {
    if (bloc.type === "paragraphe" || bloc.type === "brut") {
      const dernier = groupes.at(-1);
      if (dernier?.type === "texte" && dernier.blocs.at(-1)?.origine?.page === bloc.origine?.page) {
        dernier.blocs.push(bloc);
      } else {
        groupes.push({ type: "texte", blocs: [bloc] });
      }
    } else {
      groupes.push({ type: "autre", bloc });
    }
  }
  return groupes;
}

export function RenduManuel({
  document,
  reglages,
  revisionId,
}: {
  document: DocumentCours;
  reglages: ReglagesPresentation;
  revisionId?: string;
}) {
  const blocs = document.blocs[0]?.type === "titre" && document.blocs[0].texte.trim() === document.titre.trim()
    ? document.blocs.slice(1) : document.blocs;
  const entrees = reglages.sommaire ? sommaire(document) : [];
  return (
    <article
      data-testid="studio-manuel-scolaire"
      data-modele="manuel"
      lang="fr"
      className="min-w-0 w-full overflow-hidden bg-[#fffefb] text-[#292b2e]"
      style={{ fontSize: `${reglages.taille}rem`, lineHeight: reglages.interligne, fontFamily: 'Georgia, "Times New Roman", serif' }}
    >
      <header className="relative overflow-hidden bg-[#73445e] px-5 pb-7 pt-6 text-white sm:px-8 sm:pt-8">
        <div className="absolute bottom-0 left-0 h-[5px] w-full bg-[#86a89b]" aria-hidden="true" />
        <p className="m-0 mb-3 font-sans text-[0.69em] font-bold uppercase tracking-[0.16em] text-[#f4dce6]">
          Study Studio · Document mis en page
        </p>
        <h1 className="m-0 break-words font-sans text-[1.65em] font-extrabold leading-tight tracking-[-0.035em] sm:text-[2em]">{document.titre}</h1>
      </header>

      <div className="space-y-5 px-4 py-6 sm:px-7 sm:py-8">
        {entrees.length > 0 ? (
          <nav aria-label="Sommaire" className="border-l-4 border-[#8aa89a] bg-[#eef4ef] px-4 py-3">
            <p className="m-0 font-sans text-[0.78em] font-bold uppercase tracking-widest text-[#376b55]">Dans ce document</p>
            <ol className="m-0 mt-2 list-none space-y-1 p-0 font-sans text-[0.86em]">
              {entrees.map((entree) => <li key={entree.index} style={{ paddingLeft: `${(entree.niveau - 1) * 1.1}em` }}>{entree.texte}</li>)}
            </ol>
          </nav>
        ) : null}

        {groupesDuDocument(blocs).map((groupe, index) => {
          if (groupe.type === "texte") {
            return (
              <div
                key={index}
                data-composition="colonnes"
                className="[column-width:14rem] [column-gap:1.25rem] text-[0.91em] [hyphens:auto] [text-align:justify]"
              >
                {groupe.blocs.map((bloc, i) => (
                  <p key={i} className={`m-0 mb-2.5 break-words ${bloc.type === "brut" ? "whitespace-pre-wrap text-[#6d6870]" : ""}`}>{bloc.texte}</p>
                ))}
              </div>
            );
          }
          const bloc = groupe.bloc;
          if (bloc.type === "titre") {
            return (
              <div key={index} className={`flex min-w-0 items-start gap-3 border-b border-[#b7ccbf] pb-2 ${bloc.niveau === 1 ? "pt-2" : ""}`}>
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-[#dbe9de] font-sans text-sm font-extrabold text-[#33634e]" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                {bloc.niveau === 1 ? <h2 className="m-0 min-w-0 break-words font-sans text-[1.2em] font-extrabold leading-snug text-[#3c624f]">{bloc.texte}</h2> :
                  <h3 className="m-0 min-w-0 break-words font-sans text-[1.06em] font-bold leading-snug text-[#3c624f]">{bloc.texte}</h3>}
              </div>
            );
          }
          if (bloc.type === "encadre") {
            return (
              <section key={index} className="min-w-0 border-l-4 border-[#c18b4c] bg-[#fbf1df] px-4 py-3">
                <h3 className="m-0 font-sans text-[0.86em] font-extrabold uppercase tracking-[0.05em] text-[#84572f]">{bloc.intitule}</h3>
                {bloc.texte ? <p className="m-0 mt-1 break-words text-[0.92em]">{bloc.texte}</p> : null}
              </section>
            );
          }
          if (bloc.type === "liste") {
            const Liste = bloc.ordonnee ? "ol" : "ul";
            return (
              <section key={index} className="min-w-0 border-t-4 border-[#73445e] bg-[#f8ecf1] px-4 py-4 sm:px-5">
                <Liste className={`m-0 space-y-2 pl-5 text-[0.91em] marker:font-bold marker:text-[#73445e] ${bloc.ordonnee ? "list-decimal" : "list-disc"}`}>
                  {bloc.elements.map((element, i) => <li key={i} className="break-words pl-1">{element}</li>)}
                </Liste>
              </section>
            );
          }
          if (bloc.type === "tableau") {
            return (
              <div key={index} className="min-w-0 max-w-full overflow-x-auto border border-[#b5c9be]">
                <table className="w-full min-w-[260px] border-collapse text-left font-sans text-[0.8em]">
                  <thead><tr className="bg-[#dcebe0] text-[#305b47]">
                    {bloc.entetes.map((valeur, i) => <th key={i} className="border border-[#b5c9be] p-2.5">{valeur}</th>)}
                  </tr></thead>
                  <tbody>{bloc.lignes.map((ligne, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-[#f3f8f4]" : "bg-white"}>
                      {ligne.map((valeur, j) => <td key={j} className="border border-[#b5c9be] p-2.5 align-top">{valeur}</td>)}
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            );
          }
          if (bloc.type === "image") {
            const source = urlImageStudio(revisionId, bloc.fileId);
            return (
              <figure key={index} className="m-0 min-w-0 border border-[#c4d5ca] bg-[#edf5f1] p-2 sm:p-3">
                {bloc.source === "page-originale" ? (
                  <p className="m-0 mb-2 font-sans text-[0.75em] font-bold uppercase tracking-wide text-[#527060]">Page originale · Référence pour vérifier l’OCR</p>
                ) : null}
                {source ? (
                  // Image privée issue du PDF, non reconstruite et non envoyée à un tiers.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={source} alt={bloc.alt} loading="lazy" className={`mx-auto block max-w-full object-contain ${bloc.source === "page-originale" ? "max-h-[780px]" : "max-h-[520px]"}`} />
                ) : (
                  <div className="flex min-h-28 items-center justify-center border border-dashed border-[#9fb5a8] p-4 text-center font-sans text-sm text-[#526b5c]">
                    {bloc.legende ?? bloc.alt ?? "Illustration à vérifier dans l’original"}
                  </div>
                )}
                {source && bloc.legende ? <figcaption className="mt-2 text-center font-sans text-[0.75em] text-[#557061]">{bloc.legende}</figcaption> : null}
              </figure>
            );
          }
          return null;
        })}
      </div>
      <footer className="mx-4 border-t border-[#bdd1c4] pb-4 pt-2 font-sans text-[0.7em] text-[#5e7065] sm:mx-7">
        Document remaquetté · Vérifier les figures et formules avec l’original
      </footer>
    </article>
  );
}
