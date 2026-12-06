import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_ITEC = lotEditorial({"matiere":"Innovation technologique et éco-conception","voie":"technologique","serie":"STI2D","type":"technologie","source":"https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d","sourceTitre":"Éduscol · Innovation technologique et éco-conception"}, [
  [
    "itec-t-traction",
    "terminale",
    "Traction simple : contrainte, déformation et module d'Young",
    [
      "contrainte traction",
      "déformation relative",
      "module Young"
    ],
    [
      "Calculer une contrainte",
      "Calculer une déformation",
      "Interpréter le domaine élastique"
    ],
    [
      [
        "Contrainte moyenne",
        "Pour une barre soumise à un effort axial centré F, la contrainte normale moyenne vaut σ=F/A. Avec F en newtons et A en mm², le résultat en N/mm² correspond à des MPa.",
        "Une force de 2 000 N sur une section de 100 mm² produit 20 MPa dans ce modèle. Les concentrations de contrainte peuvent modifier la répartition locale."
      ],
      [
        "Domaine élastique",
        "La déformation longitudinale relative vaut ε=ΔL/L₀. En traction uniaxiale élastique linéaire, la loi de Hooke donne σ=Eε, avec E le module d'Young.",
        "Une déformation de 0,001 correspond à un allongement de 0,1 %. Au-delà du domaine de validité, la relation linéaire ne décrit plus correctement le comportement."
      ]
    ],
    [
      [
        "Contrainte",
        "effort rapporté à une surface"
      ],
      [
        "Déformation relative",
        "variation de longueur rapportée à la longueur initiale"
      ],
      [
        "Module d'Young",
        "rapport contrainte/déformation élastique"
      ]
    ],
    [
      [
        "Une barre de 50 mm² reçoit 1 500 N axialement. Calcule sa contrainte.",
        "Divise les newtons par les millimètres carrés.",
        "σ=1 500/50=30 N/mm²=30 MPa de contrainte normale moyenne.",
        "calcul"
      ],
      [
        "Une barre de 200 mm s'allonge de 0,4 mm. Calcule ε en pourcentage.",
        "Rapporte l'allongement à la longueur initiale.",
        "ε=0,4/200=0,002, soit 0,2 % de déformation relative.",
        "calcul"
      ],
      [
        "Pourquoi ne pas extrapoler la loi de Hooke jusqu'à la rupture ?",
        "Repère les limites du domaine élastique linéaire.",
        "Le comportement peut devenir non linéaire, plastique ou présenter un endommagement. La loi de Hooke n'est valable que dans son domaine."
      ]
    ]
  ],
  [
    "itec-t-prototypage",
    "terminale",
    "Prototypage : hypothèse, essai comparatif et itération",
    [
      "prototypage itératif",
      "essai comparatif",
      "validation prototype"
    ],
    [
      "Formuler une hypothèse",
      "Faire varier un seul paramètre du prototype en maintenant les autres conditions d'essai",
      "Décider par les mesures"
    ],
    [
      [
        "Tester une hypothèse",
        "Un prototype sert à examiner des hypothèses concernant une fonction, une interface ou une performance. Il n'est pas nécessairement représentatif de toutes les propriétés finales.",
        "Un prototype de poignée peut permettre de comparer la préhension de deux formes, même si sa matière et sa finition diffèrent du futur produit industrialisé."
      ],
      [
        "Comparer et itérer",
        "Un essai comparatif doit fixer les conditions, mesurer un critère et modifier si possible un seul paramètre à la fois. Les résultats orientent l'itération suivante.",
        "Si deux prototypes diffèrent simultanément par leur matériau et leur géométrie, une différence mesurée ne permet pas d'attribuer l'effet à un seul paramètre."
      ]
    ],
    [
      [
        "Prototype",
        "réalisation explorant des hypothèses"
      ],
      [
        "Paramètre",
        "grandeur ou choix modifiable"
      ],
      [
        "Itération",
        "nouvelle étape fondée sur les retours"
      ]
    ],
    [
      [
        "Quel prototype permet d'examiner une poignée avant le choix final du matériau ?",
        "L'objectif porte d'abord sur la forme et l'usage.",
        "Une maquette de forme à dimensions représentatives peut examiner la préhension, sans valider la résistance du matériau final."
      ],
      [
        "Propose une comparaison de deux épaisseurs de support sous une même charge.",
        "Garde matériau et appuis identiques.",
        "Fabriquer deux pièces identiques hors épaisseur, appliquer une charge identique et mesurer la déformation avec le même protocole."
      ],
      [
        "Le prototype respecte la masse mais échoue au critère de rigidité : que modifier ?",
        "Ne sacrifie pas automatiquement le premier critère.",
        "Identifier les paramètres de rigidité, proposer des modifications compatibles avec la masse, puis mesurer les deux critères à chaque itération."
      ]
    ]
  ],
  [
    "itec-t-assemblages",
    "terminale",
    "Assemblages mécaniques : démontabilité et tenue",
    [
      "assemblage mécanique",
      "vissage",
      "rivetage"
    ],
    [
      "Distinguer permanent et démontable",
      "Identifier les contraintes",
      "Justifier un procédé"
    ],
    [
      [
        "Assembler selon la fonction",
        "Un assemblage relie des composants pour transmettre des efforts, maintenir une géométrie ou assurer une étanchéité. Le vissage permet souvent un démontage.",
        "Une plaque d'accès destinée à l'entretien peut être fixée par vis si cette solution satisfait les contraintes de tenue mécanique et de fréquence de démontage."
      ],
      [
        "Conditions réelles",
        "Le choix dépend des matériaux, efforts, vibrations, accessibilité et cadence. Les solutions collées, vissées, rivetées ou soudées présentent des contraintes différentes.",
        "Un assemblage démontable facilite la réparation, mais il faut éviter les dégradations au démontage et garantir la tenue des fixations pendant l'utilisation."
      ]
    ],
    [
      [
        "Démontabilité",
        "séparation sans dégradation inacceptable"
      ],
      [
        "Rivetage",
        "assemblage par rivets"
      ],
      [
        "Tenue mécanique",
        "résistance aux sollicitations prévues"
      ]
    ],
    [
      [
        "Choisis entre vis et rivets pour une trappe régulièrement ouverte.",
        "Prends en compte la fréquence de démontage.",
        "Le vissage est généralement préférable si les contraintes mécaniques le permettent, car la trappe peut être ouverte et remontée."
      ],
      [
        "Pourquoi un assemblage collé peut-il être pertinent malgré une réparation difficile ?",
        "Compare les fonctions recherchées et le procédé.",
        "Il peut répartir des efforts, assembler certains matériaux ou limiter les perçages. Il faut évaluer sa durabilité et sa réparabilité."
      ],
      [
        "Propose trois critères d'essai pour comparer deux fixations démontables.",
        "Pense usage, tenue et maintenance.",
        "Mesurer le temps de démontage/remontage, la tenue sous sollicitations prévues et la conservation des propriétés après plusieurs cycles."
      ]
    ]
  ],
  [
    "itec-t-usinage",
    "terminale",
    "Usinage : enlèvement de matière, précision et chutes",
    [
      "usinage",
      "fabrication soustractive",
      "rendement matière"
    ],
    [
      "Décrire l'enlèvement de matière et les mouvements de l'outil dans un procédé d'usinage",
      "Calculer un rendement matière",
      "Comparer les contraintes"
    ],
    [
      [
        "Enlèvement de matière",
        "L'usinage retire de la matière d'un brut pour obtenir des surfaces et dimensions définies. Fraisage, tournage et perçage répondent à différentes géométries.",
        "La précision et l'état de surface dépendent du procédé, du matériau, des réglages et de la rigidité de la machine ; le dessin technique définit les exigences."
      ],
      [
        "Quantité de matière",
        "Un rendement matière simplifié rapporte la masse finale à celle du brut. Les copeaux peuvent être valorisés, mais leur récupération ne supprime pas automatiquement les impacts.",
        "Une pièce de 0,6 kg usinée dans un brut de 1 kg présente un rendement de 60 %. Les 0,4 kg retirés doivent être gérés selon le matériau et le procédé."
      ]
    ],
    [
      [
        "Brut",
        "pièce initiale"
      ],
      [
        "Copeau",
        "matière enlevée par usinage"
      ],
      [
        "Rendement matière",
        "rapport masse utile/masse engagée"
      ]
    ],
    [
      [
        "Une pièce de 250 g est obtenue à partir de 400 g. Calcule le rendement matière.",
        "Divise la masse finale par la masse initiale.",
        "η=250/400=0,625, soit 62,5 % ; 150 g de matière ont été retirés.",
        "calcul"
      ],
      [
        "Pour 100 pièces nécessitant 0,8 kg de brut et donnant 0,5 kg utiles chacune, calcule les chutes.",
        "Calcule les chutes unitaires puis multiplie par 100.",
        "(0,8−0,5)×100=30 kg de matière retirée, hors autres pertes.",
        "calcul"
      ],
      [
        "Pourquoi un brut proche de la forme finale n'est-il pas toujours optimal ?",
        "Compare matière retirée et coût de préparation.",
        "Il peut limiter les copeaux et le temps d'usinage, mais sa fabrication peut nécessiter un autre procédé, un outillage ou des contraintes supplémentaires."
      ]
    ]
  ],
  [
    "itec-t-ergonomie",
    "terminale",
    "Conception centrée sur l'usage : ergonomie et accessibilité",
    [
      "conception centrée utilisateur",
      "ergonomie produit",
      "accessibilité conception"
    ],
    [
      "Identifier un besoin observé",
      "Définir un critère ergonomique mesurable en précisant l'utilisateur et la situation d'usage",
      "Valider avec des utilisateurs"
    ],
    [
      [
        "Observer les usages",
        "La conception centrée sur l'usage examine ce que les utilisateurs cherchent à accomplir, les contraintes de leur environnement et les difficultés rencontrées.",
        "Un boîtier facile à ouvrir pour une personne peut être difficile pour une autre en raison de la force nécessaire, de la poignée ou de la lisibilité des indications."
      ],
      [
        "Mesurer les critères",
        "L'ergonomie et l'accessibilité demandent des critères adaptés aux utilisateurs et au contexte. Les essais peuvent examiner temps, erreurs, confort perçu et réussite.",
        "Comparer deux interfaces exige des tâches identiques et des observations explicites, sans déduire une préférence universelle d'un seul utilisateur."
      ]
    ],
    [
      [
        "Ergonomie",
        "adaptation aux conditions d'utilisation"
      ],
      [
        "Accessibilité",
        "possibilité d'utilisation selon des besoins variés"
      ],
      [
        "Critère d'usage",
        "indicateur d'évaluation d'une tâche"
      ]
    ],
    [
      [
        "Reformule « ajouter un bouton plus gros » en besoin utilisateur.",
        "Décris la difficulté sans imposer une solution.",
        "Permettre à l'utilisateur d'identifier et d'activer facilement la commande dans les conditions d'usage prévues."
      ],
      [
        "Propose deux indicateurs pour comparer deux mécanismes d'ouverture.",
        "Mesure une performance et une difficulté ressentie.",
        "Mesurer le temps et le taux de réussite d'ouverture, puis recueillir le confort ou l'effort perçu selon un protocole identique."
      ],
      [
        "Pourquoi un essai réussi avec le concepteur ne valide-t-il pas l'accessibilité ?",
        "Le concepteur connaît déjà le fonctionnement.",
        "Il peut anticiper les étapes et avoir des capacités différentes des utilisateurs. Des essais représentatifs de besoins variés sont nécessaires."
      ]
    ]
  ]
]);
