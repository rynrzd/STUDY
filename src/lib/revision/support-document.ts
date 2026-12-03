import { texteDuBloc, VERSION_DOCUMENT, type BlocCours, type DocumentCours } from "../document-cours.ts";
import { assembler } from "./assemblage.ts";
import { proposerExercicesDepuisCours } from "./propositions-depuis-cours.ts";

/** Produit un support distinct. Ne modifie jamais le document source.
 * Les extraits sont cités ; les activités sont des propositions à relire.
 */
export function supportDepuisDocument(document: DocumentCours, reference: string): DocumentCours | null {
  const passages = document.blocs.flatMap((bloc, ordre) => bloc.type === "image" || bloc.type === "brut" || bloc.type === "tableau" ? [] : [{
    ordre, ref: `bloc-${ordre + 1}`, page: bloc.origine?.page ?? null,
    kind: bloc.type === "titre" ? "titre" : bloc.type === "encadre" ? "encadre" : bloc.type === "liste" ? "liste" : "texte",
    texte: texteDuBloc(bloc),
  }]);
  const fiche = assembler({ format: "essentiel", objectif: "essentiel", longueur: "courte", sources: [{ lessonId: reference, titre: document.titre, lisible: true, passages, exercices: [] }] });
  if (fiche.etat !== "ready") return null;
  const propositions = proposerExercicesDepuisCours(passages.map(p => ({ texte: p.texte, titre: document.titre, origine: p.page ? `page ${p.page}` : p.ref })), { limite: 6 });
  const blocs: BlocCours[] = [{ type: "encadre", intitule: "Brouillon à valider", texte: "Support dérivé, distinct du document original. Les extraits et les activités doivent être vérifiés avant toute publication. Les réponses rédigées ne sont pas notées automatiquement." }];
  for (const section of fiche.sections) {
    blocs.push({ type: "titre", niveau: 2, texte: section.titre });
    for (const extrait of section.extraits) {
      blocs.push({ type: "paragraphe", texte: extrait.texte });
      blocs.push({ type: "paragraphe", texte: `Source : ${document.titre} · ${extrait.citation.ref}${extrait.citation.page ? ` · page ${extrait.citation.page}` : ""}.` });
    }
  }
  const tableaux = document.blocs.filter(b => b.type === "tableau");
  if (tableaux.length) {
    blocs.push({ type: "titre", niveau: 2, texte: "Données du document" });
    for (const tableau of tableaux.slice(0, 12)) {
      blocs.push(tableau);
      blocs.push({ type: "paragraphe", texte: `Source : ${document.titre}${tableau.origine?.page ? ` · page ${tableau.origine.page}` : ""}. Tableau conservé intégralement.` });
    }
  }
  if (propositions.propositions.length) {
    blocs.push({ type: "titre", niveau: 2, texte: "Propositions d'activités à relire" });
    for (const [i, p] of propositions.propositions.entries()) {
      blocs.push({ type: "encadre", intitule: `Activité ${i + 1}`, texte: p.enonce + (p.choix.length ? `\nChoix : ${p.choix.join(" ; ")}` : "") });
      blocs.push({ type: "paragraphe", texte: `Indice : ${p.indice}\nCorrection proposée : ${p.explication}\nSource : ${p.source}\nPassage fourni : ${p.extrait}` });
    }
  }
  return {
    version: VERSION_DOCUMENT, format: document.format, titre: `Révision · ${document.titre}`.slice(0, 120), blocs,
    rapport: { pagesLues: document.rapport.pagesLues, blocsExtraits: blocs.length, imagesConservees: 0,
      alertes: [
        { gravite: "verifier", message: "Support dérivé à relire : sélection d'extraits et propositions d'activités, sans validation pédagogique automatique. Le document original reste intact." },
        { gravite: "information", message: "Images et fragments non reconnus exclus de ce support. Ils restent dans le document original." },
        ...(propositions.propositions.length === 0 ? [{ gravite: "verifier" as const, message: "Aucune activité suffisamment contextualisée n'a pu être proposée. Tu peux en rédiger une manuellement à partir du document." }] : []),
        ...(tableaux.length > 12 ? [{ gravite: "verifier" as const, message: "Les douze premiers tableaux sont repris ; les suivants restent dans l'original." }] : []),
        ...fiche.limites.map(l => ({ gravite: "information" as const, message: l.message })),
      ] },
  };
}
