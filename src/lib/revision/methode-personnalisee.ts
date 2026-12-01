import type { PassagePourExercice } from "./propositions-depuis-cours.ts";

/** Une méthode de travail n'est jamais un nouveau cours : elle guide la lecture de la source. */
export type StrategieRevision =
  | "calcul" | "chronologie" | "geographie" | "langue" | "protocole"
  | "comparaison" | "causalite" | "argumentation" | "analyse";

export interface MethodePersonnalisee {
  readonly strategie: StrategieRevision;
  readonly titre: string;
  readonly objectif: string;
  readonly etapes: readonly { readonly titre: string; readonly action: string }[];
  readonly pointVigilance: string;
  readonly autoEvaluation: string;
  readonly passageSource: string | null;
  readonly provenance: string | null;
  /** Sans texte lisible : guide de lecture, pas analyse prétendue du document. */
  readonly baseeSurTexte: boolean;
}

const normaliser = (valeur: string) => valeur.normalize("NFD")
  .replace(/[\u0300-\u036f]/gu, "").toLocaleLowerCase("fr");

const MOTS_COURANTS = new Set(["avec", "dans", "pour", "cours", "lecon", "chapitre", "notion", "analyse", "etude", "comment", "les", "des", "une", "sur", "par", "aux", "ses", "son", "notre", "leur"]);

function passageDeReference(sources: readonly PassagePourExercice[], titre: string): PassagePourExercice | null {
  const lisibles = sources.filter((p) => p?.texte?.trim().length >= 45);
  const termes = (titre.match(/[\p{L}\p{M}][\p{L}\p{M}'’-]{3,}/gu) ?? [])
    .map(normaliser).filter((mot) => !MOTS_COURANTS.has(mot));
  return [...lisibles].sort((a, b) => {
    const score = (p: PassagePourExercice) => termes.filter((mot) => normaliser(p.texte).includes(mot)).length;
    return score(b) - score(a);
  })[0] ?? null;
}

/** Extrait exact, jamais une synthèse attribuée au professeur. */
function extraitDe(passage: PassagePourExercice): string {
  const texte = passage.texte.replace(/\s+/gu, " ").trim();
  const phrases = texte.split(/(?<=[.!?;。！？])\s*/u).filter((phrase) => phrase.trim().length >= 45);
  return (phrases[0] ?? texte).slice(0, 260).trim();
}

function notionDe(titre: string, texte: string): string {
  const notions = titre.match(/[\p{L}\p{M}][\p{L}\p{M}'’-]{3,}/gu) ?? [];
  const motsTexte = normaliser(texte);
  const retenus = notions.filter((mot) => !MOTS_COURANTS.has(normaliser(mot)) && motsTexte.includes(normaliser(mot)));
  return retenus.slice(0, 3).join(" ") || titre.trim().slice(0, 90) || "cette notion";
}

export function strategiePourLecon(matiere: string, titre: string, texte: string): StrategieRevision {
  const corps = normaliser(`${titre} ${texte}`);
  const mat = normaliser(matiere);
  if (/(?:loi d.ohm|trigonometr|pythagore|fonction affine|rendement energetique|puissance electrique|\b(?:u|p|e|v)\s*=|\bformule|\bequation|\bcalculer)/u.test(corps)
    || (/(?:math|physique|chimie)/u.test(mat) && /(?:fonction|derivee|probabilite|statistique|geometrie|vecteur|integrale|polynome|suite numerique|nombre reel)/u.test(corps))) return "calcul";
  if (/(?:anglais|allemand|espagnol|italien|chinois|grec|latin|portugais|arabe|langue|etlv)/u.test(mat)) return "langue";
  if (/(?:protocole|procedure|etape|mesur|experience|brancher|assemblage|programmer|algorithme|reglage)/u.test(corps)) return "protocole";
  if (/(?:littoral|rotterdam|urbanisation|mondialisation|espace maritime|amenagement|cartograph|metropole|portuaire)/u.test(corps)
    || (/(?:geographie|hggsp|histoire)/u.test(mat) && /(?:territoire|frontiere|\bflux\b|\bport\b)/u.test(corps))) return "geographie";
  if (/(?:\b(?:1[5-9]|20)\d{2}\b|revolution|antiquite|moyen age|siecle|chronolog|guerre mondiale|evenement historique)/u.test(corps)) return "chronologie";
  if (/(?:alors qu(?:e|['’])|tandis que|en revanche|contrairement|comparaison|comparer|difference entre|similitude)/u.test(corps)) return "comparaison";
  if (/(?:parce que|en raison de|grace a|a cause de|entraine|provoque|consequence|explique pourquoi|permet de)/u.test(corps)) return "causalite";
  if (/(?:philosophie|fran[çc]ais|hggsp|ses|litterature)/u.test(mat)
    || /(?:argument|these|opinion|interpreter|debat|point de vue)/u.test(corps)) return "argumentation";
  return "analyse";
}

/** Questions ouvertes qui dépendent du texte et du geste travaillé, sans fausse autocorrection. */
const QUESTIONS_CIBLEES: Record<StrategieRevision, readonly string[]> = {
  calcul: [
    "repère la relation ou la propriété utilisée et précise le sens des variables, avec leurs unités si elles en ont.",
    "explique comment choisir cette formule à partir de la situation décrite.",
    "décris les étapes du calcul, puis contrôle les unités et la vraisemblance du résultat.",
    "identifie une erreur de calcul ou d'unité possible et explique comment l'éviter.",
  ],
  chronologie: [
    "replace les faits mentionnés dans l'ordre et justifie chaque repère temporel présent.",
    "distingue dans ce passage l'événement, ses acteurs et ses conséquences, si le texte les précise.",
    "explique ce qui change entre le début et la fin de la période évoquée.",
    "montre quels indices du passage permettent de situer l'événement dans son contexte.",
  ],
  geographie: [
    "localise les espaces réellement cités et explique leur rôle dans le phénomène étudié.",
    "relève les acteurs, les flux ou les infrastructures mentionnés et explique leurs liens.",
    "construis un court raisonnement géographique en reliant localisation, activités et conséquences.",
    "distingue ce que le cours situe précisément de ce qu'il ne permet pas de localiser.",
  ],
  langue: [
    "relève les expressions utiles et explique leur sens à partir du contexte fourni.",
    "repère une construction grammaticale attestée dans le passage et explique son emploi.",
    "reformule un passage en conservant le sens et les nuances grammaticales effectivement présentes.",
    "prépare une réponse courte en réutilisant le vocabulaire réellement présent dans le texte.",
  ],
  protocole: [
    "remets les opérations décrites dans leur ordre et précise leur objectif.",
    "relève les paramètres, valeurs ou outils explicitement mentionnés dans la démarche.",
    "explique quel résultat ou observation permet de vérifier la démarche.",
    "identifie une étape de contrôle ou de sécurité mentionnée, ou indique si elle manque.",
  ],
  comparaison: [
    "identifie les deux éléments comparés et relève une différence appuyée par la source.",
    "relève un éventuel point commun en citant la partie du texte qui le montre.",
    "organise la comparaison avec deux critères réellement présents dans le passage.",
    "conclus en précisant la limite de la comparaison permise par la source.",
  ],
  causalite: [
    "sépare les causes et les conséquences explicitement décrites dans le passage.",
    "explique le mécanisme reliant un fait à son effet en citant les mots de liaison.",
    "construis une réponse « parce que… donc… » fidèle à l'explication du cours.",
    "identifie une conséquence que le texte ne démontre pas et explique pourquoi il ne faut pas l'affirmer.",
  ],
  argumentation: [
    "formule l'idée défendue ou expliquée dans le passage, sans la transformer.",
    "relève un argument et l'exemple qui l'appuie, lorsque le texte en donne un.",
    "organise une réponse avec idée, justification et référence précise au cours.",
    "distingue une affirmation du cours d'une interprétation personnelle.",
  ],
  analyse: [
    "identifie l'idée principale et cite les mots qui la rendent vérifiable.",
    "relève deux informations précises et explique leur lien avec le sujet.",
    "reformule la notion sans ajouter de fait extérieur au passage.",
    "formule une question de compréhension dont la réponse figure réellement dans la source.",
  ],
};

export function consignesCibleesPourPassage(matiere: string, passage: PassagePourExercice): readonly string[] {
  return QUESTIONS_CIBLEES[strategiePourLecon(matiere, passage.titre, passage.texte)];
}

export function construireMethodePersonnalisee(
  sources: readonly PassagePourExercice[],
  { titre, matiere }: { readonly titre: string; readonly matiere: string },
): MethodePersonnalisee {
  const passage = passageDeReference(sources, titre);
  const texte = sources.map((s) => s.texte).join("\n").slice(0, 30_000);
  const sujet = notionDe(titre, texte);
  const strategie = strategiePourLecon(matiere, titre, texte);
  if (!passage) return {
    strategie, titre: `Préparer « ${titre.trim() || "cette leçon"} »`,
    objectif: "Le support ne contient pas assez de texte exploitable pour proposer une méthode fondée sur son contenu.",
    etapes: [
      { titre: "Ouvre le document", action: "Lis le support original et repère les notions ou les consignes données par ton professeur." },
      { titre: "Identifie ce qu'il faut savoir", action: "Note les mots, dates, calculs ou étapes réellement visibles ; ne complète pas avec des informations supposées." },
      { titre: "Demande un support lisible", action: "Si le document est scanné, demande une version textuelle ou une explication au professeur pour obtenir des exercices ciblés." },
    ],
    pointVigilance: "Aucun contenu de ce document n'a été reconstitué automatiquement.",
    autoEvaluation: "Peux-tu retrouver dans le document une information précise qui répond à la consigne du professeur ?",
    passageSource: null, provenance: null, baseeSurTexte: false,
  };

  const trigonometrie = strategie === "calcul" && /trigonom[ée]trie|\b(?:sinus|cosinus|tangente)\b/iu.test(`${titre} ${texte}`);
  const taches = trigonometrie ? [
    "repère le triangle rectangle, l'angle étudié et les côtés opposé, adjacent et hypoténuse.",
    "choisis uniquement le sinus, le cosinus ou la tangente que la leçon permet d'appliquer, puis isole l'inconnue.",
    "effectue le calcul étape par étape et vérifie que la calculatrice est bien réglée en degrés si nécessaire.",
    "ne confonds pas le côté opposé avec le côté adjacent et évite d'arrondir avant la fin.",
  ] : QUESTIONS_CIBLEES[strategie];
  const noms: Record<StrategieRevision, string> = {
    calcul: "Résoudre et vérifier", chronologie: "Comprendre la chronologie",
    geographie: "Raisonner sur les territoires", langue: "Comprendre et réemployer",
    protocole: "Suivre et contrôler une démarche", comparaison: "Comparer avec précision",
    causalite: "Expliquer les causes et les effets", argumentation: "Construire une réponse argumentée",
    analyse: "Comprendre puis restituer",
  };
  return {
    strategie, titre: `${noms[strategie]} · ${sujet}`,
    objectif: `Travailler « ${titre.trim() || sujet} » avec une méthode adaptée aux informations réellement présentes dans la leçon.`,
    etapes: [
      { titre: "1. Repérer", action: `Relis le passage de référence et ${taches[0]}` },
      { titre: "2. Comprendre", action: `Sans quitter la source, ${taches[1]}` },
      { titre: "3. S'entraîner", action: `Sur « ${sujet} », ${taches[2]}` },
    ],
    pointVigilance: taches[3]!,
    autoEvaluation: `Peux-tu expliquer « ${sujet} » sans regarder la leçon, puis justifier ta réponse avec un élément du passage cité ?`,
    passageSource: extraitDe(passage),
    provenance: [passage.titre.trim(), passage.origine?.trim()].filter(Boolean).join(" · ").slice(0, 180),
    baseeSurTexte: true,
  };
}
