import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_SIN = lotEditorial({"matiere":"Systèmes d'information et numérique","voie":"technologique","serie":"STI2D","type":"technologie","source":"https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d","sourceTitre":"Éduscol · Systèmes d'information et numérique"}, [
  [
    "sin-t-binaire",
    "terminale",
    "Codage numérique : binaire et hexadécimal",
    [
      "binaire hexadécimal",
      "conversion binaire",
      "base 16"
    ],
    [
      "Lire un entier binaire",
      "Convertir en hexadécimal",
      "Déterminer les valeurs possibles"
    ],
    [
      [
        "Bases de numération",
        "Dans un entier non signé en base deux, chaque position représente une puissance de deux. Le bit de droite correspond à 2⁰ ; les suivantes valent 2¹, 2², etc.",
        "Le mot 1011₂ vaut 8+0+2+1=11 en décimal. Une représentation sur quatre bits permet de coder les valeurs non signées de 0 à 15."
      ],
      [
        "Hexadécimal et regroupement",
        "L'hexadécimal utilise seize chiffres, de 0 à 9 puis A à F pour dix à quinze. Chaque chiffre hexadécimal correspond à un groupe de quatre bits.",
        "Le mot 1101 0110₂ correspond à D6₁₆, soit 13×16+6=214. Avec N bits, il existe exactement 2^N configurations possibles."
      ]
    ],
    [
      [
        "Bit",
        "chiffre binaire"
      ],
      [
        "Hexadécimal",
        "numération en base seize"
      ],
      [
        "Non signé",
        "codage sans signe"
      ]
    ],
    [
      [
        "Convertis 11001₂ en décimal en détaillant les poids.",
        "Additionne les puissances correspondant aux bits à 1.",
        "16+8+1=25. Les positions des bits nuls ne contribuent pas à la valeur."
      ],
      [
        "Convertis 1010 1111₂ en hexadécimal puis en décimal.",
        "Groupe les bits par quatre et convertis chaque groupe.",
        "1010=A et 1111=F ; AF₁₆=10×16+15=175 en décimal.",
        "calcul"
      ],
      [
        "Pourquoi 256 ne peut-il pas être représenté en non signé sur huit bits ?",
        "Calcule le maximum des 2⁸ configurations.",
        "Huit bits représentent 256 valeurs, de 0 à 255 inclus. Le nombre 256 nécessite au moins neuf bits dans ce codage.",
        "calcul"
      ]
    ]
  ],
  [
    "sin-t-uart",
    "terminale",
    "Communication série UART : trame, débit et erreurs",
    [
      "UART",
      "communication série asynchrone",
      "bit de départ"
    ],
    [
      "Identifier une trame",
      "Calculer la durée d'une transmission UART en comptant les bits de données et de trame",
      "Vérifier la compatibilité"
    ],
    [
      [
        "Transmission série",
        "Une liaison UART asynchrone transmet des bits successifs sans horloge partagée séparée. Les équipements doivent utiliser un débit et une structure de trame compatibles.",
        "Une trame courante 8N1 contient un bit de départ, huit bits de données, aucune parité et un bit d'arrêt, soit dix bits transmis par octet utile."
      ],
      [
        "Débit et fiabilité",
        "Dans le modèle binaire étudié, 9 600 bauds correspondent à 9 600 symboles binaires par seconde. Une trame de dix bits dure environ 1,04 ms à ce débit.",
        "Des réglages ou niveaux électriques incompatibles et du bruit peuvent causer des erreurs. Une parité éventuelle détecte certains motifs, pas toutes les erreurs."
      ]
    ],
    [
      [
        "UART",
        "émetteur-récepteur asynchrone série"
      ],
      [
        "Baud",
        "symboles par seconde"
      ],
      [
        "8N1",
        "huit données sans parité et un arrêt"
      ]
    ],
    [
      [
        "Combien de bits transmet-on pour un octet utile en configuration 8N1 ?",
        "Compte départ, données et arrêt.",
        "Dix bits : un départ, huit données et un arrêt, sans bit de parité."
      ],
      [
        "Calcule la durée minimale de transmission de 96 octets en 8N1 à 9 600 bits/s sans pause.",
        "Multiplie les octets par dix puis divise par le débit.",
        "96×10/9 600=0,1 s dans les conditions continues indiquées.",
        "calcul"
      ],
      [
        "Pourquoi deux modules au même débit peuvent-ils ne pas communiquer ?",
        "Examine la trame et les conditions électriques.",
        "Les structures de trame, niveaux électriques, polarités ou câblages peuvent être incompatibles. Le débit seul ne garantit pas l'interopérabilité."
      ]
    ]
  ],
  [
    "sin-t-automate",
    "terminale",
    "Automates à états : transitions et événements",
    [
      "automate à états",
      "machine à états finis",
      "transition événement"
    ],
    [
      "Définir les états d'un automate et les conditions qui déclenchent chaque transition",
      "Écrire les transitions",
      "Tester les événements inattendus"
    ],
    [
      [
        "Comportement par états",
        "Un automate représente un système par un ensemble fini d'états et de transitions déclenchées par des événements ou conditions. L'état mémorise une partie de l'histoire.",
        "Une lampe commandée par un bouton peut avoir deux états, éteinte et allumée. Chaque appui valide déclenche une transition vers l'autre état."
      ],
      [
        "Transitions et priorités",
        "Une transition précise sa condition et l'état cible ; certaines actions peuvent dépendre de l'état courant ou de la transition. Il faut traiter les événements simultanés.",
        "Une porte automatique distingue fermée, ouverture, ouverte et fermeture. Un obstacle détecté en fermeture doit conduire à un comportement défini par les exigences de sécurité."
      ]
    ],
    [
      [
        "État",
        "situation mémorisée"
      ],
      [
        "Transition",
        "passage entre états"
      ],
      [
        "Événement",
        "occurrence déclenchant éventuellement une transition"
      ]
    ],
    [
      [
        "Décris les transitions d'une lampe à deux états commandée par un bouton.",
        "Un appui valide change l'état courant.",
        "Éteinte devient allumée à l'appui et inversement ; sans appui valide, l'état reste inchangé."
      ],
      [
        "Un distributeur attend un paiement puis délivre un produit. Propose trois états.",
        "Sépare attente, autorisation et action.",
        "Attente de paiement, paiement validé, délivrance. La fin de délivrance ramène à l'attente selon les conditions prévues."
      ],
      [
        "Pourquoi définir une priorité pour deux événements contradictoires simultanés ?",
        "Pense au déterminisme et à la sécurité.",
        "Sans règle explicite, le comportement peut être ambigu. Il faut définir une transition déterministe compatible avec les exigences et la tester."
      ]
    ]
  ],
  [
    "sin-t-filtrage",
    "terminale",
    "Traitement numérique : moyenne glissante et réactivité",
    [
      "moyenne glissante",
      "filtrage numérique",
      "retard filtre"
    ],
    [
      "Calculer une moyenne glissante",
      "Distinguer variation et bruit",
      "Comparer des fenêtres"
    ],
    [
      [
        "Lisser des mesures",
        "Une moyenne glissante remplace chaque valeur par la moyenne d'un ensemble d'échantillons récents. Elle peut atténuer certaines fluctuations rapides d'une mesure.",
        "Pour 10, 12 et 11, la moyenne vaut 11. Lorsqu'une valeur 13 arrive, la fenêtre de trois valeurs devient 12, 11, 13 et donne 12."
      ],
      [
        "Longueur de fenêtre",
        "Une fenêtre plus longue peut réduire davantage certaines variations rapides, mais augmente souvent le retard de la réponse aux changements. Le choix dépend du signal.",
        "Pour une mesure passant brusquement de 0 à 10, une moyenne sur quatre échantillons augmente progressivement plutôt que de suivre immédiatement le nouveau niveau."
      ]
    ],
    [
      [
        "Échantillon",
        "valeur mesurée à un instant"
      ],
      [
        "Fenêtre",
        "ensemble de valeurs utilisées"
      ],
      [
        "Lissage",
        "réduction de certaines fluctuations"
      ]
    ],
    [
      [
        "Calcule la moyenne glissante de 8, 10 et 12.",
        "Additionne les valeurs et divise par trois.",
        "(8+10+12)/3=10, valeur filtrée obtenue pour cette fenêtre.",
        "calcul"
      ],
      [
        "Une fenêtre contient 0, 0, 0, 10. Calcule sa moyenne et compare-la à la dernière mesure.",
        "Divise la somme des quatre échantillons par quatre.",
        "La moyenne vaut 2,5 alors que la dernière mesure vaut 10 : le filtre réagit progressivement.",
        "calcul"
      ],
      [
        "Pourquoi un filtre fortement lissant peut-il gêner une détection d'obstacle rapide ?",
        "Compare retard et réduction du bruit.",
        "Le filtre peut retarder la détection d'une variation réelle importante. La méthode et les seuils doivent satisfaire le délai de réaction requis."
      ]
    ]
  ],
  [
    "sin-t-tests",
    "terminale",
    "Validation logicielle : cas nominaux, limites et défauts",
    [
      "tests logiciel embarqué",
      "cas limites",
      "défaut capteur"
    ],
    [
      "Définir un résultat attendu",
      "Construire des cas de test",
      "Distinguer échec et absence de test"
    ],
    [
      [
        "Tester une exigence",
        "Un test compare un résultat observé à un résultat attendu établi avant l'exécution. Il précise les entrées, les conditions et le critère de succès ou d'échec.",
        "Pour une alarme active lorsque T>50 °C, un test à 51 °C doit vérifier l'activation ; un test à 49 °C doit vérifier la désactivation dans le modèle défini."
      ],
      [
        "Frontières et défauts",
        "Les frontières de décision sont importantes : une condition stricte diffère d'une condition incluant l'égalité. Il faut également examiner les données invalides.",
        "Un capteur indisponible ne doit pas être interprété automatiquement comme une température de zéro. Un comportement explicite doit être prévu puis testé."
      ]
    ],
    [
      [
        "Cas nominal",
        "situation courante prévue"
      ],
      [
        "Cas limite",
        "frontière de décision"
      ],
      [
        "Oracle",
        "résultat de référence d'un test"
      ]
    ],
    [
      [
        "Pour T>50 °C, donne les sorties attendues à 49, 50 et 51 °C.",
        "La condition stricte ne comprend pas l'égalité.",
        "49 : inactive ; 50 : inactive ; 51 : active. Ces trois cas vérifient la frontière stricte."
      ],
      [
        "Propose un test lorsque la mesure de température est absente.",
        "Définis le comportement attendu avant l'essai.",
        "Fournir une donnée absente et vérifier le signalement du défaut ou le mode dégradé spécifié, sans traiter la donnée comme valide."
      ],
      [
        "Pourquoi dix tests réussis ne démontrent-ils pas l'absence de tout défaut ?",
        "Distingue les cas vérifiés des situations possibles.",
        "Les tests couvrent seulement les scénarios effectivement joués et les propriétés vérifiées. Les interactions et états non testés peuvent contenir des défauts."
      ]
    ]
  ]
]);
