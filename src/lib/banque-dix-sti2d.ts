import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_STI2D = lotEditorial({"matiere":"STI2D","voie":"technologique","serie":"STI2D","type":"technologie","source":"https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d","sourceTitre":"Éduscol · STI2D"}, [
  [
    "sti2d-1-lois-kirchhoff",
    "premiere",
    "Circuits électriques : tension, intensité et loi des mailles",
    [
      "loi des mailles",
      "circuit série",
      "tension électrique",
      "Kirchhoff"
    ],
    [
      "Identifier les tensions orientées",
      "Appliquer la loi des mailles",
      "Contrôler les mesures"
    ],
    [
      [
        "Grandeurs et conventions",
        "La tension mesure une différence de potentiel entre deux points. Dans un circuit série, l'intensité est identique dans tous les dipôles en régime établi.",
        "Pour une source de 12 V et deux résistances en série, le courant traverse successivement les deux résistances ; les tensions aux bornes peuvent être différentes."
      ],
      [
        "Bilan des tensions",
        "Dans une maille fermée, la somme algébrique des tensions orientées est nulle. Avec une source et deux récepteurs orientés de manière cohérente, U_source = U_1 + U_2.",
        "Si la source fournit 12 V et que la première résistance reçoit 4 V, la seconde reçoit 8 V dans ce modèle."
      ],
      [
        "Mesurer sans modifier le circuit",
        "Le voltmètre se branche en dérivation aux bornes du dipôle ; l'ampèremètre se place en série. Les calibres et les bornes du multimètre doivent correspondre à la mesure.",
        "Une mesure de 4,1 V et 7,8 V donne une somme de 11,9 V : l'écart de 0,1 V invite à examiner la précision des appareils et les connexions."
      ]
    ],
    [
      [
        "Maille",
        "Chemin fermé dans un circuit."
      ],
      [
        "Tension",
        "Différence de potentiel exprimée en volts."
      ],
      [
        "Intensité",
        "Débit de charge exprimé en ampères."
      ]
    ],
    [
      [
        "Une source de 9 V alimente deux dipôles en série. Le premier reçoit 3 V. Calcule la tension du second.",
        "Écris la somme des tensions des récepteurs.",
        "U_2 = 9 − 3 = 6 V, en appliquant la loi des mailles.",
        "calcul"
      ],
      [
        "Deux résistances de 100 Ω et 200 Ω sont en série sous 6 V. Détermine le courant et les deux tensions.",
        "Additionne les résistances, puis utilise U = RI.",
        "R = 300 Ω ; I = 6/300 = 0,020 A. U_1 = 2 V et U_2 = 4 V ; leur somme vaut 6 V.",
        "calcul"
      ],
      [
        "Un élève mesure le courant en plaçant l'ampèremètre en parallèle sur la source. Explique le problème et la correction.",
        "Compare le branchement des deux instruments.",
        "L'ampèremètre a une faible résistance interne ; ce branchement peut provoquer un court-circuit. Couper l'alimentation et insérer l'appareil en série avec le récepteur, sous contrôle du professeur."
      ]
    ]
  ],
  [
    "sti2d-1-puissance-mecanique-translation",
    "premiere",
    "Travail mécanique : force, déplacement et puissance",
    [
      "travail mécanique",
      "force déplacement",
      "puissance mécanique translation",
      "joule"
    ],
    [
      "Calculer un travail de force constante",
      "Relier travail et puissance moyenne",
      "Identifier les hypothèses du modèle"
    ],
    [
      [
        "Travail d'une force",
        "Le travail d'une force constante sur un déplacement rectiligne est W = F d cos θ, où θ est l'angle entre force et déplacement. Il s'exprime en joules.",
        "Une force de 20 N dans le sens d'un déplacement de 3 m fournit un travail de 60 J : le cosinus de zéro vaut 1."
      ],
      [
        "Puissance moyenne",
        "La puissance moyenne est le travail divisé par la durée : P = W/Δt. Une même énergie transférée plus rapidement correspond à une puissance plus élevée.",
        "Un moteur fournissant 60 J en 2 s développe en moyenne 30 W pendant cette phase ; sur 4 s, la même énergie donnerait 15 W."
      ],
      [
        "Interpréter les signes et les pertes",
        "Une force opposée au déplacement fournit un travail négatif : le frottement retire de l'énergie mécanique. Une force perpendiculaire au déplacement ne fournit aucun travail dans ce modèle.",
        "Pour lever une charge de poids 100 N sur 2 m à vitesse constante, le travail utile est 200 J ; un système réel consomme davantage à cause des pertes."
      ]
    ],
    [
      [
        "Travail",
        "Énergie transférée par une force lors d'un déplacement."
      ],
      [
        "Joule",
        "Unité d'énergie et de travail."
      ],
      [
        "Puissance moyenne",
        "Travail ou énergie transférée par unité de temps."
      ]
    ],
    [
      [
        "Une force de 35 N agit dans le sens d'un déplacement de 4 m. Calcule son travail.",
        "L'angle entre force et déplacement vaut zéro.",
        "W = 35 × 4 = 140 J. La force est parallèle au déplacement, donc le facteur cosinus vaut 1.",
        "calcul"
      ],
      [
        "Un treuil effectue 900 J de travail en 6 s. Calcule la puissance moyenne.",
        "Divise le travail par la durée.",
        "P = 900/6 = 150 W. La puissance moyenne décrit le débit de transfert de cette énergie.",
        "calcul"
      ],
      [
        "Une charge de 200 N monte de 3 m en 5 s ; le moteur reçoit 800 J. Calcule le rendement et la puissance utile.",
        "Calcule d'abord le travail de levage.",
        "W = 200 × 3 = 600 J ; η = 600/800 = 75 % ; P utile = 600/5 = 120 W.",
        "calcul"
      ]
    ]
  ],
  [
    "sti2d-1-cahier-charges",
    "premiere",
    "Cahier des charges : besoins, exigences et validation",
    [
      "cahier des charges fonctionnel",
      "exigence mesurable",
      "critère niveau",
      "validation technique"
    ],
    [
      "Distinguer besoin et solution",
      "Formuler une exigence mesurable",
      "Construire un protocole de validation"
    ],
    [
      [
        "Du besoin à la fonction",
        "Un besoin exprime un service attendu par un utilisateur ; une fonction décrit ce que le système doit réaliser sans imposer immédiatement un choix technique.",
        "Pour un dispositif d'éclairage, le besoin est de disposer de lumière suffisante ; une LED est une solution, pas le besoin lui-même."
      ],
      [
        "Critères et niveaux",
        "Une exigence devient vérifiable lorsqu'elle associe une grandeur, un niveau attendu et des conditions de mesure. Les contraintes portent aussi sur le coût, l'environnement ou la sécurité.",
        "Une autonomie minimale de 8 h sous un profil d'utilisation défini est plus vérifiable que l'expression vague « longue autonomie »."
      ],
      [
        "Validation par les preuves",
        "Un essai doit reproduire les conditions annoncées, mesurer une grandeur adaptée et comparer le résultat au seuil. Les incertitudes et cas limites doivent être documentés.",
        "Si un prototype fonctionne 7,8 h pour une exigence minimale de 8 h, il ne satisfait pas le seuil selon la mesure brute ; on examine ensuite l'incertitude et les améliorations."
      ]
    ],
    [
      [
        "Besoin",
        "Service ou résultat attendu par l'utilisateur."
      ],
      [
        "Critère",
        "Grandeur ou propriété permettant une évaluation."
      ],
      [
        "Validation",
        "Vérification d'une solution au regard du besoin."
      ]
    ],
    [
      [
        "Reformule « utiliser un moteur électrique » en besoin pour une porte automatique.",
        "Décris le service sans choisir le composant.",
        "Permettre à l'utilisateur d'ouvrir et fermer la porte automatiquement, selon les conditions de fonctionnement définies."
      ],
      [
        "Un appareil doit peser moins de 800 g. Trois prototypes pèsent 720, 800 et 850 g. Lesquels satisfont le critère ?",
        "Observe le mot strictement implicite dans moins de.",
        "Seul le prototype de 720 g satisfait le seuil strict. 800 g est égal à la limite ; 850 g la dépasse."
      ],
      [
        "Propose un essai pour vérifier une autonomie de 8 h d'une lampe nomade.",
        "Fixe les conditions, la mesure et le seuil.",
        "Charger la batterie, régler la lampe au niveau lumineux spécifié, démarrer un chronomètre et mesurer le temps jusqu'au seuil lumineux défini. Répéter si nécessaire et comparer à 8 h."
      ]
    ]
  ],
  [
    "sti2d-1-capteur-calibration",
    "premiere",
    "Capteurs : étalonnage, sensibilité et erreur de mesure",
    [
      "étalonnage capteur",
      "sensibilité capteur",
      "erreur de mesure",
      "courbe de calibration"
    ],
    [
      "Lire une courbe d'étalonnage",
      "Calculer une sensibilité",
      "Évaluer l'écart entre la mesure d'un capteur étalonné et une valeur de référence"
    ],
    [
      [
        "Grandeur et signal",
        "Un capteur transforme une grandeur physique en un signal exploitable. L'étalonnage relie les indications du capteur à des valeurs de référence connues.",
        "Un capteur de température peut fournir une tension qui augmente avec la température ; une courbe relie les volts aux degrés Celsius."
      ],
      [
        "Sensibilité et modèle affine",
        "Pour une relation approximativement affine S = aX + b, la sensibilité a est la variation du signal divisée par celle de la grandeur. Le terme b représente le signal pour X = 0 selon le modèle.",
        "Si la tension passe de 1 V à 3 V lorsque la température passe de 20 °C à 60 °C, la sensibilité vaut 0,05 V/°C."
      ],
      [
        "Écarts et limites",
        "L'écart à la référence se calcule en soustrayant la valeur de référence à la mesure. L'exactitude dépend aussi de la répétabilité, de la résolution et des conditions d'utilisation.",
        "Une température mesurée à 31 °C pour une référence de 30 °C présente un écart de +1 °C ; plusieurs mesures permettent d'examiner sa stabilité."
      ]
    ],
    [
      [
        "Étalonnage",
        "Comparaison d'indications à des références."
      ],
      [
        "Sensibilité",
        "Variation du signal par variation de la grandeur."
      ],
      [
        "Répétabilité",
        "Proximité de mesures répétées dans des conditions identiques."
      ]
    ],
    [
      [
        "Un capteur donne 1 V à 10 °C et 2 V à 30 °C. Calcule sa sensibilité moyenne.",
        "Divise la variation de tension par celle de température.",
        "a = (2−1)/(30−10) = 0,05 V/°C : une hausse de 1 °C augmente le signal de 0,05 V dans ce modèle.",
        "calcul"
      ],
      [
        "Avec S = 0,05T + 0,5, détermine T si S = 2 V.",
        "Isole T avant de calculer.",
        "T = (2−0,5)/0,05 = 30 °C. On soustrait d'abord le signal à température nulle, puis on divise par la sensibilité.",
        "calcul"
      ],
      [
        "Un capteur indique toujours 2 °C de plus que la référence, avec très peu de dispersion. Explique ce constat.",
        "Distingue répétabilité et exactitude.",
        "La répétabilité peut être bonne, mais il existe un décalage systématique de +2 °C. Un étalonnage permet de caractériser ce biais ; il faut vérifier sa constance avant toute correction."
      ]
    ]
  ],
  [
    "sti2d-t-reseau-fonctionnel",
    "terminale",
    "Architecture fonctionnelle : blocs, flux et interfaces",
    [
      "architecture fonctionnelle",
      "diagramme de blocs",
      "flux matière énergie information",
      "interface système"
    ],
    [
      "Identifier les fonctions d'un système",
      "Distinguer les types de flux",
      "Vérifier la cohérence des interfaces"
    ],
    [
      [
        "Décomposer un système",
        "Un système technique peut être représenté par des blocs associés à des fonctions. Une frontière distingue ce qui appartient au système et ce qui relève de son environnement.",
        "Dans une ventilation automatisée, les blocs peuvent acquérir la température, décider d'une consigne et déplacer l'air."
      ],
      [
        "Suivre les flux",
        "Les flux de matière correspondent aux substances déplacées, les flux énergétiques alimentent les actions et les flux informationnels transmettent mesures et commandes. Un bloc peut recevoir plusieurs types de flux.",
        "Le capteur transmet une mesure au contrôleur ; l'alimentation fournit l'énergie au ventilateur ; l'air traversant le conduit constitue un flux de matière."
      ],
      [
        "Vérifier les interfaces",
        "Une interface doit préciser les grandeurs échangées, leur format, leurs unités et leurs conditions. Une incohérence entre deux blocs peut empêcher le fonctionnement malgré des composants individuellement adaptés.",
        "Un contrôleur attendant des températures en degrés Celsius ne doit pas interpréter directement une valeur brute en millivolts sans conversion et étalonnage."
      ]
    ],
    [
      [
        "Bloc fonctionnel",
        "Élément représentant une fonction dans un modèle."
      ],
      [
        "Flux",
        "Échange de matière, énergie ou information."
      ],
      [
        "Interface",
        "Frontière d'échange entre deux éléments."
      ]
    ],
    [
      [
        "Dans une porte automatique, classe le signal du capteur et l'électricité du moteur selon leur type de flux.",
        "Demande-toi ce qui transporte une mesure et ce qui fournit de l'énergie.",
        "Le signal du capteur est informationnel ; l'électricité qui alimente le moteur est énergétique."
      ],
      [
        "Décris trois blocs et leurs échanges dans un arrosage automatique.",
        "Pars de la mesure de l'humidité jusqu'à l'action.",
        "Capteur : humidité vers contrôleur ; contrôleur : commande vers électrovanne ; électrovanne : régulation du flux d'eau, avec alimentation énergétique."
      ],
      [
        "Deux capteurs envoient la température, l'un en degrés Celsius et l'autre en kelvins. Quel risque existe et comment le prévenir ?",
        "Compare les unités avant de fusionner les données.",
        "Une confusion peut fausser les seuils de commande. Documenter l'unité de l'interface et convertir selon T(K)=T(°C)+273,15 avant comparaison ; tester les cas limites."
      ]
    ]
  ]
]);
