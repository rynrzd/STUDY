import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_AC = lotEditorial({"matiere":"Architecture et construction","voie":"technologique","serie":"STI2D","type":"technologie","source":"https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d","sourceTitre":"Éduscol · Architecture et construction"}, [
  [
    "ac-t-fondations",
    "terminale",
    "Fondations : transmettre les charges au sol",
    [
      "fondations bâtiment",
      "portance du sol",
      "pression de contact"
    ],
    [
      "Retracer le chemin des charges de la structure jusqu'au sol par les fondations",
      "Calculer une pression",
      "Justifier une étude du terrain"
    ],
    [
      [
        "Chemin des charges",
        "Les fondations transmettent au terrain les efforts provenant de la structure. Leur choix dépend des charges, du sol, de l'eau et des tassements admissibles.",
        "Une semelle superficielle répartit une charge sur une surface de contact. Une solution profonde peut être nécessaire lorsque le terrain superficiel est inadapté."
      ],
      [
        "Pression moyenne et limites",
        "Pour une charge verticale centrée F uniformément répartie sur une surface A, la pression moyenne vaut p=F/A. Cette relation ne suffit pas pour dimensionner réellement une fondation.",
        "Une charge de 40 kN sur 0,8 m² produit 50 kPa. Il faut également examiner les tassements et la répartition effective des contraintes."
      ]
    ],
    [
      [
        "Portance",
        "capacité du terrain à supporter les sollicitations"
      ],
      [
        "Semelle",
        "fondation répartissant des charges"
      ],
      [
        "Tassement",
        "déplacement vertical du sol"
      ]
    ],
    [
      [
        "Calcule la pression de 60 kN sur 2 m².",
        "Divise la force par la surface de contact.",
        "p=60/2=30 kPa dans le modèle de répartition uniforme.",
        "calcul"
      ],
      [
        "Quelle surface minimale pour 120 kN et 80 kPa au plus ?",
        "Isole la surface dans la relation p=F/A.",
        "A≥120/80=1,5 m² ; cette valeur est un résultat simplifié, pas un dimensionnement réel.",
        "calcul"
      ],
      [
        "Pourquoi deux terrains recevant la même pression peuvent-ils exiger des fondations différentes ?",
        "Compare résistance, eau et tassements possibles.",
        "La compressibilité, l'hétérogénéité et les conditions hydriques peuvent différer ; une étude géotechnique est nécessaire."
      ]
    ]
  ],
  [
    "ac-t-treillis",
    "terminale",
    "Structures triangulées : stabilité géométrique et efforts",
    [
      "structure triangulée",
      "treillis",
      "traction compression"
    ],
    [
      "Identifier la triangulation",
      "Identifier les barres tendues et comprimées à partir des efforts aux nœuds du treillis",
      "Distinguer traction et compression"
    ],
    [
      [
        "Stabilité géométrique",
        "Dans un modèle de barres rigides articulées, un triangle conserve sa forme si ses longueurs restent constantes. Un quadrilatère articulé peut au contraire se déformer sans changer ces longueurs.",
        "Ajouter une diagonale à un cadre rectangulaire crée des triangles et limite certains mouvements. Les appuis et assemblages contribuent également à la stabilité réelle."
      ],
      [
        "Efforts dans les barres",
        "Un treillis idéal est composé de barres articulées et de charges appliquées aux nœuds. Les barres travaillent alors principalement en traction ou compression.",
        "Une barre comprimée élancée peut perdre sa stabilité par flambement. Il faut étudier la géométrie et les appuis, pas uniquement la résistance du matériau."
      ]
    ],
    [
      [
        "Treillis",
        "ensemble de barres assemblées en nœuds"
      ],
      [
        "Traction",
        "sollicitation tendant à allonger"
      ],
      [
        "Compression",
        "sollicitation tendant à raccourcir"
      ]
    ],
    [
      [
        "Pourquoi un rectangle articulé est-il moins stable qu'un triangle ?",
        "Imagine une déformation sans changer les longueurs.",
        "Le rectangle peut devenir un parallélogramme avec les mêmes longueurs, contrairement au triangle."
      ],
      [
        "Quel rôle joue une diagonale ajoutée à un cadre rectangulaire articulé ?",
        "Identifie les deux triangles ainsi formés.",
        "La diagonale fixe une distance entre sommets opposés et limite le mouvement de cisaillement géométrique."
      ],
      [
        "Pourquoi une barre comprimée longue et fine exige-t-elle une vérification particulière ?",
        "Distingue résistance et stabilité latérale.",
        "Elle peut flamber avant d'atteindre la résistance maximale du matériau. Les appuis et sa géométrie influencent ce risque."
      ]
    ]
  ],
  [
    "ac-t-acoustique",
    "terminale",
    "Acoustique du bâtiment : absorption et isolation sonore",
    [
      "absorption acoustique",
      "isolation acoustique",
      "réverbération"
    ],
    [
      "Distinguer absorption et isolation",
      "Expliquer les chemins sonores",
      "Comparer des traitements"
    ],
    [
      [
        "Réverbération dans un local",
        "Les sons se réfléchissent sur les surfaces d'un local. Des matériaux absorbants réduisent certaines réflexions et peuvent améliorer l'intelligibilité de la parole.",
        "Une salle avec de grandes surfaces dures peut présenter davantage de réverbération qu'une salle équipée de surfaces absorbantes adaptées aux fréquences étudiées."
      ],
      [
        "Transmission entre locaux",
        "L'isolation acoustique limite le son transmis d'un espace à un autre. Elle dépend des parois, des ouvertures, de l'étanchéité et des transmissions indirectes.",
        "Un panneau absorbant peut améliorer l'acoustique interne d'une pièce sans offrir à lui seul une isolation suffisante vis-à-vis du local voisin."
      ]
    ],
    [
      [
        "Absorption",
        "réduction de l'énergie réfléchie"
      ],
      [
        "Réverbération",
        "persistance liée aux réflexions"
      ],
      [
        "Transmission indirecte",
        "propagation contournant la paroi"
      ]
    ],
    [
      [
        "Une salle résonne fortement. Quelle propriété du revêtement étudier ?",
        "Le problème concerne les réflexions intérieures.",
        "Examiner l'absorption acoustique aux fréquences pertinentes pour réduire la réverbération."
      ],
      [
        "Pourquoi une porte mal fermée réduit-elle l'efficacité d'une paroi isolante ?",
        "Le son peut contourner la paroi pleine.",
        "L'ouverture crée un chemin direct : la performance de la paroi seule ne décrit pas l'isolation globale."
      ],
      [
        "Propose deux traitements distincts pour améliorer la compréhension orale et limiter le bruit chez le voisin.",
        "Distingue réflexions internes et transmission extérieure.",
        "Poser des surfaces absorbantes adaptées dans la salle, puis traiter l'étanchéité et la transmission des parois et ouvertures."
      ]
    ]
  ],
  [
    "ac-t-eaux-pluviales",
    "terminale",
    "Eaux pluviales : ruissellement, infiltration et stockage",
    [
      "eaux pluviales",
      "coefficient de ruissellement",
      "rétention"
    ],
    [
      "Estimer le volume de pluie",
      "Calculer le ruissellement",
      "Comparer les solutions"
    ],
    [
      [
        "Pluie et surface",
        "Une hauteur de pluie h en mètres sur une surface horizontale A correspond au volume théorique V=hA. Une hauteur de 1 mm sur 1 m² représente un litre.",
        "Toutes les précipitations ne ruissellent pas nécessairement : infiltration, interception et évaporation dépendent des conditions et de la nature de la surface."
      ],
      [
        "Stockage et ruissellement",
        "Un coefficient de ruissellement simplifié représente la fraction de pluie qui devient ruissellement dans un scénario. Une rétention stocke temporairement une partie du volume.",
        "Une toiture de 100 m² recevant 20 mm de pluie reçoit 2 m³. Avec un coefficient supposé de 0,8, le volume ruisselé estimé vaut 1,6 m³."
      ]
    ],
    [
      [
        "Ruissellement",
        "écoulement à la surface"
      ],
      [
        "Infiltration",
        "pénétration dans le sol"
      ],
      [
        "Rétention",
        "stockage temporaire d'eau"
      ]
    ],
    [
      [
        "Calcule le volume reçu par 50 m² lors d'une pluie de 10 mm.",
        "Convertis les millimètres en mètres.",
        "V=0,010×50=0,5 m³, soit 500 L de précipitations avant les pertes.",
        "calcul"
      ],
      [
        "Pour 200 m² et une pluie de 15 mm, estime le ruissellement avec un coefficient de 0,7.",
        "Multiplie le volume de pluie par le coefficient.",
        "V=0,015×200×0,7=2,1 m³ de ruissellement estimé.",
        "calcul"
      ],
      [
        "Pourquoi étudier la durée de la pluie et le débit de sortie d'un bassin ?",
        "Compare les entrées et sorties à chaque instant.",
        "Le stockage maximal dépend du cumul des entrées moins les sorties. Une pluie intense peut exiger plus de stockage qu'une pluie étalée."
      ]
    ]
  ],
  [
    "ac-t-carbone-batiment",
    "terminale",
    "Impact climatique d'un bâtiment : quantités et scénarios",
    [
      "carbone incorporé",
      "facteur émission matériau",
      "bilan carbone bâtiment"
    ],
    [
      "Calculer une estimation",
      "Comparer à service égal",
      "Identifier les limites"
    ],
    [
      [
        "Impact des matériaux",
        "Une estimation des émissions peut multiplier une quantité de matériau par un facteur d'émission en kg CO₂e par unité. Le périmètre du facteur doit être précisé.",
        "Pour 500 kg d'un produit et un facteur fictif de 0,4 kg CO₂e/kg, l'impact vaut 200 kg CO₂e pour les étapes couvertes par ce facteur."
      ],
      [
        "Cycle de vie du bâtiment",
        "Deux solutions doivent être comparées pour un même service, avec une durée et des hypothèses cohérentes. Les remplacements et l'énergie consommée peuvent changer le classement.",
        "Un matériau plus émetteur à la fabrication peut avoir une durée de vie supérieure. Il faut intégrer les remplacements et les étapes pertinentes avant de conclure."
      ]
    ],
    [
      [
        "CO₂e",
        "unité regroupant les impacts climatiques selon une convention"
      ],
      [
        "Facteur d'émission",
        "impact par unité d'activité"
      ],
      [
        "Périmètre",
        "étapes prises en compte"
      ]
    ],
    [
      [
        "Calcule l'impact de 300 kg à 0,6 kg CO₂e/kg.",
        "Multiplie quantité et facteur d'émission.",
        "300×0,6=180 kg CO₂e pour le périmètre annoncé, sans extrapolation aux autres étapes.",
        "calcul"
      ],
      [
        "Compare A : 200 kg à 1,5 kg CO₂e/kg et B : 400 kg à 0,5 kg CO₂e/kg.",
        "Calcule les deux produits avant de comparer.",
        "A=300 kg CO₂e et B=200 kg CO₂e ; B est inférieur de 100 kg CO₂e pour les hypothèses données.",
        "calcul"
      ],
      [
        "Pourquoi les seules émissions de fabrication ne suffisent-elles pas toujours ?",
        "Examine entretien, remplacements et exploitation.",
        "Les solutions peuvent différer par la durée de vie, les besoins d'entretien et la consommation d'énergie. Le périmètre pertinent doit les inclure."
      ]
    ]
  ]
]);
