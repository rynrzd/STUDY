export interface Exercice {
  titre: string;
  motsCles: readonly string[];
  question: string;
  choix: readonly string[];
  bonneReponse: string;
  indice: string;
  explication: string;
  /** Les aperçus publics montrent trois gestes pédagogiques distincts, sans enregistrement. */
  format?: "choix" | "numerique" | "ordre";
  mots?: readonly string[];
  figure?: "triangle" | "circuit" | "energie";
  /** Le suffixe d’un champ numérique est affiché séparément de la saisie. */
  unite?: "V" | "%";
  formule?: string;
  etiquette?: string;
  extrait?: string;
}

interface Matiere {
  titre: string;
  motsCles: readonly string[];
  exercices: readonly Exercice[];
}

export const matieres: readonly Matiere[] = [
  {
    titre: "Mathématiques",
    motsCles: ["math", "maths", "mathematiques"],
    exercices: [
      {
        titre: "Trigonométrie",
        motsCles: ["trigo", "trigonometrie", "cosinus", "sinus", "tangente", "triangle"],
        question: "Quel rapport relie le côté adjacent à l’hypoténuse ?",
        choix: ["Sinus", "Cosinus", "Tangente"],
        bonneReponse: "Cosinus",
        indice: "Regarde l’angle marqué. Le côté adjacent touche cet angle. L’hypoténuse est en face de l’angle droit.",
        explication: "Oui. Cosinus = côté adjacent ÷ hypoténuse.",
        figure: "triangle",
      },
      {
        titre: "Fonctions",
        motsCles: ["fonction", "fonctions", "affine", "affines"],
        question: "Si f(x) = 2x + 1, que vaut f(3) ?",
        format: "numerique",
        choix: [],
        bonneReponse: "7",
        indice: "Remplace x par 3, puis fais la multiplication avant l’addition.",
        explication: "Oui. f(3) = 2 × 3 + 1 = 7.",
      },
      {
        titre: "Probabilités",
        motsCles: ["proba", "probabilite", "probabilites", "hasard"],
        question: "Tu lances un dé équilibré à six faces. Quelle est la probabilité d’obtenir un nombre pair ?",
        choix: ["1/6", "1/3", "1/2"],
        bonneReponse: "1/2",
        indice: "Compte les nombres pairs parmi les six résultats possibles.",
        explication: "Oui. 2, 4 et 6 font trois résultats sur six, donc 3/6 = 1/2.",
      },
    ],
  },
  {
    titre: "Français",
    motsCles: ["francais", "litterature", "bac de francais"],
    exercices: [
      {
        titre: "Figures de style",
        motsCles: ["figure de style", "figures de style", "metaphore", "comparaison", "personnification"],
        extrait: "Cette ville est une fourmilière.",
        question: "Quelle figure de style reconnais-tu dans cette phrase ?",
        choix: ["Comparaison", "Métaphore", "Hyperbole"],
        bonneReponse: "Métaphore",
        indice: "La ville et la fourmilière sont rapprochées sans mot de comparaison comme « telle ».",
        explication: "C’est une métaphore. L’image de la fourmilière évoque l’agitation de la ville.",
      },
      {
        titre: "Argumentation",
        motsCles: ["argumentation", "argument", "arguments", "these"],
        extrait: "Il faut protéger les océans, car ils abritent des milliers d’espèces.",
        question: "Quel est l’argument utilisé pour défendre cette idée ?",
        choix: ["Il faut protéger les océans.", "Ils abritent des milliers d’espèces.", "Il faut compter les espèces."],
        bonneReponse: "Ils abritent des milliers d’espèces.",
        indice: "Regarde ce qui vient après « car ». C’est la raison donnée pour soutenir l’idée de départ.",
        explication: "La présence de milliers d’espèces est l’argument qui soutient l’idée de protéger les océans.",
      },
    ],
  },
  {
    titre: "Anglais",
    motsCles: ["anglais", "english"],
    exercices: [
      {
        titre: "L’ordre des mots",
        motsCles: ["ordre des mots", "phrase"],
        question: "Remets les mots dans l’ordre : « Elle joue au tennis tous les dimanches. »",
        format: "ordre",
        mots: ["Sunday.", "tennis", "She", "every", "plays"],
        choix: [],
        bonneReponse: "She plays tennis every Sunday.",
        indice: "Commence par le sujet, puis le verbe et son complément.",
        explication: "Oui. She est le sujet, plays le verbe et tennis son complément.",
      },
    ],
  },
  {
    titre: "Histoire-géographie",
    motsCles: ["histoire", "geo", "geographie", "histoire geo"],
    exercices: [
      {
        titre: "La Révolution française",
        motsCles: ["revolution", "revolution francaise", "bastille"],
        question: "À quelle date a eu lieu la prise de la Bastille ?",
        choix: ["14 juillet 1789", "10 août 1792", "21 janvier 1793"],
        bonneReponse: "14 juillet 1789",
        indice: "La prise de la Bastille a lieu la même année que la Déclaration des droits de l’homme et du citoyen.",
        explication: "Oui. La Bastille est prise le 14 juillet 1789, au début de la Révolution française.",
      },
    ],
  },
  {
    titre: "Physique-chimie",
    motsCles: ["physique", "chimie", "physique chimie", "pc"],
    exercices: [
      {
        titre: "Électricité",
        motsCles: ["electricite", "tension", "intensite", "loi d ohm", "resistance"],
        question: "Quelle tension mesure-t-on aux bornes de la résistance ?",
        format: "numerique",
        figure: "circuit",
        unite: "V",
        etiquette: "Électricité · Loi d’Ohm",
        choix: [],
        bonneReponse: "2",
        indice: "Utilise la loi d’Ohm : U = R × I.",
        explication: "Oui. U = 10 × 0,2 = 2 V.",
      },
      {
        titre: "Transformations chimiques",
        motsCles: ["reaction", "reactions", "transformation chimique", "equation chimique", "mole"],
        question: "Dans une équation chimique équilibrée, que conserve-t-on ?",
        choix: ["Le nombre d’atomes de chaque élément", "Le nombre de molécules", "La couleur des réactifs"],
        bonneReponse: "Le nombre d’atomes de chaque élément",
        indice: "Les atomes se réorganisent : ils ne disparaissent pas pendant la réaction.",
        explication: "Exact. On retrouve autant d’atomes de chaque élément avant et après la transformation.",
      },
    ],
  },
  {
    titre: "SVT",
    motsCles: ["svt", "biologie", "sciences de la vie", "sciences de la terre"],
    exercices: [
      {
        titre: "Génétique",
        motsCles: ["genetique", "adn", "genes", "alleles", "chromosomes"],
        question: "Quel élément porte l’information génétique dans les cellules ?",
        choix: ["L’ADN", "Le glucose", "L’eau"],
        bonneReponse: "L’ADN",
        indice: "C’est une molécule organisée en chromosomes dans le noyau de nombreuses cellules.",
        explication: "Oui. L’ADN porte l’information génétique sous forme de séquences de nucléotides.",
      },
    ],
  },
  {
    titre: "SES",
    motsCles: ["ses", "sciences economiques", "sociologie", "economie"],
    exercices: [
      {
        titre: "Marché",
        motsCles: ["marche", "offre", "demande", "prix d equilibre"],
        question: "Sur un marché, si la demande augmente alors que l’offre reste inchangée, que tend à faire le prix d’équilibre ?",
        choix: ["Augmenter", "Diminuer", "Rester toujours identique"],
        bonneReponse: "Augmenter",
        indice: "À prix inchangé, davantage d’acheteurs souhaitent acquérir le même nombre de biens.",
        explication: "Oui. Toutes choses égales par ailleurs, une hausse de la demande tend à augmenter le prix d’équilibre.",
      },
    ],
  },
  {
    titre: "Philosophie",
    motsCles: ["philosophie", "philo"],
    exercices: [
      {
        titre: "Construire une problématique",
        motsCles: ["problematique", "liberte", "conscience", "justice"],
        question: "Pour traiter « Être libre, est-ce faire tout ce que l’on veut ? », quelle question aide le mieux à problématiser ?",
        choix: ["La liberté a-t-elle besoin de limites ?", "Combien de personnes sont libres ?", "À quelle date a été inventé le mot liberté ?"],
        bonneReponse: "La liberté a-t-elle besoin de limites ?",
        indice: "Cherche une tension entre le désir individuel et la possibilité de vivre ensemble.",
        explication: "Exact. Cette question met en tension liberté, désirs et règles communes.",
      },
    ],
  },
  {
    titre: "HGGSP",
    motsCles: ["hggsp", "geopolitique", "sciences politiques"],
    exercices: [
      {
        titre: "Puissance",
        motsCles: ["puissance", "soft power", "hard power"],
        question: "Quel exemple relève principalement du soft power ?",
        choix: ["Le rayonnement culturel d’un pays", "Une intervention militaire", "Un blocus naval"],
        bonneReponse: "Le rayonnement culturel d’un pays",
        indice: "Le soft power agit par l’attraction et l’influence plutôt que par la contrainte.",
        explication: "Oui. La culture peut renforcer l’influence d’un État sans recours à la force.",
      },
    ],
  },
  {
    titre: "NSI",
    motsCles: ["nsi", "numerique et sciences informatiques", "informatique", "programmation"],
    exercices: [
      {
        titre: "Python",
        motsCles: ["python", "boucle", "variables", "algorithme"],
        question: "En Python, combien vaut len([3, 5, 8]) ?",
        format: "numerique",
        choix: [],
        bonneReponse: "3",
        indice: "La fonction len donne le nombre d’éléments dans une liste.",
        explication: "Oui. La liste contient trois éléments.",
      },
      {
        titre: "Réseaux",
        motsCles: ["reseau", "reseaux", "adresse ip", "protocole"],
        question: "Quel protocole sert notamment à identifier les machines et à acheminer des paquets sur Internet ?",
        choix: ["IP", "HTML", "CSS"],
        bonneReponse: "IP",
        indice: "Il fait partie de la suite TCP/IP.",
        explication: "Exact. Internet Protocol (IP) permet l’adressage et le routage des paquets.",
      },
    ],
  },
  {
    titre: "Sciences de l’ingénieur",
    motsCles: ["si", "sciences de l ingenieur", "ingenierie", "ingenieur"],
    exercices: [
      {
        titre: "Chaîne d’énergie",
        motsCles: ["chaine d energie", "actionneur", "moteur", "transmission"],
        question: "Dans un système automatisé, quel composant transforme souvent une énergie électrique en mouvement ?",
        choix: ["Un moteur électrique", "Un capteur de température", "Un interrupteur"],
        bonneReponse: "Un moteur électrique",
        indice: "Il s’agit d’un actionneur, et non d’un élément qui mesure une grandeur.",
        explication: "Oui. Le moteur électrique est un actionneur qui convertit l’énergie électrique en énergie mécanique.",
      },
    ],
  },
  {
    titre: "STI2D",
    motsCles: ["sti2d", "innovation technologique", "developpement durable"],
    exercices: [
      {
        titre: "Rendement énergétique",
        motsCles: ["rendement", "energie utile", "energie recue"],
        question: "Quel est le rendement de ce dispositif ?",
        format: "numerique",
        figure: "energie",
        unite: "%",
        formule: "Rendement = énergie utile ÷ énergie reçue × 100",
        etiquette: "Énergie · Rendement",
        choix: [],
        bonneReponse: "80",
        indice: "Rendement = énergie utile ÷ énergie reçue × 100.",
        explication: "Exact. 80 ÷ 100 × 100 = 80 %.",
      },
      {
        titre: "Capteurs",
        motsCles: ["capteur", "capteurs", "acquisition", "chaine d information"],
        question: "Dans une chaîne d’information, quel est le rôle principal d’un capteur ?",
        choix: ["Acquérir une grandeur physique", "Fournir directement le mouvement", "Stocker toute l’énergie du système"],
        bonneReponse: "Acquérir une grandeur physique",
        indice: "Un capteur transforme une mesure en information exploitable.",
        explication: "Oui. Il mesure une grandeur, par exemple une température ou une distance.",
      },
    ],
  },
  {
    titre: "Espagnol",
    motsCles: ["espagnol", "espanol", "espana", "spanish"],
    exercices: [
      {
        titre: "Présent de l’indicatif",
        motsCles: ["presente", "presente de indicativo", "hablar"],
        question: "Complète « Nosotros ___ español. »",
        choix: ["hablamos", "hablan", "hablo"],
        bonneReponse: "hablamos",
        indice: "Le sujet « nosotros » correspond à « nous ».",
        explication: "¡Exacto! « Nosotros hablamos español » signifie « Nous parlons espagnol ».",
      },
    ],
  },
  {
    titre: "Allemand",
    motsCles: ["allemand", "deutsch", "german"],
    exercices: [
      {
        titre: "Conjugaison",
        motsCles: ["sein", "verbes allemands", "konjugation"],
        question: "Complète « Ich ___ Schüler. » avec le verbe sein (être).",
        choix: ["bin", "bist", "ist"],
        bonneReponse: "bin",
        indice: "À la première personne du singulier, sein est irrégulier.",
        explication: "Richtig! « Ich bin Schüler » signifie « Je suis élève ».",
      },
    ],
  },
  {
    titre: "STMG",
    motsCles: ["stmg", "management", "gestion", "mercatique"],
    exercices: [
      {
        titre: "Coûts",
        motsCles: ["cout", "couts", "charges fixes", "charges variables"],
        question: "Un loyer de magasin inchangé quel que soit le nombre de ventes est généralement une…",
        choix: ["Charge fixe", "Charge variable", "Recette"],
        bonneReponse: "Charge fixe",
        indice: "Le montant ne dépend pas directement du volume vendu.",
        explication: "Oui. Un loyer est généralement considéré comme une charge fixe sur la période étudiée.",
      },
    ],
  },
  {
    titre: "Enseignement scientifique",
    motsCles: ["enseignement scientifique", "science commune", "tronc commun scientifique"],
    exercices: [
      {
        titre: "Climat",
        motsCles: ["climat", "effet de serre", "gaz a effet de serre"],
        question: "Quel gaz contribue à l’effet de serre et augmente avec la combustion des énergies fossiles ?",
        choix: ["Le dioxyde de carbone (CO₂)", "Le dioxygène (O₂)", "Le diazote (N₂)"],
        bonneReponse: "Le dioxyde de carbone (CO₂)",
        indice: "Sa formule chimique est CO₂.",
        explication: "Exact. Le CO₂ émis par les activités humaines renforce l’effet de serre.",
      },
    ],
  },
  {
    titre: "Humanités, littérature et philosophie",
    motsCles: ["hlp", "humanites", "humanites litterature et philosophie"],
    exercices: [
      {
        titre: "Rhétorique",
        motsCles: ["rhetorique", "persuasion", "convaincre"],
        question: "Quel procédé consiste à poser une question sans attendre de réponse ?",
        choix: ["La question rhétorique", "La litote", "L’ellipse temporelle"],
        bonneReponse: "La question rhétorique",
        indice: "L’interrogation sert ici à faire réfléchir ou à convaincre.",
        explication: "Oui. La question rhétorique oriente la réflexion du destinataire sans demander de réponse réelle.",
      },
    ],
  },
  {
    titre: "EMC",
    motsCles: ["emc", "enseignement moral et civique", "citoyennete"],
    exercices: [
      {
        titre: "Institutions",
        motsCles: ["institutions", "separation des pouvoirs", "republique"],
        question: "Quel pouvoir est chargé de voter la loi en France ?",
        choix: ["Le pouvoir législatif", "Le pouvoir exécutif", "Le pouvoir judiciaire"],
        bonneReponse: "Le pouvoir législatif",
        indice: "Pense au rôle du Parlement, composé de l’Assemblée nationale et du Sénat.",
        explication: "Oui. En France, le Parlement exerce le pouvoir législatif et vote les lois.",
      },
    ],
  },
];

export function motsDe(texte: string) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .match(/[a-z0-9]+/g)
    ?.join(" ") ?? "";
}

export function trouverMatiere(recherche: string): { matiere: Matiere; exercice: Exercice; rechercheMatiere?: true } | undefined {
  const mots = ` ${motsDe(recherche)} `;
  const correspond = (mot: string) => mots.includes(` ${mot} `);
  // Une matière nommée borne la recherche. Son intitulé complet prime
  // sur un mot partagé, comme « littérature » dans le titre de HLP.
  let matiereDemandee: Matiere | undefined;
  let meilleureLongueur = 0;
  for (const matiere of matieres) {
    for (const alias of [motsDe(matiere.titre), ...matiere.motsCles]) {
      if ((alias === "si" || alias === "ses") && mots.trim() !== alias &&
          !recherche.split(/[^A-Za-z]+/).includes(alias.toUpperCase())) continue;
      if (alias.length > meilleureLongueur && correspond(alias)) {
        matiereDemandee = matiere;
        meilleureLongueur = alias.length;
      }
    }
  }
  for (const matiere of matiereDemandee ? [matiereDemandee] : matieres) {
    const exercice = matiere.exercices.find((item) => item.motsCles.some(correspond));
    if (exercice) return { matiere, exercice };
  }
  return matiereDemandee
    ? { matiere: matiereDemandee, exercice: matiereDemandee.exercices[0]!, rechercheMatiere: true }
    : undefined;
}

/** Accepte la virgule française et les écritures décimales équivalentes. */
export function corrigerExercice(exercice: Exercice, reponse: string) {
  if (exercice.format !== "numerique") return reponse === exercice.bonneReponse;
  const texte = reponse.trim().replace(/\s/g, "").replace(",", ".");
  const sansUnite = exercice.unite
    ? texte.replace(exercice.unite === "%" ? /%$/ : /V$/i, "")
    : texte;
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(sansUnite)) return false;
  return Number(sansUnite) === Number(exercice.bonneReponse);
}
