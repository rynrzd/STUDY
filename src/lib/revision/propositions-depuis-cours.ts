/**
 * Propositions vérifiables à partir des supports d'une séance.
 *
 * Aucun service externe ni modèle génératif : nous reconnaissons des relations
 * mathématiques connues seulement si la source les évoque, puis construisons
 * des variantes dont la correction est calculée. Le professeur relit et
 * publie lui-même chaque proposition. Les questions rédigées ne sont pas
 * présentées comme auto-corrigées.
 */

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
}

type Relation = "ohm" | "puissance" | "rendement" | "periode" | "vitesse" | "pythagore";

const RELATIONS: readonly { id: Relation; expression: RegExp }[] = [
  { id: "ohm", expression: /(?:loi\s+d['’\s]*ohm|u\s*=\s*r\s*[×*x·]\s*i)/iu },
  { id: "puissance", expression: /(?:p\s*=\s*u\s*[×*x·]\s*i|puissance\s+[ée]lectrique)/iu },
  { id: "rendement", expression: /(?:rendement\s+[ée]nerg[ée]tique|[ée]nergie\s+utile\s*[/÷]\s*[ée]nergie\s+re[çc]ue|rendement\s*=)/iu },
  { id: "periode", expression: /(?:t\s*=\s*1\s*[/÷]\s*f|p[ée]riode\s+et\s+fr[ée]quence)/iu },
  { id: "vitesse", expression: /(?:v\s*=\s*d\s*[/÷]\s*t|vitesse\s*=\s*distance\s*[/÷]\s*(?:temps|dur[ée]e))/iu },
  { id: "pythagore", expression: /(?:pythagore|a\s*[²^2]+\s*\+\s*b\s*[²^2]+\s*=\s*c\s*[²^2]+)/iu },
];

const borne = (valeur: number, mini: number, maxi: number) => Math.max(mini, Math.min(maxi, valeur));
const nombre = (valeur: number) => String(Number(valeur.toFixed(5))).replace(".", ",");

function sourceDe(passage: PassagePourExercice): string {
  return [passage.titre.trim(), passage.origine?.trim()].filter(Boolean).join(" · ").slice(0, 180);
}

function proposerCalcul(relation: Relation, passage: PassagePourExercice, indice: number, lot: number): PropositionExercice {
  const variante = lot * 7 + indice;
  let enonce: string;
  let resultat: number;
  let indiceCalcul: string;
  let calcul: string;
  let tolerance = "0";

  switch (relation) {
    case "ohm": {
      const resistance = 5 * (2 + (variante * 7) % 19);
      const intensite = (2 + (variante * 3) % 13) / 10;
      resultat = resistance * intensite;
      enonce = `Une résistance de ${resistance} Ω est parcourue par un courant de ${nombre(intensite)} A. Quelle tension U mesure-t-on en volts ?`;
      indiceCalcul = "Applique la loi d’Ohm : U = R × I.";
      calcul = `U = ${resistance} × ${nombre(intensite)} = ${nombre(resultat)} V.`;
      break;
    }
    case "puissance": {
      const tension = 5 * (2 + (variante * 5) % 23);
      const intensite = (1 + (variante * 7) % 16) / 10;
      resultat = tension * intensite;
      enonce = `Un appareil fonctionne sous ${tension} V et consomme ${nombre(intensite)} A. Calcule sa puissance électrique en watts.`;
      indiceCalcul = "Utilise P = U × I.";
      calcul = `P = ${tension} × ${nombre(intensite)} = ${nombre(resultat)} W.`;
      break;
    }
    case "rendement": {
      const recue = 100 * (1 + (variante * 3) % 9);
      const pourcentage = 50 + 5 * ((variante * 7) % 10);
      const utile = recue * pourcentage / 100;
      resultat = pourcentage;
      enonce = `Un dispositif reçoit ${recue} J et fournit ${nombre(utile)} J utiles. Quel est son rendement en % ?`;
      indiceCalcul = "Rendement = énergie utile ÷ énergie reçue × 100.";
      calcul = `η = ${nombre(utile)} ÷ ${recue} × 100 = ${nombre(resultat)} %.`;
      break;
    }
    case "periode": {
      const frequences = [10, 20, 25, 40, 50, 100, 125, 200];
      const frequence = frequences[variante % frequences.length]!;
      resultat = 1 / frequence;
      enonce = `Un signal a une fréquence de ${frequence} Hz. Quelle est sa période T en secondes ?`;
      indiceCalcul = "T = 1 ÷ f, en secondes quand f est en hertz.";
      calcul = `T = 1 ÷ ${frequence} = ${nombre(resultat)} s.`;
      tolerance = "0,00001";
      break;
    }
    case "vitesse": {
      const duree = 2 + (variante * 3) % 15;
      const vitesse = 2 + (variante * 7) % 23;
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
      const facteur = 1 + (Math.floor(variante / triples.length) % 8);
      resultat = c * facteur;
      enonce = `Un triangle rectangle a deux côtés de l’angle droit de ${a * facteur} cm et ${b * facteur} cm. Calcule la longueur de l’hypoténuse en cm.`;
      indiceCalcul = "Théorème de Pythagore : c² = a² + b².";
      calcul = `c = √(${a * facteur}² + ${b * facteur}²) = ${nombre(resultat)} cm.`;
      break;
    }
  }

  return {
    id: `${relation}-${lot}-${indice}-${sourceDe(passage)}`,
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

function definitionsDes(passages: readonly PassagePourExercice[]): Definition[] {
  const resultats: Definition[] = [];
  for (const passage of passages) {
    const lignes = passage.texte.split(/\n/u).slice(0, 30);
    for (const ligne of lignes) {
      const match = /^\s*([\p{L}][\p{L}\s’'()\-]{2,48})\s*:\s*(.{12,230})\s*$/iu.exec(ligne);
      if (!match) continue;
      const terme = match[1]!.trim();
      const description = match[2]!.trim();
      if (/^(?:d[ée]finition|exemple|attention|remarque|correction)$/iu.test(terme)) continue;
      if (!resultats.some((d) => d.terme.toLocaleLowerCase("fr") === terme.toLocaleLowerCase("fr"))) {
        resultats.push({ terme, description, passage });
      }
    }
  }
  return resultats;
}

/**
 * Produit des brouillons de questions à relire, pas des devoirs publiés.
 * Le numéro de lot offre d'autres variantes sans hasard ni coût d'API.
 */
export function proposerExercicesDepuisCours(
  sources: readonly PassagePourExercice[],
  options: { lot?: number; limite?: number } = {},
): LotPropositions {
  const lot = borne(Number.isInteger(options.lot) ? options.lot! : 0, 0, 999);
  const limite = borne(Number.isInteger(options.limite) ? options.limite! : 10, 1, 24);
  const vus = new Set<string>();
  const passages = sources.filter((p) => {
    if (p.texte.trim().length < 20 || p.texte.length > 12_000) return false;
    const empreinte = `${p.titre}\n${p.texte.trim()}`;
    if (vus.has(empreinte)) return false;
    vus.add(empreinte);
    return true;
  }).slice(0, 120);
  const trouves = RELATIONS.flatMap((relation) => {
    const passage = passages.find((p) => relation.expression.test(p.texte));
    return passage ? [{ relation: relation.id, passage }] : [];
  });
  const definitions = definitionsDes(passages);
  const propositions: PropositionExercice[] = [];

  // D'abord une question de chaque relation, puis des variantes différentes.
  const placesRedigees = Math.min(3, passages.filter((p) => p.texte.trim().length >= 50).length);
  for (let i = 0; i < 64 && propositions.length < limite - placesRedigees; i++) {
    for (const trouve of trouves) {
      if (propositions.length >= limite - placesRedigees) break;
      propositions.push(proposerCalcul(trouve.relation, trouve.passage, i, lot));
    }
    if (i === 0 && definitions.length >= 3) {
      for (const [position, definition] of definitions.slice(0, 3).entries()) {
        if (propositions.length >= limite) break;
        const distracteurs = definitions.filter((d) => d !== definition && d.description !== definition.description).slice(0, 3);
        if (distracteurs.length < 2) continue;
        const choix = [definition.description, ...distracteurs.map((d) => d.description)];
        const rotation = (lot + position) % choix.length;
        const tournes = [...choix.slice(rotation), ...choix.slice(0, rotation)];
        propositions.push({
          id: `definition-${position}-${lot}`, kind: "qcm",
          enonce: `Quelle définition du cours correspond à « ${definition.terme} » ?`,
          choix: tournes, bonne: String(tournes.indexOf(definition.description) + 1), tolerance: "0",
          indice: `Recherche le terme « ${definition.terme} » dans la séance.`,
          explication: `D’après « ${sourceDe(definition.passage)} » : ${definition.terme} : ${definition.description}`.slice(0, 4000),
          source: sourceDe(definition.passage), extrait: `${definition.terme} : ${definition.description}`,
        });
      }
    }
  }

  // Toutes les matières peuvent proposer une question d'explication. Elle
  // reste à corriger humainement : on ne prétend pas noter un texte libre.
  for (const [position, passage] of passages.entries()) {
    if (propositions.length >= limite) break;
    if (position > 10) break;
    if (passage.texte.trim().length < 50) continue;
    const extrait = passage.texte.trim().slice(0, 280);
    propositions.push({
      id: `explication-${position}-${lot}`, kind: "texte",
      enonce: `Explique avec tes mots l'idée principale du passage « ${sourceDe(passage)} ». Donne un exemple si tu peux.`,
      choix: [], bonne: "", tolerance: "0",
      indice: "Relis le passage du cours et repère les mots importants.",
      explication: `Éléments de référence du cours (à vérifier par le professeur) : ${extrait}`,
      source: sourceDe(passage), extrait,
    });
  }

  return { propositions, passagesLus: passages.length, relationsReconnues: trouves.length };
}
