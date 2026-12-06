import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_EE = lotEditorial({"matiere":"Énergies et environnement","voie":"technologique","serie":"STI2D","type":"technologie","source":"https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d","sourceTitre":"Éduscol · Énergies et environnement"}, [
  [
    "ee-t-eolien",
    "terminale",
    "Énergie éolienne : puissance du vent et production récupérée",
    [
      "énergie éolienne",
      "puissance du vent",
      "surface balayée"
    ],
    [
      "Relier puissance et vitesse",
      "Identifier les limites",
      "Calculer une énergie"
    ],
    [
      [
        "Puissance disponible",
        "Le flux de puissance cinétique du vent à travers une surface A vaut P=½ρAv³ dans un modèle uniforme, avec ρ la masse volumique de l'air et v la vitesse.",
        "À surface et densité constantes, doubler la vitesse du vent multiplie cette puissance disponible par huit. La puissance électrique réelle ne suit pas cette relation sans limite."
      ],
      [
        "Production réelle",
        "Une éolienne ne récupère qu'une partie de la puissance du vent. Ses pertes, sa commande et sa puissance nominale limitent la production, qui peut aussi s'interrompre.",
        "Une puissance électrique moyenne de 1,2 MW durant 5 h fournit 6 MWh. Il faut distinguer puissance du vent et puissance électrique effectivement produite."
      ]
    ],
    [
      [
        "Surface balayée",
        "surface parcourue par les pales"
      ],
      [
        "Puissance nominale",
        "puissance de référence"
      ],
      [
        "MWh",
        "énergie de 1 MW pendant 1 h"
      ]
    ],
    [
      [
        "Quel facteur de puissance disponible lorsque la vitesse passe de 4 à 8 m/s ?",
        "La vitesse intervient à la puissance trois.",
        "Le facteur vaut (8/4)³=8 à densité et surface constantes dans le modèle.",
        "calcul"
      ],
      [
        "Une éolienne fournit 600 kW en moyenne durant 4 h. Calcule l'énergie.",
        "Multiplie la puissance moyenne par la durée.",
        "E=600×4=2 400 kWh, soit 2,4 MWh d'énergie électrique produite.",
        "calcul"
      ],
      [
        "Pourquoi ne pas extrapoler sans limite la relation en v³ à la puissance électrique ?",
        "Pense à la commande et à la puissance nominale.",
        "Les contraintes aérodynamiques, électriques et mécaniques plafonnent ou interrompent la production ; on utilise la courbe réelle de puissance."
      ]
    ]
  ],
  [
    "ee-t-pac",
    "terminale",
    "Pompe à chaleur : transferts thermiques et COP",
    [
      "pompe à chaleur",
      "coefficient de performance",
      "COP chauffage"
    ],
    [
      "Distinguer la chaleur prélevée à la source, le travail reçu et la chaleur utile fournie",
      "Calculer le COP de chauffage en rapportant la chaleur utile à l'énergie consommée",
      "Interpréter les conditions"
    ],
    [
      [
        "Transfert de chaleur",
        "Une pompe à chaleur transfère de l'énergie thermique d'une source vers un milieu à chauffer en consommant du travail, généralement électrique. Elle ne crée pas d'énergie.",
        "Dans un bilan simplifié, l'énergie thermique fournie est égale à l'énergie prélevée à la source plus le travail reçu, hors pertes non comptabilisées."
      ],
      [
        "Coefficient de performance",
        "Le COP de chauffage rapporte la chaleur utile à l'énergie consommée dans le périmètre annoncé. Il peut dépasser 1 car une partie de la chaleur provient de l'environnement.",
        "Un COP de 3 signifie que 1 kWh électrique correspond à 3 kWh thermiques utiles dans les conditions considérées. Il dépend notamment des températures."
      ]
    ],
    [
      [
        "COP",
        "rapport chaleur utile/énergie consommée"
      ],
      [
        "Source froide",
        "milieu où la chaleur est prélevée"
      ],
      [
        "Source chaude",
        "milieu recevant la chaleur"
      ]
    ],
    [
      [
        "Calcule le COP pour 12 kWh thermiques et 4 kWh électriques.",
        "Divise l'énergie utile par l'énergie consommée.",
        "COP=12/4=3, sans unité, pour les conditions de l'exercice.",
        "calcul"
      ],
      [
        "Avec un COP de 4, quelle consommation pour 20 kWh de chauffage ?",
        "Isole l'énergie électrique dans la relation du COP.",
        "E électrique=20/4=5 kWh, dans ce modèle à COP constant.",
        "calcul"
      ],
      [
        "Pourquoi un COP supérieur à 1 ne viole-t-il pas la conservation de l'énergie ?",
        "Identifie la chaleur prélevée dans l'environnement.",
        "La chaleur utile inclut le travail électrique reçu et la chaleur prélevée à la source : il n'y a pas de création d'énergie."
      ]
    ]
  ],
  [
    "ee-t-stockage-thermique",
    "terminale",
    "Stockage thermique sensible : masse et température",
    [
      "stockage thermique sensible",
      "capacité thermique massique",
      "Q mc delta T"
    ],
    [
      "Calculer une chaleur",
      "Dimensionner une masse",
      "Identifier les pertes"
    ],
    [
      [
        "Stocker en chauffant",
        "Pour un matériau sans changement d'état et de capacité thermique massique c supposée constante, l'énergie échangée vaut Q=mcΔT. La masse est exprimée en kg.",
        "Chauffer 10 kg d'eau de 10 K avec c=4 180 J/(kg·K) demande 418 000 J dans un modèle sans pertes ni autre échange."
      ],
      [
        "Capacité et restitution",
        "Un stockage thermique sensible dépend de la masse, de la capacité thermique et de l'écart de température utilisable. La température maximale est limitée par le système.",
        "L'énergie disponible à la restitution est inférieure à l'énergie stockée en présence de pertes. L'isolation et la durée de stockage influencent ce bilan."
      ]
    ],
    [
      [
        "Chaleur sensible",
        "énergie associée à une variation de température"
      ],
      [
        "c",
        "capacité thermique massique"
      ],
      [
        "ΔT",
        "variation de température"
      ]
    ],
    [
      [
        "Calcule Q pour 5 kg d'eau chauffés de 20 K avec c=4 180 J/(kg·K).",
        "Applique Q=mcΔT avec les unités du système international.",
        "Q=5×4 180×20=418 000 J, soit 418 kJ hors pertes thermiques.",
        "calcul"
      ],
      [
        "Combien de kg d'eau stockent 836 kJ pour une variation de 20 K ?",
        "Convertis en joules et isole la masse.",
        "m=836 000/(4 180×20)=10 kg, si aucun autre échange n'intervient.",
        "calcul"
      ],
      [
        "Pourquoi une cuve très chaude n'est-elle pas toujours optimale ?",
        "Compare capacité, pertes et température utile.",
        "Une température élevée augmente l'énergie stockable à masse fixe mais peut accroître les pertes, les contraintes matérielles et les risques."
      ]
    ]
  ],
  [
    "ee-t-transport",
    "terminale",
    "Transport électrique : pertes par effet Joule",
    [
      "transport électrique",
      "pertes Joule",
      "élévation tension"
    ],
    [
      "Calculer les pertes par effet Joule à partir de la résistance et de l'intensité",
      "Relier puissance et courant",
      "Justifier le choix de tension"
    ],
    [
      [
        "Pertes résistives",
        "Un conducteur résistif parcouru par un courant dissipe P_J=RI², avec R en ohms et I en ampères. En régime alternatif, I est la valeur efficace dans le modèle résistif.",
        "Une résistance totale de ligne de 0,5 Ω parcourue par 20 A dissipe 200 W. Doubler le courant quadruple les pertes si la résistance reste constante."
      ],
      [
        "Transport à tension élevée",
        "Dans un modèle continu ou monophasé à facteur de puissance égal à 1, P=UI. Pour transporter une même puissance, une tension plus élevée réduit le courant.",
        "Pour 10 kW, une tension de 100 V impose 100 A, contre 10 A à 1 000 V dans ce modèle. Les contraintes d'isolation augmentent avec la tension."
      ]
    ],
    [
      [
        "Effet Joule",
        "dissipation thermique dans une résistance"
      ],
      [
        "Résistance de ligne",
        "résistance équivalente du conducteur"
      ],
      [
        "Courant efficace",
        "valeur associée à l'effet thermique"
      ]
    ],
    [
      [
        "Calcule les pertes pour 2 Ω et un courant de 5 A.",
        "Utilise la relation P_J=RI² en mettant le courant au carré.",
        "P_J=2×5²=50 W dissipés sous forme de chaleur dans la ligne.",
        "calcul"
      ],
      [
        "Pour 2 kW à 200 V en continu, calcule le courant et les pertes d'une ligne de 1 Ω.",
        "Calcule le courant avant d'utiliser RI².",
        "I=2 000/200=10 A ; P_J=1×10²=100 W de pertes résistives.",
        "calcul"
      ],
      [
        "Pourquoi ne peut-on pas augmenter la tension de transport sans limite ?",
        "Identifie les contraintes techniques et de sécurité.",
        "Une tension élevée exige une isolation, des équipements de conversion et des distances de sécurité adaptés. Le réseau doit être conçu globalement."
      ]
    ]
  ],
  [
    "ee-t-alternatif",
    "terminale",
    "Puissance en alternatif : active, apparente et facteur de puissance",
    [
      "puissance active",
      "puissance apparente",
      "facteur de puissance"
    ],
    [
      "Distinguer la puissance active en watts de la puissance apparente en voltampères",
      "Calculer la puissance active",
      "Comparer les courants"
    ],
    [
      [
        "Grandeurs sinusoïdales",
        "Pour un circuit monophasé sinusoïdal, S=U_eff I_eff en VA. La puissance active moyenne vaut P=S cos φ en W, pour le déphasage φ entre tension et courant.",
        "Un récepteur sous 230 V avec 2 A efficaces présente 460 VA. Avec un facteur de puissance de 0,8, sa puissance active vaut 368 W."
      ],
      [
        "Conséquences sur la ligne",
        "À puissance active et tension efficaces données, un facteur de puissance plus faible implique un courant efficace plus élevé. Cela peut accroître les pertes résistives.",
        "Le facteur de puissance dépend du comportement de la charge ; pour des signaux non sinusoïdaux, la relation avec le seul cos φ n'est pas généralement suffisante."
      ]
    ],
    [
      [
        "VA",
        "voltampère"
      ],
      [
        "W",
        "watt"
      ],
      [
        "Facteur de puissance",
        "rapport P/S dans le périmètre étudié"
      ]
    ],
    [
      [
        "Calcule S pour U=120 V et I=4 A efficaces.",
        "Multiplie les deux valeurs efficaces.",
        "S=120×4=480 VA ; la puissance active n'est pas nécessairement égale à 480 W.",
        "calcul"
      ],
      [
        "Avec S=500 VA et cos φ=0,6, calcule P en régime sinusoïdal.",
        "Multiplie S par le facteur de puissance.",
        "P=500×0,6=300 W de puissance active moyenne transférée au récepteur.",
        "calcul"
      ],
      [
        "Deux charges fournissent 600 W actifs sous 200 V avec des facteurs 1 et 0,75. Compare leurs courants.",
        "Utilise I=P/(U×facteur de puissance).",
        "I₁=600/200=3 A et I₂=600/(200×0,75)=4 A. La seconde impose davantage de courant pour la même puissance active.",
        "calcul"
      ]
    ]
  ]
]);
