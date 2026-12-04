import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_SI = lotEditorial({"matiere":"Sciences de l'ingénieur","voie":"generale","type":"technologie","source":"https://eduscol.education.gouv.fr/5832/programmes-et-ressources-en-sciences-de-l-ingenieur-voie-gt","sourceTitre":"Éduscol · Sciences de l'ingénieur"}, [
  [
    "si-1-statique-equilibre",
    "premiere",
    "Statique : bilan des forces et équilibre d'un solide",
    [
      "équilibre statique",
      "bilan des forces",
      "moment d'une force",
      "statique solide"
    ],
    [
      "Isoler le système étudié",
      "Établir un bilan de forces",
      "Vérifier forces et moments"
    ],
    [
      [
        "Isoler un solide",
        "Le bilan des actions mécaniques commence par l'identification du solide et de son environnement. Les forces extérieures sont représentées avec point d'application, direction, sens et intensité.",
        "Pour un objet posé sur une table horizontale, on représente notamment son poids vers le bas et la réaction normale du support vers le haut."
      ],
      [
        "Conditions d'équilibre",
        "Pour un solide au repos, la somme vectorielle des forces et la somme des moments extérieurs sont nulles. En translation verticale simple, deux forces opposées peuvent s'équilibrer.",
        "Une charge de 50 N immobile et suspendue à un fil vertical idéal reçoit une tension de 50 N vers le haut."
      ],
      [
        "Moments et leviers",
        "Le moment d'une force autour d'un axe dépend de la force et de la distance perpendiculaire entre l'axe et sa ligne d'action. Le signe dépend de la convention de rotation.",
        "Un effort perpendiculaire de 20 N à 0,3 m d'un pivot produit un moment de norme 6 N·m ; si la ligne d'action passe par le pivot, son moment est nul."
      ]
    ],
    [
      [
        "Force",
        "Action mécanique modélisée par un vecteur."
      ],
      [
        "Moment",
        "Mesure de l'effet de rotation d'une force autour d'un axe."
      ],
      [
        "Équilibre",
        "Situation où les bilans de forces et moments sont nuls."
      ]
    ],
    [
      [
        "Une masse de 2 kg est suspendue immobile. Avec g = 9,81 m/s², calcule la tension du fil.",
        "Le poids vaut mg et les forces verticales s'équilibrent.",
        "T = 2 × 9,81 = 19,62 N, dirigée vers le haut.",
        "calcul"
      ],
      [
        "Une force perpendiculaire de 40 N agit à 0,25 m du pivot. Calcule son moment.",
        "Multiplie la force par le bras de levier.",
        "M = 40 × 0,25 = 10 N·m. La distance est bien le bras de levier perpendiculaire.",
        "calcul"
      ],
      [
        "Un levier reçoit un effort de 30 N à 0,4 m d'un côté du pivot. Quel effort perpendiculaire à 0,15 m de l'autre côté équilibre les moments ?",
        "Égale les moments de sens opposés.",
        "30 × 0,4 = F × 0,15, donc F = 80 N. La réaction du pivot assure également le bilan des forces.",
        "calcul"
      ]
    ]
  ],
  [
    "si-t-dynamique-newton",
    "terminale",
    "Dynamique de translation : masse, accélération et résultante",
    [
      "deuxième loi de Newton",
      "dynamique translation",
      "résultante des forces",
      "accélération"
    ],
    [
      "Relier force résultante et accélération",
      "Déterminer les signes selon un axe",
      "Interpréter une évolution de vitesse"
    ],
    [
      [
        "Deuxième loi de Newton",
        "Dans un référentiel galiléen, pour un système de masse constante, la somme des forces extérieures est égale à la masse multipliée par l'accélération : ΣF = ma.",
        "Un chariot de 5 kg soumis à une résultante horizontale de 10 N accélère de 2 m/s² dans le sens de cette résultante."
      ],
      [
        "Projection sur un axe",
        "On choisit un axe et un sens positif, puis on projette les forces. Les forces opposées au sens positif apparaissent avec un signe négatif.",
        "Si la traction vaut 25 N et le frottement 5 N dans le sens opposé, la résultante horizontale vaut +20 N."
      ],
      [
        "Vitesse et accélération",
        "Une accélération non nulle traduit une variation du vecteur vitesse. En translation rectiligne à accélération constante, v(t)=v_0+at.",
        "À vitesse constante, l'accélération est nulle : les forces peuvent être non nulles mais se compenser."
      ]
    ],
    [
      [
        "Résultante",
        "Somme vectorielle des forces extérieures."
      ],
      [
        "Accélération",
        "Variation du vecteur vitesse par unité de temps."
      ],
      [
        "Référentiel galiléen",
        "Référentiel dans lequel les lois de Newton s'appliquent sous leur forme usuelle."
      ]
    ],
    [
      [
        "Un chariot de 4 kg reçoit une résultante de 12 N. Calcule son accélération.",
        "Isole a dans ΣF = ma.",
        "a = 12/4 = 3 m/s². L'accélération est orientée dans le sens de la résultante horizontale.",
        "calcul"
      ],
      [
        "Un mobile de 10 kg subit une traction de 60 N et un frottement opposé de 20 N. Calcule son accélération.",
        "Calcule la résultante algébrique.",
        "ΣF = 60−20 = 40 N ; a = 40/10 = 4 m/s² dans le sens de la traction, pour la masse constante donnée.",
        "calcul"
      ],
      [
        "Un véhicule roule à vitesse constante malgré une force de traction. Explique pourquoi il ne contredit pas la loi de Newton.",
        "Une force isolée n'est pas nécessairement la résultante.",
        "La traction peut compenser les résistances au mouvement. La somme des forces est nulle et l'accélération l'est aussi ; la vitesse peut rester non nulle."
      ]
    ]
  ],
  [
    "si-1-liaisons-mecaniques",
    "premiere",
    "Liaisons mécaniques : degrés de liberté et mouvements autorisés",
    [
      "liaison pivot",
      "liaison glissière",
      "degrés de liberté",
      "schéma cinématique"
    ],
    [
      "Distinguer translation et rotation",
      "Identifier une liaison élémentaire",
      "Construire un modèle cinématique"
    ],
    [
      [
        "Mouvements possibles",
        "Un solide libre dans l'espace possède six degrés de liberté : trois translations et trois rotations. Une liaison mécanique limite certains mouvements relatifs entre deux solides.",
        "Une pièce guidée dans une direction peut conserver une translation et bloquer les autres mouvements, dans le modèle idéal."
      ],
      [
        "Liaisons usuelles",
        "Une liaison pivot autorise une rotation autour d'un axe ; une glissière autorise une translation suivant un axe. Une liaison encastrement bloque tous les mouvements relatifs.",
        "La charnière idéale d'une porte est assimilée à un pivot ; un tiroir guidé rectilignement à une glissière."
      ],
      [
        "Schématiser le mécanisme",
        "Le schéma cinématique simplifie la géométrie en distinguant solides, liaisons et axes. Il sert à comprendre les mouvements compatibles et à préparer les calculs.",
        "Pour un bras articulé, on identifie chaque segment rigide et l'axe de chaque articulation, sans représenter tous les détails de fabrication."
      ]
    ],
    [
      [
        "Degré de liberté",
        "Mouvement indépendant possible d'un solide."
      ],
      [
        "Pivot",
        "Liaison idéale à une rotation relative."
      ],
      [
        "Glissière",
        "Liaison idéale à une translation relative."
      ]
    ],
    [
      [
        "Quelle liaison idéale représente un tiroir se déplaçant sans rotation ? Justifie.",
        "Identifie le mouvement relatif autorisé.",
        "Une glissière : elle autorise une translation selon un axe et bloque les autres mouvements dans le modèle."
      ],
      [
        "Une porte tourne autour d'un axe vertical fixe. Quels mouvements relatifs son pivot autorise-t-il ?",
        "Distingue rotation et translation.",
        "Une rotation autour de l'axe vertical est autorisée ; les trois translations et les deux autres rotations sont bloquées dans le modèle idéal."
      ],
      [
        "Explique pourquoi une liaison réelle peut présenter des écarts au modèle cinématique.",
        "Pense au jeu, aux déformations et aux frottements.",
        "Le modèle idéal néglige souvent jeu, flexibilité et frottement. Ces phénomènes modifient précision et efforts ; on vérifie la pertinence du modèle selon le problème étudié."
      ]
    ]
  ],
  [
    "si-t-ecart-performance",
    "terminale",
    "Écarts de performance : système réel, simulé et attendu",
    [
      "écart de performance",
      "modèle simulé",
      "incertitude expérimentale",
      "validation modèle"
    ],
    [
      "Comparer trois performances",
      "Calculer un écart relatif",
      "Diagnostiquer une différence"
    ],
    [
      [
        "Trois points de comparaison",
        "Le cahier des charges fixe des performances attendues ; la simulation prévoit des valeurs selon un modèle ; l'expérimentation mesure le comportement réel dans des conditions données.",
        "Un temps de montée attendu inférieur à 2 s, simulé à 1,6 s et mesuré à 2,1 s révèle une différence entre le modèle et le prototype."
      ],
      [
        "Quantifier l'écart",
        "Un écart absolu est une différence dans l'unité de la grandeur. Un écart relatif rapporte cette différence à une référence non nulle, en précisant la convention de signe.",
        "Entre une simulation de 100 mm et une mesure de 96 mm, l'écart mesure moins simulation est −4 mm, soit −4 % relativement à la simulation."
      ],
      [
        "Chercher les causes",
        "Une différence peut venir d'un modèle incomplet, d'un paramètre mal identifié, d'une mesure incertaine ou de conditions d'essai non comparables. Il faut tester les hypothèses séparément.",
        "Une vitesse réelle inférieure à la simulation peut s'expliquer par un frottement négligé ; mesurer les efforts ou refaire une simulation avec pertes permet d'examiner cette hypothèse."
      ]
    ],
    [
      [
        "Performance attendue",
        "Niveau exigé par le cahier des charges."
      ],
      [
        "Écart absolu",
        "Différence entre deux valeurs dans leur unité."
      ],
      [
        "Écart relatif",
        "Écart rapporté à une référence non nulle."
      ]
    ],
    [
      [
        "Une simulation donne 50 cm, la mesure 48 cm. Calcule l'écart mesure moins simulation.",
        "Soustrais la valeur simulée.",
        "48−50 = −2 cm ; la mesure est inférieure de 2 cm.",
        "calcul"
      ],
      [
        "Avec une consommation attendue de 200 W et une mesure de 230 W, calcule l'écart relatif à l'attendu.",
        "Divise la différence par 200.",
        "(230−200)/200 × 100 = +15 %. La consommation mesurée dépasse donc de 15 % la référence attendue.",
        "calcul"
      ],
      [
        "La simulation respecte le seuil de 2 s mais la mesure est de 2,1 s. Quelle démarche proposes-tu ?",
        "Ne conclus pas sur la seule simulation.",
        "Vérifier le protocole et l'incertitude, reproduire l'essai, identifier les paramètres réels, comparer le modèle et le système, puis modifier la solution si la non-conformité est confirmée."
      ]
    ]
  ],
  [
    "si-t-asservissement-erreur",
    "terminale",
    "Asservissement : consigne, erreur et correction proportionnelle",
    [
      "asservissement proportionnel",
      "erreur de consigne",
      "correcteur proportionnel",
      "saturation commande"
    ],
    [
      "Calculer l'erreur de suivi",
      "Appliquer une correction proportionnelle",
      "Interpréter la saturation"
    ],
    [
      [
        "Comparer consigne et mesure",
        "Un asservissement utilise une mesure de la sortie pour ajuster la commande. L'erreur e = r − y compare la consigne r et la sortie mesurée y, exprimées dans des unités cohérentes.",
        "Pour une consigne de position de 100 mm et une mesure de 92 mm, l'erreur vaut +8 mm ; un dépassement de consigne produirait une erreur négative."
      ],
      [
        "Correction proportionnelle",
        "Un correcteur proportionnel délivre une commande u = K_p e dans le modèle étudié. Le gain détermine l'amplitude de la réaction à une erreur donnée ; ses unités dépendent des signaux.",
        "Si K_p = 0,5 V/mm et e = 8 mm, la commande calculée vaut 4 V. L'unité du gain assure une commande en volts."
      ],
      [
        "Limites et comportement dynamique",
        "Un actionneur réel peut être saturé par une limite de tension, courant ou vitesse. Augmenter le gain n'améliore pas nécessairement tous les critères ; les dépassements et oscillations doivent être étudiés.",
        "Si la commande est limitée à 5 V et que le modèle demande 7 V, l'actionneur ne reçoit au plus que 5 V dans la convention étudiée."
      ]
    ],
    [
      [
        "Consigne",
        "Valeur de sortie souhaitée."
      ],
      [
        "Erreur",
        "Différence entre consigne et mesure."
      ],
      [
        "Saturation",
        "Limitation d'un signal à une plage admissible."
      ]
    ],
    [
      [
        "La consigne de vitesse vaut 120 tr/min et la mesure 105 tr/min. Calcule l'erreur.",
        "Utilise consigne moins mesure.",
        "e = 120−105 = +15 tr/min. Le signe positif signifie que la vitesse mesurée est inférieure à la consigne.",
        "calcul"
      ],
      [
        "Une erreur de 6 mm et un gain de 0,8 V/mm donnent quelle commande ?",
        "Multiplie l'erreur par le gain.",
        "u = 0,8 × 6 = 4,8 V. On obtient la tension de commande théorique avant application des limites.",
        "calcul"
      ],
      [
        "Un correcteur demande 9 V alors que l'actionneur est limité à 6 V. Explique l'effet et un risque d'augmenter encore le gain.",
        "Compare commande calculée et réalisable.",
        "La commande appliquée est saturée à 6 V. Augmenter le gain ne rend pas cette commande réalisable et peut modifier défavorablement les transitoires ou provoquer des oscillations selon le système."
      ]
    ]
  ]
]);
