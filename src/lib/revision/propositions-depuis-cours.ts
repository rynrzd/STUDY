/**
 * Propositions vérifiables à partir des supports d'une séance.
 *
 * Aucun service externe ni modèle génératif : nous reconnaissons des relations
 * mathématiques connues seulement si la source les évoque, puis construisons
 * des variantes dont la correction est calculée. Les propositions ajoutées à
 * une séance sont relues par le professeur ; celles du parcours élève restent
 * des entraînements non notés, liés à la source. Les questions rédigées ne
 * sont jamais présentées comme auto-corrigées.
 */
import { consignesCibleesPourPassage } from "./methode-personnalisee.ts";

export interface PassagePourExercice {
  readonly texte: string;
  readonly titre: string;
  readonly origine?: string;
}

export interface PropositionExercice {
  readonly id: string;
  readonly kind: "numerique" | "qcm" | "texte";
  readonly enonce: string;
  readonly choix: readonly string[];
  /** Index de réponse QCM en base 1, ou valeur numérique. */
  readonly bonne: string;
  readonly tolerance: string;
  readonly explication: string;
  readonly indice: string;
  readonly source: string;
  readonly extrait: string;
}

export interface LotPropositions {
  readonly propositions: readonly PropositionExercice[];
  readonly passagesLus: number;
  readonly relationsReconnues: number;
  /** Nombre de questions distinctes indexables dans les sources fournies. */
  readonly capacite: number;
}

export const VARIANTES_PAR_RELATION = 5_000;

type Relation = "ohm" | "puissance" | "rendement" | "periode" | "vitesse" | "pythagore" | "trigonometrie" | "affine" | "proportion" | "energie" | "masse_volumique";

const RELATIONS: readonly { id: Relation; expression: RegExp }[] = [
  { id: "ohm", expression: /(?:loi\s+d['’\s]*ohm|u\s*=\s*r\s*[×*x·]\s*i)/iu },
  { id: "puissance", expression: /(?:p\s*=\s*u\s*[×*x·]\s*i|puissance\s+[ée]lectrique)/iu },
  { id: "rendement", expression: /(?:rendement\s+[ée]nerg[ée]tique|[ée]nergie\s+utile\s*[/÷]\s*[ée]nergie\s+re[çc]ue|rendement\s*=)/iu },
  { id: "periode", expression: /(?:t\s*=\s*1\s*[/÷]\s*f|p[ée]riode\s+et\s+fr[ée]quence)/iu },
  { id: "vitesse", expression: /(?:v\s*=\s*d\s*[/÷]\s*t|vitesse\s*=\s*distance\s*[/÷]\s*(?:temps|dur[ée]e))/iu },
  { id: "pythagore", expression: /(?:pythagore|a\s*[²^2]+\s*\+\s*b\s*[²^2]+\s*=\s*c\s*[²^2]+)/iu },
  { id: "trigonometrie", expression: /(?:trigonom[ée]trie|\btrigo\b|\bsinus\b|\bcosinus\b|\btangente\s+d['’]un\s+angle|soh[\s-]*cah[\s-]*toa)/iu },
  { id: "affine", expression: /(?:fonction\s+affine|f\s*\(\s*x\s*\)\s*=\s*[+-]?\d+\s*x\s*[+-]\s*\d+)/iu },
  { id: "proportion", expression: /(?:pourcentage|taux\s+d['’]?[ée]volution|calcul\s+de\s+proportion)/iu },
  { id: "energie", expression: /(?:e\s*=\s*p\s*[×*x·]\s*t|[ée]nergie\s*=\s*puissance\s*[×*x·]\s*(?:temps|dur[ée]e))/iu },
  { id: "masse_volumique", expression: /(?:masse\s+volumique|ρ\s*=\s*m\s*[/÷]\s*v)/iu },
];

const borne = (valeur: number, mini: number, maxi: number) => Math.max(mini, Math.min(maxi, valeur));
const nombre = (valeur: number) => String(Number(valeur.toFixed(5))).replace(".", ",");

function sourceDe(passage: PassagePourExercice): string {
  return [passage.titre.trim(), passage.origine?.trim()].filter(Boolean).join(" · ").slice(0, 180);
}

function proposerCalcul(relation: Relation, passage: PassagePourExercice, variante: number): PropositionExercice {
  let enonce: string;
  let resultat: number;
  let indiceCalcul: string;
  let calcul: string;
  let tolerance = "0";

  switch (relation) {
    case "ohm": {
      const resistance = 10 + variante % 125;
      const intensite = (1 + Math.floor(variante / 125)) / 10;
      resultat = resistance * intensite;
      enonce = `Une résistance de ${resistance} Ω est parcourue par un courant de ${nombre(intensite)} A. Quelle tension U mesure-t-on en volts ?`;
      indiceCalcul = "Applique la loi d’Ohm : U = R × I.";
      calcul = `U = ${resistance} × ${nombre(intensite)} = ${nombre(resultat)} V.`;
      break;
    }
    case "puissance": {
      const tension = 12 + 2 * (variante % 125);
      const intensite = (1 + Math.floor(variante / 125)) / 10;
      resultat = tension * intensite;
      enonce = `Un appareil fonctionne sous ${tension} V et consomme ${nombre(intensite)} A. Calcule sa puissance électrique en watts.`;
      indiceCalcul = "Utilise P = U × I.";
      calcul = `P = ${tension} × ${nombre(intensite)} = ${nombre(resultat)} W.`;
      break;
    }
    case "rendement": {
      const recue = 100 + 5 * (variante % 100);
      const pourcentage = 40 + Math.floor(variante / 100);
      const utile = recue * pourcentage / 100;
      resultat = pourcentage;
      enonce = `Un dispositif reçoit ${recue} J et fournit ${nombre(utile)} J utiles. Quel est son rendement en % ?`;
      indiceCalcul = "Rendement = énergie utile ÷ énergie reçue × 100.";
      calcul = `η = ${nombre(utile)} ÷ ${recue} × 100 = ${nombre(resultat)} %.`;
      break;
    }
    case "periode": {
      const frequence = variante + 1;
      resultat = 1 / frequence;
      enonce = `Un signal a une fréquence de ${frequence} Hz. Quelle est sa période T en secondes ?`;
      indiceCalcul = "T = 1 ÷ f, en secondes quand f est en hertz.";
      calcul = `T = 1 ÷ ${frequence} = ${nombre(resultat)} s.`;
      tolerance = "0,00001";
      break;
    }
    case "vitesse": {
      const duree = 2 + variante % 100;
      const vitesse = 1 + Math.floor(variante / 100);
      const distance = vitesse * duree;
      resultat = vitesse;
      enonce = `Un objet parcourt ${distance} m en ${duree} s. Quelle est sa vitesse moyenne en m/s ?`;
      indiceCalcul = "Vitesse moyenne = distance ÷ durée.";
      calcul = `v = ${distance} ÷ ${duree} = ${nombre(resultat)} m/s.`;
      break;
    }
    case "pythagore": {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const;
      const [a, b, c] = triples[variante % triples.length]!;
      const facteur = 1 + Math.floor(variante / triples.length);
      resultat = c * facteur;
      enonce = `Un triangle rectangle a deux côtés de l’angle droit de ${a * facteur} cm et ${b * facteur} cm. Calcule la longueur de l’hypoténuse en cm.`;
      indiceCalcul = "Théorème de Pythagore : c² = a² + b².";
      calcul = `c = √(${a * facteur}² + ${b * facteur}²) = ${nombre(resultat)} cm.`;
      break;
    }
    case "trigonometrie": {
      const fonctions = ["sinus", "cosinus", "tangente"] as const;
      const angles = [30, 45, 60] as const;
      const fonction = fonctions[variante % 3]!;
      const angle = angles[Math.floor(variante / 3) % angles.length]!;
      const longueur = 5 + Math.floor(variante / 9);
      const angleRadians = angle * Math.PI / 180;
      const ratio = fonction === "sinus" ? Math.sin(angleRadians) : fonction === "cosinus" ? Math.cos(angleRadians) : Math.tan(angleRadians);
      resultat = Number((longueur * ratio).toFixed(2));
      const coteConnu = fonction === "tangente" ? "adjacent" : "hypoténuse";
      const coteCherche = fonction === "cosinus" ? "adjacent" : "opposé";
      enonce = `Dans un triangle rectangle, un angle aigu mesure ${angle}° et le côté ${coteConnu} à cet angle mesure ${longueur} cm. Calcule la longueur du côté ${coteCherche} en cm (arrondis au centième).`;
      indiceCalcul = `1. Repère l'angle de ${angle}°. 2. Utilise le ${fonction} : ${fonction}(${angle}°) = côté ${coteCherche} ÷ côté ${coteConnu}. 3. Isole la longueur cherchée.`;
      calcul = `On utilise ${fonction}(${angle}°) = côté ${coteCherche} ÷ côté ${coteConnu}. Donc côté ${coteCherche} = ${longueur} × ${fonction}(${angle}°) ≈ ${nombre(resultat)} cm.`;
      tolerance = "0,01";
      break;
    }
    case "affine": {
      const pente = 1 + variante % 25;
      const origine = -10 + Math.floor(variante / 25) % 20;
      const x = -5 + Math.floor(variante / 500);
      resultat = pente * x + origine;
      enonce = `Une fonction affine est définie par f(x) = ${pente}x ${origine < 0 ? "−" : "+"} ${Math.abs(origine)}. Calcule f(${x}).`;
      indiceCalcul = "Remplace x par la valeur donnée et effectue la multiplication avant l'addition.";
      calcul = `f(${x}) = ${pente} × (${x}) ${origine < 0 ? "−" : "+"} ${Math.abs(origine)} = ${nombre(resultat)}.`;
      break;
    }
    case "proportion": {
      const effectif = 100 * (1 + variante % 100);
      const pourcentage = 1 + Math.floor(variante / 100);
      resultat = effectif * pourcentage / 100;
      enonce = `Dans une étude portant sur ${effectif} personnes, ${pourcentage} % appartiennent à un groupe. Combien de personnes cela représente-t-il ?`;
      indiceCalcul = "Multiplie l'effectif total par le pourcentage, puis divise par 100.";
      calcul = `${effectif} × ${pourcentage} ÷ 100 = ${nombre(resultat)} personnes.`;
      break;
    }
    case "energie": {
      const puissance = 10 + variante % 100;
      const duree = 10 + Math.floor(variante / 100);
      resultat = puissance * duree;
      enonce = `Un appareil de puissance ${puissance} W fonctionne pendant ${duree} s. Quelle énergie utilise-t-il en joules ?`;
      indiceCalcul = "Utilise E = P × t avec la durée en secondes.";
      calcul = `E = ${puissance} × ${duree} = ${nombre(resultat)} J.`;
      break;
    }
    case "masse_volumique": {
      const volume = 2 + variante % 250;
      const masseVolumique = 1 + Math.floor(variante / 250);
      const masse = volume * masseVolumique;
      resultat = masseVolumique;
      enonce = `Un matériau a une masse de ${masse} g pour un volume de ${volume} cm³. Quelle est sa masse volumique en g/cm³ ?`;
      indiceCalcul = "Masse volumique = masse ÷ volume.";
      calcul = `ρ = ${masse} ÷ ${volume} = ${nombre(resultat)} g/cm³.`;
      break;
    }
  }

  return {
    id: `${relation}-${variante}-${sourceDe(passage)}`,
    kind: "numerique", enonce, choix: [], bonne: nombre(resultat), tolerance,
    explication: `${calcul} Relation travaillée dans « ${sourceDe(passage)} ».`,
    indice: indiceCalcul, source: sourceDe(passage), extrait: passage.texte.trim().slice(0, 180),
  };
}

interface Definition {
  readonly terme: string;
  readonly description: string;
  readonly passage: PassagePourExercice;
}

interface LacuneSource {
  readonly phrase: string;
  readonly mot: string;
  readonly position: number;
  readonly choix: readonly string[];
  readonly passage: PassagePourExercice;
  readonly index: number;
}

interface AnneeSource {
  readonly phrase: string;
  readonly annee: string;
  readonly position: number;
  readonly passage: PassagePourExercice;
  readonly index: number;
}

// Les QCM de rappel portent sur des mots réellement écrits dans le support.
// Les distracteurs sont aussi extraits du texte : aucune définition ou date
// n'est fabriquée, quelle que soit la matière enseignée.
const MOTS_NON_PEDAGOGIQUES = new Set([
  "alors", "aussi", "apres", "avant", "autres", "avoir", "bien", "cette", "comme", "comment",
  "dans", "depuis", "donc", "elles", "encore", "entre", "est", "faire", "faut", "leurs",
  "mais", "meme", "notre", "nous", "parce", "parmi", "peut", "plus", "pour", "pourquoi",
  "quand", "quel", "quelle", "quelles", "quels", "sont", "sous", "suite", "tous", "toute",
  "toutes", "travers", "trois", "vous", "avec", "ainsi", "chaque", "leurs", "utilise",
  "exemple", "exercice", "exercices", "chapitre", "professeur", "seance", "lecon", "cours",
  "about", "after", "before", "their", "there", "these", "those", "where", "which", "while",
  "would", "should", "could", "using", "with", "from", "this", "that", "they", "them",
]);

function motNormalise(mot: string): string {
  return mot.normalize("NFD").replace(/[\u0300-\u036f]/gu, "").toLocaleLowerCase("fr");
}

function motsDeLaPhrase(phrase: string): { mot: string; debut: number }[] {
  return [...phrase.matchAll(/[\p{L}][\p{L}\p{M}’'-]{4,}/gu)]
    .map((resultat) => ({ mot: resultat[0], debut: resultat.index }))
    .filter(({ mot }) => !MOTS_NON_PEDAGOGIQUES.has(motNormalise(mot)));
}

/** Privilégie la notion réellement présente dans la leçon, pas un thème supposé. */
function sujetAtteste(passage: PassagePourExercice): string | null {
  const texte = motNormalise(passage.texte);
  const expressionEntiere=(expression:string)=>{
    const cible=motNormalise(expression);let debut=texte.indexOf(cible);
    while(debut>=0){
      const avant=texte[debut-1]??"",apres=texte[debut+cible.length]??"";
      if(!/[\p{L}\p{M}\p{N}_]/u.test(avant)&&!/[\p{L}\p{M}\p{N}_]/u.test(apres))return true;
      debut=texte.indexOf(cible,debut+1);
    }return false;
  };
  // Conserver un intitulé naturel (« loi d'Ohm ») quand le support le cite,
  // plutôt que sélectionner isolément son dernier mot (« d'Ohm »).
  const fragmentsTitre = passage.titre.split(/[·|—:]/u).map((s) => s.trim()).filter(Boolean);
  const titreExact = [...fragmentsTitre].reverse().find((fragment) =>
    fragment.length >= 4 && fragment.length <= 90 && /^\p{L}/u.test(fragment) && expressionEntiere(fragment));
  if (titreExact) return titreExact;
  const motsTitre = motsDeLaPhrase(passage.titre)
    .filter(({ mot }) => expressionEntiere(mot))
    .map(({ mot }) => mot);
  if (motsTitre.length > 0) return motsTitre.slice(0, 3).join(" ").slice(0, 90);

  // Les noms propres explicitement cités sont souvent la notion centrale
  // (Rotterdam, Aristote, Python...), même si le titre est générique.
  const mots = motsDeLaPhrase(passage.texte.slice(0, 500));
  const propre = mots.find(({ mot, debut }) => debut > 0 && mot[0] !== mot[0]?.toLocaleLowerCase("fr"));
  if (propre) return propre.mot;
  return mots.length >= 3 ? mots.slice(0, 2).map(({ mot }) => mot).join(" ") : null;
}

function phrasesDe(passage: PassagePourExercice): string[] {
  return passage.texte.replace(/\s+/gu, " ").trim().split(/(?<=[.!?;。！？])\s*/u).slice(0, 30)
    .filter((phrase) => (phrase.length >= 50 || (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(phrase) && phrase.length >= 28)) && phrase.length <= 340);
}

function lacunesDes(passages: readonly PassagePourExercice[]): LacuneSource[] {
  const resultat: LacuneSource[] = [];
  for (const [passageIndex, passage] of passages.entries()) {
    const phrases = phrasesDe(passage);
    const vues = new Set<string>();
    for (const [index, phrase] of phrases.entries()) {
      const mots = motsDeLaPhrase(phrase);
      const distincts = [...new Map(mots.map((m) => [motNormalise(m.mot), m.mot])).values()];
      if (distincts.length < 4) continue;
      const motsTitre = new Set(motsDeLaPhrase(passage.titre).map((m) => motNormalise(m.mot)));
      const [cible] = [...mots].sort((a, b) => {
        const score = (m: typeof a) => Number(motsTitre.has(motNormalise(m.mot))) * 12
          + Number(m.mot[0] !== m.mot[0]?.toLocaleLowerCase("fr")) * 6 + Math.min(m.mot.length, 15);
        return score(b) - score(a) || a.debut - b.debut;
      });
      if (!cible || vues.has(motNormalise(cible.mot))) continue;
      const autres = distincts.filter((m) => motNormalise(m) !== motNormalise(cible.mot))
        .sort((a, b) => {
          const ecart = (mot: string) =>
            Number(mot[0] !== mot[0]?.toLocaleLowerCase("fr") ? 1 : 0) !== Number(cible.mot[0] !== cible.mot[0]?.toLocaleLowerCase("fr") ? 1 : 0)
              ? 10 + Math.abs(mot.length - cible.mot.length)
              : Math.abs(mot.length - cible.mot.length);
          return ecart(a) - ecart(b);
        }).slice(0, 3);
      if (autres.length < 3) continue;
      vues.add(motNormalise(cible.mot));
      // Plusieurs blocs d'une même séance ont le même titre : leur identifiant
      // doit pourtant rester distinct pour le suivi des exercices.
      resultat.push({ phrase, mot: cible.mot, position: cible.debut, choix: [cible.mot, ...autres], passage, index: passageIndex * 32 + index });
      if (vues.size >= 8) break;
    }
  }
  return resultat;
}

/** Une date mémorisée est extraite du texte, jamais inventée. */
function anneesDes(passages: readonly PassagePourExercice[]): AnneeSource[] {
  const resultats: AnneeSource[] = [];
  for (const [passageIndex, passage] of passages.entries()) {
    let compte = 0;
    for (const [index, phrase] of phrasesDe(passage).entries()) {
      const match = /(?<!\d)(?:1\d{3}|20\d{2})(?!\d)/u.exec(phrase);
      if (!match || match.index === undefined) continue;
      // Une année dans une expression de code ou une formule n'est pas
      // forcément un repère historique pertinent pour l'élève. Une quantité
      // de 1 000 objets ou 2 000 euros n'est pas une date non plus.
      const contexte = motNormalise(phrase.slice(Math.max(0, match.index - 55), match.index));
      const estUneAnnee = /(?:\ben|\bvers|\bdepuis|\bentre|\bannees?|\bautour de|\ba partir de|\bau cours de|\btraite de|\brevolution de|\bguerre de|\bconflit de|\bconstitution de|\bdeclaration de)\s*$/u.test(contexte);
      if (!estUneAnnee || /https?:\/\/|<\/?script|\b(?:const|var|let)\s+\w+\s*=/iu.test(phrase)) continue;
      resultats.push({ phrase, annee: match[0], position: match.index, passage, index: passageIndex * 32 + index });
      if (++compte >= 3) break;
    }
  }
  return resultats;
}

function definitionsDes(passages: readonly PassagePourExercice[]): Definition[] {
  const resultats: Definition[] = [];
  const ambigus = new Set<string>();
  for (const passage of passages) {
    const lignes = passage.texte.split(/\n/u).slice(0, 30);
    for (const ligne of lignes) {
      const match = /^\s*([\p{L}][\p{L}\s’'()\-]{2,48})\s*:\s*(.{12,230})\s*$/iu.exec(ligne);
      if (!match) continue;
      const terme = match[1]!.trim();
      const description = match[2]!.trim();
      if (/^(?:d[ée]finition|exemple|attention|remarque|correction)$/iu.test(terme)) continue;
      const cle = motNormalise(terme);
      const existante = resultats.find((d) => motNormalise(d.terme) === cle);
      // Si deux chapitres donnent des descriptions incompatibles pour un
      // homonyme, ne jamais prétendre qu'une seule est l'unique corrigé.
      if (existante && motNormalise(existante.description) !== motNormalise(description)) ambigus.add(cle);
      else if (!existante) {
        resultats.push({ terme, description, passage });
      }
    }
  }
  return resultats.filter((definition) => !ambigus.has(motNormalise(definition.terme)));
}

/**
 * Consignes transversales : français, langues, sciences humaines, matières
 * technologiques, artistiques et professionnelles. Chaque consigne demande un
 * geste cognitif distinct, toujours appliqué à un passage identifiable.
 * Jamais de correction automatique pour ce type de réponse.
 */
const CONSIGNES: readonly string[] = [
  "résume l'idée principale en deux phrases sans ajouter de fait extérieur au texte.",
  "repère trois mots importants et explique leur rôle dans le passage.",
  "reformule le raisonnement pour un camarade de seconde.",
  "identifie la question à laquelle ce passage apporte une réponse.",
  "présente une courte définition des notions qui y apparaissent.",
  "distingue les informations essentielles des détails secondaires.",
  "explique une relation de cause à conséquence, si le passage en contient une.",
  "propose un exemple d'application et justifie son lien avec le texte.",
  "identifie une difficulté que pourrait rencontrer un élève et explique comment l'éviter.",
  "construis une carte mentale des idées réellement présentes dans le passage.",
  "organise les idées en une introduction, deux points et une conclusion.",
  "écris une question de vérification précise, puis réponds-y à l'aide de la source.",
  "explique en quoi ce contenu peut être utile pour répondre à un devoir sur le sujet.",
  "repère une méthode ou une étape mentionnée et explique son intérêt, si elle existe.",
  "écris une explication courte avec un vocabulaire rigoureux et adapté à la matière.",
  "propose une illustration concrète de la notion présentée, sans contredire le cours.",
  "identifie ce qui doit être mémorisé et ce qui doit surtout être compris.",
  "transforme les informations importantes en une fiche de trois points.",
  "formule une hypothèse ou une interprétation puis précise ce que la source permet de vérifier.",
  "explique la différence entre une observation et une conclusion lorsque la distinction est possible.",
  "présente une explication en utilisant deux connecteurs logiques appropriés.",
  "repère une erreur d'interprétation possible et montre comment le passage permet de la corriger.",
  "prépare une réponse orale d'une minute centrée sur ce passage.",
  "décris les limites de ce que le passage affirme, sans lui faire dire davantage.",
];

type Groupe =
  | { readonly type: "calcul"; readonly relation: Relation; readonly passages: readonly PassagePourExercice[]; readonly nombre: number }
  | { readonly type: "definition"; readonly definition: Definition; readonly distracteurs: readonly Definition[]; readonly nombre: number }
  | { readonly type: "lacune"; readonly lacune: LacuneSource; readonly nombre: number }
  | { readonly type: "annee"; readonly annee: AnneeSource; readonly nombre: number }
  | { readonly type: "redaction"; readonly passages: readonly PassagePourExercice[]; readonly nombre: number; readonly matiere: string };

/** Nombre d'éléments des premiers tours : sert à indexer sans créer 5 000 objets en mémoire. */
function nombreAvantTour(groupes: readonly Groupe[], tour: number): number {
  return groupes.reduce((somme, groupe) => somme + Math.min(tour, groupe.nombre), 0);
}

/** Un aller-retour équilibré : une variante de chaque famille disponible. */
function elementAuRang(groupes: readonly Groupe[], rang: number): { groupe: Groupe; variante: number } {
  let min = 0;
  let max = Math.max(...groupes.map((g) => g.nombre));
  while (min < max) {
    const milieu = Math.floor((min + max + 1) / 2);
    if (nombreAvantTour(groupes, milieu) <= rang) min = milieu;
    else max = milieu - 1;
  }
  let reste = rang - nombreAvantTour(groupes, min);
  for (const groupe of groupes) {
    if (groupe.nombre <= min) continue;
    if (reste === 0) return { groupe, variante: min };
    reste--;
  }
  throw new RangeError("Rang d'exercice en dehors du catalogue");
}

function construireProposition(groupe: Groupe, variante: number): PropositionExercice {
  if (groupe.type === "calcul") return proposerCalcul(groupe.relation, groupe.passages[variante % groupe.passages.length]!, variante);

  if (groupe.type === "definition") {
    const { definition, distracteurs } = groupe;
    const choix = [definition.description, ...distracteurs.map((d) => d.description)];
    const rotation = variante % choix.length;
    const tournes = [...choix.slice(rotation), ...choix.slice(0, rotation)];
    return {
      id: `definition-${definition.terme}-${sourceDe(definition.passage)}`,
      kind: "qcm", enonce: `Quelle définition du cours correspond à « ${definition.terme} » ?`,
      choix: tournes, bonne: String(tournes.indexOf(definition.description) + 1), tolerance: "0",
      indice: `Recherche le terme « ${definition.terme} » dans la séance.`,
      explication: `D’après « ${sourceDe(definition.passage)} » : ${definition.terme} : ${definition.description}`.slice(0, 4000),
      source: sourceDe(definition.passage), extrait: `${definition.terme} : ${definition.description}`,
    };
  }

  if (groupe.type === "lacune") {
    const { lacune } = groupe;
    const question = `${lacune.phrase.slice(0, lacune.position)}________${lacune.phrase.slice(lacune.position + lacune.mot.length)}`;
    const decalage = lacune.index % lacune.choix.length;
    const choix = [...lacune.choix.slice(decalage), ...lacune.choix.slice(0, decalage)];
    return {
      id: `lacune-${lacune.index}-${sourceDe(lacune.passage)}`,
      kind: "qcm",
      enonce: `Selon le support, quel mot complète exactement cette phrase ? « ${question} »`,
      choix, bonne: String(choix.indexOf(lacune.mot) + 1), tolerance: "0",
      indice: "Retrouve cette phrase dans la leçon et relève le terme utilisé par le professeur.",
      explication: `La phrase publiée est : « ${lacune.phrase} ». Source : ${sourceDe(lacune.passage)}.`.slice(0, 4000),
      source: sourceDe(lacune.passage), extrait: lacune.phrase.slice(0, 280),
    };
  }

  if (groupe.type === "annee") {
    const { annee } = groupe;
    const question = `${annee.phrase.slice(0, annee.position)}____${annee.phrase.slice(annee.position + annee.annee.length)}`;
    return {
      id: `annee-${annee.index}-${sourceDe(annee.passage)}`,
      kind: "numerique", enonce: `Selon le support, quelle année complète cette phrase ? « ${question} »`,
      choix: [], bonne: annee.annee, tolerance: "0",
      indice: "Retrouve cette phrase dans le support de cours et repère l'année indiquée.",
      explication: `La source publiée indique : « ${annee.phrase} ». Source : ${sourceDe(annee.passage)}.`.slice(0, 4000),
      source: sourceDe(annee.passage), extrait: annee.phrase.slice(0, 280),
    };
  }

  // Faire apparaître plusieurs passages dès le premier lot : auparavant les
  // 24 premières rédactions concernaient uniquement le premier paragraphe.
  const passageIndex = variante % groupe.passages.length;
  const consigneIndex = Math.floor(variante / groupe.passages.length);
  const passage = groupe.passages[passageIndex]!;
  const ciblees = consignesCibleesPourPassage(groupe.matiere, passage);
  const sujet = sujetAtteste(passage);
  // Exactement 24 tâches par passage. Les quatre premières sont propres à la
  // stratégie de la matière ; les vingt autres sont transversales. L'ancienne
  // concaténation pouvait produire une consigne « undefined ».
  const consigne = consigneIndex === 0 && sujet
    ? `explique précisément ce que le cours affirme sur « ${sujet} » et justifie ta réponse avec un élément de ce passage.`
    : consigneIndex === 1 && passage.texte.trim().length < 50
      ? "reformule l'information principale avec tes propres mots, sans inventer un autre fait."
    : consigneIndex < ciblees.length ? ciblees[consigneIndex]! : CONSIGNES[consigneIndex]!;
  const extrait = passage.texte.trim().slice(0, 280);
  const extraitEnonce = passage.texte.trim().replace(/\s+/gu, " ").slice(0, 160);
  return {
    id: `redaction-${passageIndex}-${consigneIndex}-${sourceDe(passage)}`,
    kind: "texte",
    enonce: `À partir de l'extrait « ${extraitEnonce}${passage.texte.trim().length > 160 ? "…" : ""} », ${consigne}`,
    choix: [], bonne: "", tolerance: "0",
    indice: "Appuie chaque idée sur une information réellement présente dans l'extrait.",
    explication: `Passage de référence à relire et à valider par le professeur (« ${sourceDe(passage)} ») : ${extrait}`.slice(0, 4000),
    source: sourceDe(passage), extrait,
  };
}

/**
 * Indexe les variantes réellement disponibles sans les stocker en masse.
 * Une formule reconnue apporte 5 000 jeux de valeurs distincts. Pour les
 * autres matières, chaque passage lisible offre 24 gestes de travail distincts.
 * Une séance trop courte affiche sa capacité réelle : aucun quota fictif.
 */
export function proposerExercicesDepuisCours(
  sources: readonly PassagePourExercice[],
  options: { lot?: number; limite?: number; matiere?: string } = {},
): LotPropositions {
  const lot = borne(Number.isInteger(options.lot) ? options.lot! : 0, 0, 9_999);
  const limite = borne(Number.isInteger(options.limite) ? options.limite! : 12, 1, 24);
  const vus = new Set<string>();
  const passages: PassagePourExercice[] = [];
  // Un long support doit être exploitable ; avant, le moindre bloc dépassant
  // 12 000 caractères était purement ignoré. Découper évite cette page vide.
  for (const p of sources) {
    if (passages.length >= 300) break;
    if (!p || typeof p.texte !== "string" || typeof p.titre !== "string") continue;
    const texte = p.texte.trim();
    if (texte.length < 20) continue;
    let debut = 0;
    let morceau = 0;
    while (debut < texte.length && passages.length < 300) {
      let fin = Math.min(debut + 12_000, texte.length);
      if (fin < texte.length) {
        const finParagraphe = texte.lastIndexOf("\n", fin);
        if (finParagraphe > debut + 4_000) fin = finParagraphe + 1;
      }
      const extrait = texte.slice(debut, fin).trim();
      const empreinte = `${p.titre}\n${extrait}`;
      if (extrait.length >= 20 && !vus.has(empreinte)) {
        vus.add(empreinte);
        passages.push({ titre: p.titre, texte: extrait,
          origine: morceau ? [p.origine, `extrait ${morceau + 1}`].filter(Boolean).join(" · ") : p.origine });
      }
      debut = fin;
      morceau++;
    }
  }
  const trouves = RELATIONS.flatMap((relation) => {
    const sourcesRelation = passages.filter((p) => relation.expression.test(p.texte) || (relation.id === "trigonometrie" && relation.expression.test(p.titre)));
    return sourcesRelation.length ? [{ relation: relation.id, passages: sourcesRelation }] : [];
  });
  const definitions = definitionsDes(passages);
  const lacunes = lacunesDes(passages);
  const annees = anneesDes(passages);
  // Les phrases chinoises et japonaises portent davantage d'informations par
  // caractère. Un seuil latin de 50 les excluait à tort de la révision.
  const redactions = passages.filter((p) => p.texte.trim().length >= 50
    || (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(p.texte) && p.texte.trim().length >= 28));
  // Une phrase de cours courte mais informative reste utilisable : deux
  // tâches de lecture, pas 24 reformulations artificielles d'une seule ligne.
  const redactionsCourtes = passages.filter((p) => p.texte.trim().length >= 35
    && p.texte.trim().length < 50 && motsDeLaPhrase(p.texte).length >= 4);
  const groupes: Groupe[] = [
    ...trouves.map((t) => ({ type: "calcul" as const, relation: t.relation, passages: t.passages, nombre: VARIANTES_PAR_RELATION })),
    ...(definitions.length >= 3 ? definitions.flatMap((definition) => {
      const distracteurs = definitions.filter((d) => d !== definition && d.description !== definition.description).slice(0, 3);
      return distracteurs.length >= 2 ? [{ type: "definition" as const, definition, distracteurs, nombre: 1 }] : [];
    }) : []),
    ...lacunes.map((lacune) => ({ type: "lacune" as const, lacune, nombre: 1 })),
    ...annees.map((annee) => ({ type: "annee" as const, annee, nombre: 1 })),
    ...(redactions.length ? [{ type: "redaction" as const, passages: redactions, nombre: redactions.length * CONSIGNES.length, matiere: options.matiere ?? "" }] : []),
    ...(redactionsCourtes.length ? [{ type: "redaction" as const, passages: redactionsCourtes, nombre: redactionsCourtes.length * 2, matiere: options.matiere ?? "" }] : []),
  ];
  const capacite = groupes.reduce((total, groupe) => total + groupe.nombre, 0);
  const propositions: PropositionExercice[] = [];
  // Aucune matière n'est exclue : le profil ne fait qu'orienter les consignes.
  for (let rang = lot * limite; rang < Math.min((lot + 1) * limite, capacite); rang++) {
    const { groupe, variante } = elementAuRang(groupes, rang);
    propositions.push(construireProposition(groupe, variante));
  }
  return { propositions, passagesLus: passages.length, relationsReconnues: trouves.length, capacite };
}
