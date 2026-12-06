import { ordonnerExercices, rechercherChapitres, enonce, idExercice } from './banque.mjs';

export const difficultes = ['Découvrir', 'Appliquer', 'Approfondir'];

// Context belongs to the conversation, never a global server session or a cookie.
export function accueil(banque, filtres = {}) {
  const { resultats } = rechercherChapitres(banque, { ...filtres, limite: 10000 });
  return {
    vue: 'accueil', message: 'Quelle matière veux-tu réviser ?',
    matieres: [...new Set(resultats.map(c => c.matiere))].sort((a,b) => a.localeCompare(b,'fr')),
    preferences: Object.fromEntries(['niveau','voie','serie'].filter(k=>filtres[k]).map(k=>[k,filtres[k]])), connexion_facultative: true,
    ...(!resultats.length ? { precision: 'Aucune matière disponible avec ces filtres dans la banque actuelle.' } : {}),
  };
}

export function exerciceActif(c, e, {exclus=[], ...preferences}={}) {
  const exercice=enonce(c,e);
  return {
    vue:'exercice', catalogue:'editorial', resultats:[exercice],
    contexte:{...preferences,chapitre_id:c.id,exercice_id:exercice.id,difficulte:exercice.difficulte,
      exclus:[...new Set([...exclus.filter(id=>id!==exercice.id),exercice.id])].slice(-100)},
  };
}

export function demarrer(banque, { requete, difficulte, format, exclus = [], ...filtres }) {
  const { resultats: chapitres } = rechercherChapitres(banque, { requete, ...filtres, limite: banque.length });
  const vus = new Set(exclus);
  for (const c of chapitres) {
    const candidat = ordonnerExercices(c.exercices, requete, c).find(e => (!difficulte || e.niveau === difficulte) && (!format || e.type===format) && !vus.has(idExercice(c,e)));
    if (!candidat) continue;
    return exerciceActif(c,candidat,{requete,...filtres,exclus:[...vus]});
  }
  return { vue: 'vide', resultats: [], catalogue: 'editorial', message: 'Aucun exercice inédit correspondant dans la banque AvecStudy. Tu peux choisir une autre notion ou autoriser une nouvelle tentative.' };
}

export function poursuivre(banque, { exercice_id, action, exclus = [], niveau: niveauConnu, voie, serie, format }) {
  const c = banque.find(c => c.exercices.some(e => idExercice(c,e) === exercice_id));
  const e = c?.exercices.find(e => idExercice(c,e) === exercice_id);
  if (!c || !e) return { vue: 'vide', resultats: [], message: 'Exercice public introuvable.' };
  const preferences=Object.fromEntries(Object.entries({niveau:niveauConnu,voie,serie}).filter(([,v])=>v));
  const vus = new Set([...exclus, exercice_id]);
  const niveau = difficultes.indexOf(e.niveau);
  const candidats = c.exercices.filter(x => !vus.has(idExercice(c,x)) && (!format || x.type===format) && (action !== 'plus_difficile' || difficultes.indexOf(x.niveau) > niveau));
  candidats.sort((a,b) => action === 'plus_difficile'
    ? difficultes.indexOf(a.niveau) - difficultes.indexOf(b.niveau)
    : Number(b.niveau === e.niveau) - Number(a.niveau === e.niveau));
  if (!candidats.length) return { vue: 'vide', resultats: [], contexte: { ...preferences, chapitre_id:c.id, exercice_id, exclus:[...vus].slice(-100) }, message: action === 'plus_difficile' ? 'Tu as atteint la difficulté disponible pour cette notion. Aucun exercice plus difficile inédit dans la banque actuelle.' : 'Tu as terminé les exercices disponibles de ce chapitre. Choisis une autre notion pour continuer.' };
  return exerciceActif(c,candidats[0],{...preferences,exclus:[...vus]});
}
