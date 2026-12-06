import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_TECH = lotEditorial({"matiere":"Technologie","voie":"toutes","type":"technologie","source":"https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d","sourceTitre":"Éduscol · Technologie"}, [
  [
    "tech-energie-alimentation",
    "tous",
    "Alimentation des systèmes techniques : sources, conversion et consommation",
    [
      "alimentation électrique",
      "source énergie",
      "consommation système"
    ],
    [
      "Identifier une source d'énergie",
      "Calculer une consommation",
      "Choisir une alimentation adaptée"
    ],
    [
      [
        "Distinguer source et convertisseur",
        "Une source fournit de l'énergie au système. Un convertisseur adapte la forme ou les caractéristiques de cette énergie aux besoins d'un composant, par exemple sa tension électrique.",
        "Une batterie peut alimenter un appareil nécessitant une tension différente de celle de ses bornes. Le convertisseur doit être compatible avec les besoins et les limites des équipements."
      ],
      [
        "Énergie nécessaire au fonctionnement",
        "Pour une puissance moyenne P en watts pendant une durée t en heures, l'énergie consommée vaut E=P×t en Wh. Si la puissance varie, on additionne les consommations des phases.",
        "Un système consommant 8 W durant trois heures utilise 24 Wh. Une batterie doit fournir une énergie suffisante en tenant compte des conditions réelles et des pertes."
      ]
    ],
    [
      [
        "Source",
        "élément fournissant de l'énergie"
      ],
      [
        "Convertisseur",
        "élément adaptant l'énergie"
      ],
      [
        "Wh",
        "énergie correspondant à 1 W pendant une heure"
      ]
    ],
    [
      [
        "Un appareil consomme 5 W durant 4 h. Calcule l'énergie nécessaire.",
        "Multiplie la puissance par la durée en heures.",
        "E=5×4=20 Wh, pour une puissance constante pendant cette durée.",
        "calcul"
      ],
      [
        "Un objet consomme 2 W durant 6 h puis 10 W durant 1 h. Calcule son énergie totale.",
        "Calcule chaque phase puis additionne les résultats.",
        "E=2×6+10×1=22 Wh pour les deux phases de fonctionnement.",
        "calcul"
      ],
      [
        "Pourquoi une batterie annoncée à 22 Wh ne garantit-elle pas exactement 22 Wh utiles au récepteur ?",
        "Examine les pertes et les conditions de décharge.",
        "La conversion, les limites de décharge, la température et le vieillissement peuvent réduire l'énergie réellement disponible. Il faut vérifier les conditions d'utilisation et les besoins."
      ]
    ]
  ],
  [
    "tech-dessin-vues",
    "tous",
    "Dessin technique : vues, coupes et dimensions",
    [
      "dessin technique",
      "projection orthogonale",
      "vue en coupe"
    ],
    [
      "Identifier les vues d'une pièce",
      "Interpréter une coupe",
      "Lire les dimensions sans confusion"
    ],
    [
      [
        "Représenter une pièce en plusieurs vues",
        "Les vues orthogonales représentent une pièce selon des directions d'observation définies. Une vue de face, de dessus ou de côté fournit des informations complémentaires sur sa géométrie.",
        "Une pièce possédant un trou traversant peut présenter un cercle dans une vue et des contours cachés dans une autre. Il faut associer les vues selon la convention de projection utilisée."
      ],
      [
        "Montrer une géométrie intérieure",
        "Une vue en coupe représente les éléments traversés par un plan de coupe pour rendre certaines formes internes plus lisibles. Les conventions indiquent notamment les surfaces coupées.",
        "Une pièce creuse peut être difficile à comprendre à partir de son seul contour extérieur. Une coupe permet de distinguer la paroi et la cavité sans supposer que la pièce est pleine."
      ]
    ],
    [
      [
        "Projection orthogonale",
        "représentation selon une direction perpendiculaire au plan"
      ],
      [
        "Coupe",
        "représentation associée à un plan de section"
      ],
      [
        "Cote",
        "indication dimensionnelle d'une pièce"
      ]
    ],
    [
      [
        "Pourquoi deux vues d'une pièce peuvent-elles être nécessaires pour comprendre sa forme ?",
        "Une vue ne montre pas toutes les dimensions et formes.",
        "Chaque direction révèle des informations différentes. Croiser les vues aide à distinguer profondeur, hauteur, largeur et particularités géométriques."
      ],
      [
        "Quel intérêt présente une vue en coupe pour un boîtier contenant une cavité ?",
        "Compare le contour extérieur et la géométrie intérieure.",
        "La coupe montre la disposition de la cavité et l'épaisseur des parois selon le plan choisi, ce qui facilite la compréhension des formes internes."
      ],
      [
        "Une vue imprimée a été agrandie et une cote indique 25 mm. Quelle information privilégier pour fabriquer la pièce ?",
        "La dimension écrite ne change pas avec l'impression.",
        "Il faut privilégier la cote de 25 mm selon les conventions du dessin et signaler toute incohérence. Mesurer le dessin agrandi peut fournir une dimension erronée."
      ]
    ]
  ],
  [
    "tech-signaux-capteurs",
    "tous",
    "Signaux de capteurs : analogique, numérique et tout ou rien",
    [
      "signal analogique",
      "signal numérique",
      "tout ou rien"
    ],
    [
      "Distinguer les types de signaux",
      "Identifier un seuil de décision",
      "Analyser une perte d'information"
    ],
    [
      [
        "Représenter une mesure",
        "Un signal analogique peut varier de manière continue dans une plage de valeurs. Un signal numérique représente l'information avec des valeurs ou codes discrets, selon une convention de représentation.",
        "Un capteur peut produire une tension liée à la température, puis un dispositif convertit cette tension en codes numériques. Il faut connaître la relation entre le code et la grandeur."
      ],
      [
        "Détecter un état",
        "Un signal tout ou rien distingue deux états, comme ouvert et fermé. Il peut être obtenu à partir d'une mesure en appliquant une règle de décision fondée sur un seuil.",
        "Un système d'éclairage peut transformer une mesure de luminosité en une information obscurité vraie ou fausse. Cette information ne conserve pas toutes les valeurs de luminosité."
      ]
    ],
    [
      [
        "Analogique",
        "signal à valeurs continues dans le modèle"
      ],
      [
        "Numérique",
        "information représentée par des codes discrets"
      ],
      [
        "Seuil",
        "valeur délimitant des conditions de décision"
      ]
    ],
    [
      [
        "Un interrupteur de fin de course indique uniquement ouvert ou fermé. Quel type d'information fournit-il ?",
        "Compte les états distincts transmis.",
        "Il fournit une information tout ou rien, car les deux états suffisent à représenter le résultat attendu."
      ],
      [
        "Un système déclare obscurité si la luminosité est inférieure à 80 lux. Donne les états à 79 et 80 lux.",
        "Vérifie si l'égalité appartient à la condition.",
        "À 79 lux, obscurité est vraie ; à 80 lux, elle est fausse. Le seuil est strictement inférieur."
      ],
      [
        "Pourquoi conserver la mesure numérique détaillée peut-il être utile en plus d'un état tout ou rien ?",
        "Compare un code de mesure et une simple décision.",
        "Les valeurs détaillées permettent de suivre une tendance, de modifier les seuils et d'analyser les écarts. Un état binaire seul ne conserve pas ces informations."
      ]
    ]
  ],
  [
    "tech-reseau-local",
    "tous",
    "Réseau local : équipements, échanges et disponibilité",
    [
      "réseau local",
      "commutateur routeur",
      "connexion réseau"
    ],
    [
      "Identifier les éléments d'un réseau",
      "Distinguer liaison locale et Internet",
      "Expliquer une indisponibilité"
    ],
    [
      [
        "Connecter des équipements",
        "Un réseau local permet à des équipements proches ou reliés à une infrastructure commune d'échanger des données. Les liaisons peuvent être filaires ou sans fil selon les besoins.",
        "Un ordinateur peut communiquer avec une imprimante du réseau local sans nécessairement passer par Internet. Les appareils doivent être configurés pour échanger."
      ],
      [
        "Acheminer les communications",
        "Un commutateur relie généralement des équipements au sein d'un réseau local, tandis qu'un routeur achemine des paquets entre réseaux. Un même appareil peut réunir plusieurs fonctions.",
        "Une coupure d'accès à Internet ne signifie pas automatiquement que toutes les liaisons locales sont interrompues. Le fonctionnement dépend de l'architecture et du service utilisé."
      ]
    ],
    [
      [
        "Réseau local",
        "ensemble d'équipements reliés sur un périmètre local"
      ],
      [
        "Commutateur",
        "équipement reliant des équipements dans un réseau"
      ],
      [
        "Routeur",
        "équipement acheminant les paquets entre réseaux"
      ]
    ],
    [
      [
        "Une imprimante locale reste accessible malgré une panne Internet. Pourquoi est-ce possible ?",
        "Distingue les échanges locaux et l'accès extérieur.",
        "L'ordinateur et l'imprimante peuvent échanger sur le réseau local sans accéder à Internet, si les équipements et services locaux fonctionnent."
      ],
      [
        "Quel équipement permet principalement d'acheminer des paquets entre deux réseaux distincts ?",
        "Cherche la fonction de routage plutôt que la simple connexion locale.",
        "Un routeur assure cette fonction à partir d'informations de destination et de routage."
      ],
      [
        "Un objet connecté cesse de répondre depuis l'extérieur mais fonctionne localement. Propose un diagnostic non destructif.",
        "Sépare appareil, réseau local et connexion extérieure.",
        "Vérifier le fonctionnement local, l'état de la liaison réseau et du service distant, puis consulter les messages ou journaux disponibles. Ne pas modifier les réglages au hasard."
      ]
    ]
  ],
  [
    "tech-maintenance-diagnostic",
    "tous",
    "Maintenance : diagnostic de panne et démarche de vérification",
    [
      "diagnostic de panne",
      "maintenance préventive corrective",
      "test hypothèse"
    ],
    [
      "Distinguer symptômes et causes",
      "Construire des hypothèses vérifiables",
      "Justifier une intervention"
    ],
    [
      [
        "Observer le symptôme",
        "Un diagnostic commence par décrire les symptômes, les conditions d'apparition et les fonctions qui restent opérationnelles. Un symptôme ne désigne pas nécessairement la cause de la panne.",
        "Une lampe qui ne s'allume pas peut présenter un défaut d'alimentation, de commande ou de récepteur. Il faut examiner les informations disponibles avant de remplacer un composant."
      ],
      [
        "Tester et prévenir",
        "Une démarche de vérification compare les hypothèses à des observations ou essais autorisés. On privilégie les contrôles non destructifs et on respecte les règles de sécurité applicables.",
        "La maintenance préventive vise à limiter certains défauts par des actions planifiées ; la maintenance corrective intervient après la constatation d'un défaut pour rétablir la fonction."
      ]
    ],
    [
      [
        "Symptôme",
        "manifestation observée d'un défaut"
      ],
      [
        "Hypothèse",
        "explication possible à vérifier"
      ],
      [
        "Maintenance préventive",
        "actions planifiées visant à réduire certains risques de panne"
      ]
    ],
    [
      [
        "Pourquoi le fait qu'un appareil ne démarre pas ne suffit-il pas à identifier le composant défectueux ?",
        "Plusieurs causes peuvent produire un même symptôme.",
        "Une alimentation indisponible, une commande inactive ou un défaut interne peuvent produire ce résultat. Des vérifications sont nécessaires pour distinguer ces causes."
      ],
      [
        "Distingue le nettoyage planifié d'un filtre et son remplacement après un défaut constaté.",
        "Examine si l'action précède ou suit le défaut.",
        "Le nettoyage planifié relève de la maintenance préventive ; le remplacement destiné à rétablir la fonction après le défaut relève de la corrective."
      ],
      [
        "Propose une démarche de diagnostic pour un appareil dont l'afficheur s'éteint par intermittence.",
        "Collecte les observations avant toute intervention technique.",
        "Noter les conditions et la fréquence du défaut, vérifier les éléments accessibles selon les consignes, comparer les hypothèses et faire intervenir l'enseignant ou une personne compétente pour les contrôles internes."
      ]
    ]
  ]
]);
