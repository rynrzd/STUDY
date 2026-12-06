/** Quatre chapitres éditoriaux complets, ajoutés après vérification de leur
 * enchaînement notions → méthodes → indices → corrections. */
import type { RessourceInformation } from "./banque-informations";
import type { ParcoursBanque } from "./banque-parcours";

export const CHAPITRES_CIBLES: readonly { fiche: RessourceInformation; parcours: ParcoursBanque }[] = [
  {
    fiche: {
      id: "maths-tech-1-suites-arithmetiques", matiere: "Mathématiques", niveau: "premiere", voie: "technologique", type: "mathematiques",
      titre: "Suites arithmétiques : prévoir une évolution régulière",
      resume: "Une suite arithmétique décrit une grandeur qui augmente ou diminue de la même quantité à chaque étape : la raison permet de calculer n'importe quel terme.",
      points: ["Identifier l'écart constant entre deux termes consécutifs.", "Utiliser la relation u(n+1) = u(n) + r.", "À partir de u(0), calculer u(n) = u(0) + n × r."],
      question: "Une suite commence à 12 et augmente de 3 à chaque rang. Combien vaut u(4) ?",
      reponse: "Avec u(0) = 12 et r = 3, on trouve u(4) = 12 + 4 × 3 = 24.",
      source: "https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt", sourceTitre: "Éduscol · Mathématiques au lycée",
    },
    parcours: {
      ressourceId: "maths-tech-1-suites-arithmetiques", motsCles: ["suite arithmétique", "raison", "évolution régulière", "récurrence", "terme général"],
      objectifs: ["Reconnaître un écart constant entre deux termes", "Calculer un terme à l'aide de la raison", "Modéliser une évolution régulière sans confondre rang et quantité"],
      parties: [
        { id: "raison", titre: "Reconnaître une évolution de raison constante", paragraphes: [
          "Une suite numérique associe un nombre à chaque rang. Dans une suite arithmétique, on ajoute toujours la même valeur r au terme précédent : u(n+1) = u(n) + r. Cette valeur est appelée la raison.",
          "Par exemple, 8, 11, 14, 17 forme une suite arithmétique de raison 3. Une raison négative produit une suite décroissante. Attention : une augmentation de 3 unités n'est pas une augmentation de 3 %.",
        ] },
        { id: "calcul", titre: "Calculer directement le terme de rang n", paragraphes: [
          "Si le premier terme est u(0), on a u(n) = u(0) + n × r. Si l'énoncé commence à u(1), la bonne formule devient u(n) = u(1) + (n − 1) × r : le nombre d'ajouts dépend du rang initial.",
          "Un abonnement coûte 40 euros au départ, puis augmente de 5 euros chaque année. En fixant u(0) = 40, le prix après quatre augmentations vaut u(4) = 40 + 4 × 5 = 60 euros. Vérifie toujours l'unité et le rang demandé.",
        ] },
      ],
      vocabulaire: [{ terme: "Rang", definition: "Position d'un terme dans la suite, notée n." }, { terme: "Raison", definition: "Écart constant entre deux termes consécutifs d'une suite arithmétique." }, { terme: "Terme général", definition: "Expression permettant de calculer un terme en fonction de son rang." }],
      exercices: [
        { id: "suit-ar-1", partieId: "raison", rubrique: "Reconnaître", niveau: "Découvrir", type: "qcm", enonce: "Quelle est la raison de la suite 4, 9, 14, 19 ?", choix: ["4", "5", "9"], bonneReponse: 1, indice: "Calcule la différence entre deux termes consécutifs.", correction: "La différence est 9 − 4 = 5, puis 14 − 9 = 5. La raison commune est donc r = 5." },
        { id: "suit-ar-2", partieId: "calcul", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "On donne u(0) = 7 et une raison de −2. Calcule u(6).", indice: "Utilise u(n) = u(0) + n × r et garde le signe négatif.", correction: "On calcule u(6) = 7 + 6 × (−2) = 7 − 12 = −5. Le résultat est négatif car la suite décroît." },
        { id: "suit-ar-3", partieId: "calcul", rubrique: "Modéliser", niveau: "Approfondir", type: "redaction", enonce: "Un club compte 120 adhérents en année 1 et en gagne 8 par an. Combien en année 5 ? Explique le nombre d'ajouts.", indice: "Entre l'année 1 et l'année 5, combien de passages annuels y a-t-il ?", correction: "Il y a quatre passages de l'année 1 à l'année 5. Le nombre d'adhérents vaut donc 120 + 4 × 8 = 152, et non 120 + 5 × 8." },
      ],
      precisionSource: "Chapitre original de mathématiques de première technologique ; les exemples et les corrections sont rédigés pour AvecStudy à partir des notions du programme Éduscol.",
    },
  },
  {
    fiche: {
      id: "maths-tech-1-derivation-taux", matiere: "Mathématiques", niveau: "premiere", voie: "toutes", type: "mathematiques",
      titre: "Dérivation : taux de variation et tangente",
      resume: "Le nombre dérivé décrit la variation instantanée d'une fonction : il se lit comme la pente de la tangente à la courbe au point étudié.",
      points: ["Calculer un taux de variation entre deux abscisses.", "Interpréter f'(a) comme coefficient directeur de la tangente.", "Dériver les fonctions simples, notamment x² et ax + b."],
      question: "Quelle est la dérivée de f(x) = x² au point x = 3 ?", reponse: "f'(x) = 2x, donc f'(3) = 6 : la tangente a une pente de 6.",
      source: "https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt", sourceTitre: "Éduscol · Mathématiques au lycée",
    },
    parcours: {
      ressourceId: "maths-tech-1-derivation-taux", motsCles: ["dérivation", "nombre dérivé", "tangente", "taux de variation", "pente"],
      objectifs: ["Calculer une variation moyenne", "Comprendre le sens graphique du nombre dérivé", "Utiliser une dérivée pour interpréter une pente"],
      parties: [
        { id: "taux", titre: "Du taux de variation à une vitesse de changement", paragraphes: [
          "Pour deux abscisses distinctes a et b, le taux de variation de f est [f(b) − f(a)]/[b − a]. Il mesure la variation moyenne de la fonction entre ces deux valeurs, comme la pente d'une droite sécante.",
          "Si f(x) = x², entre 1 et 3 le taux vaut (9 − 1)/(3 − 1) = 4. Il ne faut pas confondre cette pente moyenne sur un intervalle avec la pente de la tangente en un point précis.",
        ] },
        { id: "tangente", titre: "Lire et calculer la pente de la tangente", paragraphes: [
          "Lorsque le taux de variation tend vers une valeur finie en rapprochant b de a, cette valeur est le nombre dérivé f'(a). Graphiquement, c'est le coefficient directeur de la tangente à la courbe au point d'abscisse a.",
          "Pour f(x) = x², la dérivée est f'(x) = 2x. En x = 3, la pente vaut donc 6. Pour une fonction affine f(x) = ax + b, la dérivée est constante et égale à a, ce qui correspond à la pente de sa droite.",
        ] },
      ],
      vocabulaire: [{ terme: "Taux de variation", definition: "Rapport entre la variation des valeurs de f et celle des abscisses." }, { terme: "Nombre dérivé", definition: "Valeur de la pente instantanée au point étudié, lorsqu'elle existe." }, { terme: "Tangente", definition: "Droite qui représente localement la direction de la courbe au point considéré." }],
      exercices: [
        { id: "deriv-taux-1", partieId: "taux", rubrique: "Calculer", niveau: "Découvrir", type: "qcm", enonce: "Pour f(x) = 2x + 1, quel est le taux de variation entre 1 et 3 ?", choix: ["2", "4", "6"], bonneReponse: 0, indice: "Calcule f(3) et f(1) avant de diviser par 3 − 1.", correction: "f(3) = 7 et f(1) = 3. Le taux vaut (7 − 3)/(3 − 1) = 4/2 = 2." },
        { id: "deriv-taux-2", partieId: "tangente", rubrique: "Interpréter", niveau: "Appliquer", type: "calcul", enonce: "Si f(x) = x², calcule le coefficient directeur de la tangente en x = 4.", indice: "La dérivée de x² est 2x : remplace x par la valeur demandée.", correction: "f'(x) = 2x, donc f'(4) = 2 × 4 = 8. La pente de la tangente en x = 4 est égale à 8." },
        { id: "deriv-taux-3", partieId: "tangente", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Une courbe a une tangente horizontale en x = 2. Que peux-tu dire de f'(2) ? Est-ce suffisant pour affirmer que f a un maximum ?", indice: "Une pente horizontale vaut zéro. Une pente nulle suffit-elle à caractériser un sommet ?", correction: "Si la fonction est dérivable, f'(2) = 0. Cela ne suffit pas à démontrer un maximum : par exemple, f(x) = (x − 2)³ a une dérivée nulle en 2 sans maximum local." },
      ],
      precisionSource: "Introduction originale à la dérivation en première générale et technologique ; exemples algébriques vérifiables et référence au programme Éduscol de mathématiques. L'identifiant historique est conservé pour préserver les liens existants.",
    },
  },
  {
    fiche: {
      id: "geo-tech-t-mers-oceans", matiere: "Histoire-géographie", niveau: "terminale", voie: "technologique", type: "geographie",
      titre: "Mers et océans au cœur de la mondialisation",
      resume: "Les espaces maritimes concentrent des routes commerciales, des ressources et des enjeux stratégiques : ports et détroits rendent visibles la mondialisation et ses tensions.",
      points: ["Localiser les grandes routes et façades maritimes.", "Expliquer le rôle des ports et des détroits.", "Distinguer échanges, rivalités et protection des milieux."],
      question: "Pourquoi un détroit peut-il être un point stratégique dans les échanges mondiaux ?", reponse: "Il concentre le passage de navires et peut devenir un goulet d'étranglement pour les échanges.",
      source: "https://eduscol.education.gouv.fr/5799/programmes-et-ressources-en-histoire-geographie-voie-gt", sourceTitre: "Éduscol · Histoire-géographie, voie technologique",
    },
    parcours: {
      ressourceId: "geo-tech-t-mers-oceans", motsCles: ["mers et océans", "mondialisation maritime", "maritimisation", "détroit", "porte-conteneurs", "façade maritime"],
      objectifs: ["Expliquer la place des mers dans les échanges", "Identifier les nœuds et passages stratégiques", "Analyser les rivalités et les besoins de protection"],
      parties: [
        { id: "flux", titre: "Routes maritimes, façades et grandes plates-formes portuaires", paragraphes: [
          "Le transport maritime joue un rôle majeur dans la circulation internationale des marchandises. Les porte-conteneurs relient de grands ports, souvent intégrés à des façades maritimes où se concentrent des infrastructures, des entreprises et des réseaux terrestres.",
          "Les principales routes relient notamment l'Asie orientale, l'Europe et l'Amérique du Nord. Le canal de Suez et plusieurs détroits facilitent ou concentrent ces circulations, sans être les seuls passages possibles : une perturbation peut imposer des itinéraires plus longs.",
        ] },
        { id: "tensions", titre: "Ressources, rivalités et protection des espaces maritimes", paragraphes: [
          "Les espaces maritimes abritent des ressources halieutiques, énergétiques et minérales, ainsi que des écosystèmes fragiles. Les États cherchent à contrôler certaines zones et à sécuriser les routes ; les usages économiques peuvent entrer en conflit avec la protection des milieux.",
          "Une carte des flux doit être lue avec précaution : une route fréquentée ne signifie pas que tous les ports et littoraux bénéficient des mêmes retombées. Pour argumenter, situe les lieux, identifie les acteurs et compare plusieurs échelles d'analyse.",
        ] },
      ],
      vocabulaire: [{ terme: "Maritimisation", definition: "Importance croissante des espaces maritimes dans les échanges et les activités." }, { terme: "Façade maritime", definition: "Ensemble littoral concentrant ports et activités reliés aux échanges." }, { terme: "Détroit", definition: "Passage maritime naturel resserré entre deux terres." }],
      exercices: [
        { id: "mers-oceans-1", partieId: "flux", rubrique: "Localiser", niveau: "Découvrir", type: "qcm", enonce: "Quelle infrastructure facilite un passage maritime entre la Méditerranée et la mer Rouge ?", choix: ["Le canal de Suez", "Le canal du Midi", "Le détroit de Béring"], bonneReponse: 0, indice: "Il s'agit d'une voie artificielle située en Égypte.", correction: "Le canal de Suez relie la Méditerranée à la mer Rouge, évitant aux navires un contournement de l'Afrique." },
        { id: "mers-oceans-2", partieId: "flux", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "Pourquoi les grands ports sont-ils souvent reliés à de puissants réseaux ferroviaires et routiers ?", indice: "Que deviennent les marchandises après leur arrivée dans les terminaux à conteneurs ?", correction: "Les marchandises arrivées par bateau doivent être distribuées vers des entreprises et des consommateurs. Les réseaux terrestres prolongent les flux maritimes vers l'intérieur des territoires." },
        { id: "mers-oceans-3", partieId: "tensions", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Montre en trois phrases pourquoi les mers sont à la fois un espace de coopération et de rivalités.", indice: "Oppose les échanges internationaux aux enjeux de contrôle et de protection des ressources.", correction: "Les échanges maritimes reposent sur des routes partagées et des règles communes. Les États peuvent rivaliser pour le contrôle de certaines zones et ressources. La protection des milieux demande en parallèle une coopération internationale." },
      ],
      precisionSource: "Synthèse originale du thème 1 de géographie de terminale technologique (« Mers et océans au cœur de la mondialisation »), fondée sur les ressources officielles Éduscol ; documents de cas à choisir par l'enseignant.",
    },
  },
  {
    fiche: {
      id: "francais-1-figures-styles", matiere: "Français", niveau: "premiere", voie: "toutes", type: "methode",
      titre: "Figures de style : analyser leurs effets dans un texte",
      resume: "Reconnaître une comparaison, une métaphore ou une personnification ne suffit pas : une analyse relie le procédé au sens précis du passage étudié.",
      points: ["Identifier un procédé dans une citation courte.", "Expliquer ce qui est rapproché ou attribué.", "Relier l'effet de style au ton et à la signification du texte."],
      question: "Dans « la ville s'éveille », quel procédé reconnaît-on et pourquoi ?", reponse: "Une personnification : l'action de s'éveiller est attribuée à une ville.",
      source: "https://eduscol.education.gouv.fr/5793/programmes-et-ressources-en-francais-voie-gt", sourceTitre: "Éduscol · Français, voie générale et technologique",
    },
    parcours: {
      ressourceId: "francais-1-figures-styles", motsCles: ["figures de style", "comparaison", "métaphore", "personnification", "analyse littéraire"],
      objectifs: ["Distinguer trois procédés stylistiques courants", "Justifier une identification par les mots du texte", "Formuler une interprétation sans attribuer d'intention certaine à l'auteur"],
      parties: [
        { id: "identifier", titre: "Reconnaître les procédés de rapprochement", paragraphes: [
          "Une comparaison rapproche deux éléments grâce à un outil tel que « comme ». Une métaphore effectue un rapprochement sans cet outil explicite. Les deux procédés peuvent mettre en valeur une ressemblance, une image ou un contraste.",
          "Dans « ses yeux brillent comme des étoiles », le mot « comme » indique une comparaison. Dans « ses yeux sont des étoiles », la métaphore transforme directement l'image. Le procédé seul ne garantit pas un effet identique dans tous les textes.",
        ] },
        { id: "interpreter", titre: "Passer du repérage à une vraie interprétation", paragraphes: [
          "Une personnification attribue des comportements ou des traits humains à un objet, un lieu ou une idée. Pour commenter un procédé, cite quelques mots, nomme-le, puis explique l'effet produit dans le contexte du passage.",
          "Au lieu d'écrire « il y a une métaphore », explique ce qu'elle rapproche et en quoi elle transforme notre perception du personnage ou du paysage. Une interprétation reste une hypothèse argumentée par le texte, non une certitude sur l'intention de son auteur.",
        ] },
      ],
      vocabulaire: [{ terme: "Comparaison", definition: "Rapprochement explicite, généralement avec un outil comparatif." }, { terme: "Métaphore", definition: "Rapprochement imagé sans outil de comparaison explicite." }, { terme: "Personnification", definition: "Attribution de caractéristiques humaines à un élément non humain." }],
      exercices: [
        { id: "fig-style-1", partieId: "identifier", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Dans « le vent chante dans les arbres », quelle figure de style domine ?", choix: ["Une personnification", "Une comparaison avec « comme »", "Une énumération"], bonneReponse: 0, indice: "« Chanter » est ici une action humaine attribuée à un phénomène naturel.", correction: "La phrase personnifie le vent en lui attribuant l'action de chanter, ce qui anime le paysage." },
        { id: "fig-style-2", partieId: "identifier", rubrique: "Comparer", niveau: "Appliquer", type: "redaction", enonce: "Explique la différence de construction entre « il est rapide comme l'éclair » et « il est un éclair ».", indice: "Cherche l'outil comparatif dans la première formule puis observe son absence dans la seconde.", correction: "« Rapide comme l'éclair » est une comparaison avec l'outil « comme ». « Il est un éclair » est une métaphore, un rapprochement formulé directement." },
        { id: "fig-style-3", partieId: "interpreter", rubrique: "Interpréter", niveau: "Approfondir", type: "redaction", enonce: "Analyse en deux phrases « les maisons endormies bordaient la rue » : nomme le procédé puis propose un effet justifié.", indice: "Que suggère le participe « endormies » quand il s'applique à des maisons ?", correction: "Les maisons sont personnifiées par l'adjectif « endormies ». Cette image peut suggérer une rue silencieuse ou une atmosphère paisible ; le reste du texte permettrait de confirmer cette lecture." },
      ],
      precisionSource: "Leçon originale sur l'analyse des figures de style, utilisable en première générale ou technologique ; l'interprétation dépend toujours de l'extrait choisi et des attendus Éduscol.",
    },
  },
];
