import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_NSI = lotEditorial({"matiere":"NSI","voie":"generale","type":"technologie","source":"https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g","sourceTitre":"Éduscol · NSI"}, [
  [
    "nsi-1-tri",
    "premiere",
    "Algorithmes de tri : insertion et coût en comparaisons",
    [
      "tri par insertion",
      "algorithme de tri",
      "complexité"
    ],
    [
      "Tracer un tri par insertion",
      "Compter des opérations",
      "Comparer les entrées"
    ],
    [
      [
        "Principe du tri par insertion",
        "Le tri par insertion construit progressivement une partie triée. À chaque étape, il insère le prochain élément à sa position parmi les éléments déjà traités.",
        "Pour [4,2,3], on insère 2 avant 4 puis 3 entre 2 et 4. La liste devient [2,3,4], et la partie traitée reste triée à chaque étape."
      ],
      [
        "Coût et invariant",
        "Dans une mise en œuvre usuelle, le coût au pire est quadratique en nombre d'éléments, car chaque insertion peut déplacer de nombreux éléments. Une entrée déjà triée est plus favorable.",
        "Un invariant utile indique que le préfixe traité est trié et contient les mêmes éléments qu'avant le tri de ce préfixe. Cette propriété contribue à expliquer la correction."
      ]
    ],
    [
      [
        "Invariant",
        "propriété préservée pendant l'exécution"
      ],
      [
        "Préfixe",
        "partie initiale d'une séquence"
      ],
      [
        "Complexité",
        "évolution du coût avec la taille de l'entrée"
      ]
    ],
    [
      [
        "Trace le tri par insertion de [5,1,4,2].",
        "Insère chaque valeur dans le préfixe déjà trié.",
        "Après 1 : [1,5,4,2] ; après 4 : [1,4,5,2] ; après 2 : [1,2,4,5]."
      ],
      [
        "Compare le nombre de déplacements entre une liste croissante et décroissante pour le tri par insertion."
      ],
      [
        "Observe la position où chaque nouvel élément doit être inséré."
      ],
      [
        "Une liste croissante n'exige généralement aucun déplacement interne ; une décroissante oblige souvent à déplacer tout le préfixe à chaque étape."
      ],
      [
        "Explique pourquoi le préfixe trié ne suffit pas comme invariant si des valeurs sont perdues pendant le tri."
      ],
      [
        "Un tri doit conserver les éléments et leurs occurrences."
      ],
      [
        "Il faut vérifier que le préfixe contient aussi exactement les éléments initiaux concernés. Une liste ordonnée mais amputée de valeurs ne constitue pas un tri correct."
      ]
    ]
  ],
  [
    "nsi-1-representation",
    "premiere",
    "Représentation des entiers : binaire et complément à deux",
    [
      "complément à deux",
      "entiers signés",
      "codage binaire"
    ],
    [
      "Convertir un entier non signé",
      "Lire un entier signé",
      "Identifier un dépassement de capacité"
    ],
    [
      [
        "Entiers et bases",
        "Un mot de n bits représente 2^n configurations. En non signé, les valeurs vont de 0 à 2^n−1 ; chaque bit représente une puissance de deux."
      ],
      [
        "Sur huit bits, 00000101 représente 5 en non signé. Les mêmes bits peuvent être interprétés selon une convention signée différente lorsque le bit de poids fort vaut 1."
      ]
    ],
    [
      [
        "Complément à deu",
        "Complément à deux"
      ],
      [
        "En complément à deux sur n bits, le bit de poids fort a un poids −2^(n−1), les autres conservent leurs poids positifs. Les valeurs vont de −2^(n−1) à 2^(n−1)−1",
        "En complément à deux sur n bits, le bit de poids fort a un poids −2^(n−1), les autres conservent leurs poids positifs. Les valeurs vont de −2^(n−1) à 2^(n−1)−1."
      ],
      [
        "Sur huit bits, 11111111 représente −1, tandis que 10000000 représente −128. Une opération peut dépasser la plage représentable si la taille est fixe",
        "Sur huit bits, 11111111 représente −1, tandis que 10000000 représente −128. Une opération peut dépasser la plage représentable si la taille est fixe."
      ]
    ],
    [
      [
        "Bit:unité binaire",
        "Poids fort:position de valeur absolue maximale",
        "Dépassement:résultat hors plage du codage"
      ],
      [
        "Convertis 101101₂ en entier non signé décimal.",
        "Additionne les poids des bits égaux à 1.",
        "32+8+4+1=45, dans la convention non signée.",
        "calcul"
      ],
      [
        "Lis 11111110 en complément à deux sur huit bits."
      ],
      [
        "Le premier bit a un poids négatif de −128."
      ],
      [
        "−128+64+32+16+8+4+2=−2 dans ce codage signé.",
        "calcul"
      ],
      [
        "Pourquoi additionner 127 et 1 peut-il poser problème sur huit bits signés ?",
        "Compare 128 à la borne supérieure du codage."
      ],
      [
        "128 dépasse le maximum +127. Selon le langage et le système, le dépassement peut produire une erreur ou une valeur tronquée ; la convention doit être connue."
      ]
    ]
  ],
  [
    "nsi-t-arbres",
    "terminale",
    "Arbres binaires : racine, parcours et hauteur",
    [
      "arbre binaire",
      "parcours infixe",
      "hauteur arbre"
    ],
    [
      "Identifier les nœuds et feuilles",
      "Effectuer un parcours infixe",
      "Calculer une hauteur selon une convention"
    ],
    [
      [
        "Structure arborescente",
        "Un arbre est une structure hiérarchique composée de nœuds reliés par des relations parent-enfant. Un arbre binaire possède au plus deux enfants par nœud."
      ],
      [
        "La racine n'a pas de parent et une feuille n'a pas d'enfant. Le sous-arbre gauche et le sous-arbre droit peuvent être étudiés récursivement."
      ]
    ],
    [
      [
        "Parcours et mesure",
        "Parcours et mesures"
      ],
      [
        "Un parcours préfixe visite racine, gauche, droite ; un parcours infixe visite gauche, racine, droite ; un parcours suffixe visite gauche, droite, racine",
        "Un parcours préfixe visite racine, gauche, droite ; un parcours infixe visite gauche, racine, droite ; un parcours suffixe visite gauche, droite, racine."
      ],
      [
        "En prenant la hauteur comme nombre maximal d'arêtes entre la racine et une feuille, un arbre constitué d'une seule racine a une hauteur de zéro",
        "En prenant la hauteur comme nombre maximal d'arêtes entre la racine et une feuille, un arbre constitué d'une seule racine a une hauteur de zéro."
      ]
    ],
    [
      [
        "Racine:nœud initial sans parent",
        "Feuille:nœud sans enfant",
        "Hauteur:longueur maximale d'un chemin descendant selon la convention"
      ],
      [
        "Un arbre possède une racine A et deux feuilles B et C. Donne son parcours préfixe."
      ],
      [
        "Visite la racine avant les sous-arbres."
      ],
      [
        "Le parcours préfixe est A, B, C si B est à gauche et C à droite."
      ],
      [
        "Donne le parcours infixe pour A, avec B à gauche et C à droite ; B a D comme enfant gauche."
      ],
      [
        "Visite tout le sous-arbre gauche avant la racine."
      ],
      [
        "L'ordre est D, B, A, C. Le parcours de B commence par son enfant gauche D."
      ],
      [
        "Pourquoi un parcours infixe d'un arbre binaire quelconque ne produit-il pas forcément une liste triée ?",
        "Distingue arbre binaire et arbre binaire de recherche."
      ],
      [
        "L'ordre trié nécessite une propriété d'organisation des valeurs, par exemple celle d'un arbre binaire de recherche. Un arbre binaire quelconque ne la garantit pas."
      ]
    ]
  ],
  [
    "nsi-t-processus",
    "terminale",
    "Systèmes d'exploitation : processus, concurrence et ordonnancement",
    [
      "processus",
      "ordonnancement",
      "concurrence processus"
    ],
    [
      "Distinguer programme et processus",
      "Expliquer le partage du processeur",
      "Identifier une situation d'interblocage"
    ],
    [
      [
        "Programme et exécution",
        "Un programme est un ensemble d'instructions ; un processus est une instance en cours d'exécution disposant notamment d'un état et de ressources. Plusieurs processus peuvent exécuter un même programme."
      ],
      [
        "Le système d'exploitation organise l'accès au processeur et aux ressources. Sur un seul cœur, il peut alterner rapidement l'exécution des processus."
      ]
    ],
    [
      [
        "Concurrence et ressource",
        "Concurrence et ressources"
      ],
      [
        "Des processus concurrents peuvent partager des ressources et nécessiter des mécanismes de synchronisation. Une mauvaise coordination peut provoquer des résultats dépendant de l'ordre d'exécution",
        "Des processus concurrents peuvent partager des ressources et nécessiter des mécanismes de synchronisation. Une mauvaise coordination peut provoquer des résultats dépendant de l'ordre d'exécution."
      ]
    ],
    [
      [
        "Un interblocage peut survenir si A détient une ressource attendue par B et attend une autre ressource détenue par B, sans possibilité de progression dans les conditions considérées."
      ],
      [
        "Processus:instance d'un programme en exécution",
        "Ordonnancement:choix des tâches exécutées",
        "Interblocage:situation d'attente mutuelle empêchant la progression"
      ],
      [
        "Pourquoi ouvrir deux fenêtres d'une même application peut-il créer plusieurs processus ?",
        "Distingue le fichier programme des instances exécutées."
      ],
      [
        "Une application peut créer plusieurs instances ou processus auxiliaires du même programme, chacun possédant son propre état d'exécution."
      ],
      [
        "Comment un ordinateur à un seul cœur peut-il sembler exécuter plusieurs programmes simultanément ?",
        "Pense à l'alternance de tâches et aux interruptions."
      ],
      [
        "L'ordonnanceur répartit le temps processeur en alternant les tâches. La rapidité des changements donne une impression de simultanéité."
      ],
      [
        "A détient R1 et attend R2 ; B détient R2 et attend R1. Explique une stratégie de prévention."
      ],
      [
        "Cherche une règle qui évite l'attente circulaire."
      ],
      [
        "Imposer un ordre global d'acquisition des ressources, par exemple toujours R1 avant R2, peut empêcher ce cycle si tous les processus respectent la règle."
      ]
    ]
  ]
]);
