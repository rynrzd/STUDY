// The only source is the static catalogue already displayed on the public homepage.
import { writeFileSync } from 'node:fs';
import { matieres, motsDe } from '../../../src/app/(accueil)/matieres.ts';
const contexte = {
  triangle: 'Triangle rectangle : le côté adjacent touche l’angle étudié ; l’hypoténuse est en face de l’angle droit.',
  circuit: 'La résistance vaut 10 Ω et l’intensité vaut 0,2 A.',
  energie: 'Le dispositif reçoit 100 J et fournit 80 J d’énergie utile.',
};
const slug = (s) => motsDe(s).replaceAll(' ', '-');
const exercices = matieres.flatMap((matiere) => matiere.exercices.map((exercice) => ({
  id: [slug(matiere.titre),slug(exercice.titre)].join('--'),
  matiere: matiere.titre,
  aliasesMatiere: matiere.motsCles,
  titre: exercice.titre,
  aliases: exercice.motsCles,
  question: exercice.question,
  format: exercice.format ?? 'choix',
  ...(exercice.choix.length ? { choix: exercice.choix } : {}),
  ...(exercice.mots ? { mots: exercice.mots } : {}),
  ...(exercice.unite ? { unite: exercice.unite } : {}),
  ...(exercice.extrait ? { extrait: exercice.extrait } : {}),
  ...(exercice.figure ? { contexte: contexte[exercice.figure] } : {}),
  indice: exercice.indice,
  reponse: exercice.bonneReponse,
  explication: exercice.explication,
})));
if (!exercices.length || new Set(exercices.map(x => x.id)).size !== exercices.length) {
  throw new Error('Catalogue vide ou identifiants dupliqués.');
}
writeFileSync(new URL('../catalogue.json', import.meta.url), JSON.stringify(exercices, null, 2)+'\n');
