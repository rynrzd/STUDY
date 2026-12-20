import { RESSOURCES_BANQUE, cleMatiereBanque } from "../../../lib/banque-informations.ts";
import { PARCOURS_BANQUE } from "../../../lib/banque-parcours.ts";
import { ordonnerExercices, rechercherChapitres } from "../../../lib/banque-catalogue.ts";

// Uniquement le fonds éditorial. Aucune session ni copie d'élève.
const parcours = new Map(PARCOURS_BANQUE.map(p => [p.ressourceId, p]));
const catalogue = RESSOURCES_BANQUE.flatMap(f => {
  const p = parcours.get(f.id);
  return p ? [{ ...f, ...p, cleMatiere: cleMatiereBanque(f.matiere) }] : [];
});
const activites = new Map(catalogue.flatMap(c => c.exercices.map(e => [c.id + "/" + e.id, e] as const)));

export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("activite");
  if (id !== null) {
    const e = activites.get(id);
    if (!e) return new Response(null, { status: 404 });
    return Response.json({ correction: e.correction, bonneReponse: e.bonneReponse });
  }
  const requete = params.get("q")?.trim();
  if (!requete || requete.length > 120) return new Response(null, { status: 400 });
  const { resultats } = rechercherChapitres(catalogue, { requete, limite: 6 });
  const chapitre = resultats.find(c => c.id === params.get("chapitre")) ?? resultats[0];
  if (!chapitre) return Response.json(null);
  const exercices = ordonnerExercices(chapitre.exercices, requete, chapitre);
  return Response.json({
    id: chapitre.id, matiere: chapitre.matiere, titre: chapitre.titre,
    autres: resultats.map(({ id, titre, matiere }) => ({ id, titre, matiere })),
    exercices: exercices.map(({ id, niveau, enonce, indice, choix }) =>
      ({ id: chapitre.id + "/" + id, niveau, enonce, indice, choix })),
  });
}
