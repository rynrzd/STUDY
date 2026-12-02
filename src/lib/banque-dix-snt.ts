import { lotEditorial } from "./banque-lots-editoriaux.ts";
export const DIX_SNT = lotEditorial({"matiere":"SNT","voie":"toutes","type":"technologie","source":"https://eduscol.education.gouv.fr/5841/programmes-et-ressources-en-sciences-numeriques-et-technologie-voie-gt","sourceTitre":"Éduscol · SNT"}, [
  [
    "snt-2-internet-routage",
    "seconde",
    "Internet : paquets, adresses IP et routage",
    [
      "routage internet",
      "paquets IP",
      "adresse IP",
      "routeur"
    ],
    [
      "Distinguer Internet et Web",
      "Décrire le trajet des paquets",
      "Comprendre les limites d'une adresse IP"
    ],
    [
      [
        "Un réseau de réseaux",
        "Internet relie des réseaux informatiques grâce à des protocoles communs. Le Web est un service utilisant Internet, parmi d'autres services tels que la messagerie.",
        "Une page Web est obtenue par des échanges entre un navigateur et un serveur ; ces échanges circulent sur des réseaux interconnectés."
      ],
      [
        "Paquets et routeurs",
        "Des données peuvent être découpées en paquets. Les routeurs transmettent les paquets selon des informations de routage, afin de les rapprocher de leur destination.",
        "Deux paquets d'un même échange peuvent emprunter des chemins différents si le réseau ou le routage change."
      ],
      [
        "Adresses et fiabilité",
        "Une adresse IP identifie une interface dans un contexte réseau ; elle ne permet pas à elle seule d'identifier une personne. TCP peut assurer notamment la remise ordonnée de données et la retransmission.",
        "Si un paquet TCP est perdu, le protocole peut détecter l'absence de données et retransmettre selon ses mécanismes."
      ]
    ],
    [
      [
        "Paquet",
        "Unité de données transmise sur un réseau."
      ],
      [
        "Routeur",
        "Équipement qui transmet des paquets entre réseaux."
      ],
      [
        "Adresse IP",
        "Adresse utilisée par le protocole Internet."
      ]
    ],
    [
      [
        "Explique la différence entre Internet et le Web à partir d'un exemple.",
        "Distingue infrastructure et service.",
        "Internet relie les réseaux ; le Web est un service de consultation de ressources, généralement via HTTP(S), qui utilise cette infrastructure."
      ],
      [
        "Un paquet doit passer de A à C via B. Quel rôle joue le routeur B ?",
        "Décris la décision de transmission.",
        "B examine les informations de destination et choisit une interface ou un prochain saut selon sa table de routage, pour rapprocher le paquet de C."
      ],
      [
        "Pourquoi une adresse IP observée dans un journal ne suffit-elle pas à attribuer un acte à une personne précise ?",
        "Pense aux équipements et connexions partagés.",
        "Une IP peut être partagée entre appareils, changer dans le temps ou correspondre à un intermédiaire. Il faut d'autres preuves contextualisées avant une attribution."
      ]
    ]
  ],
  [
    "snt-2-photographie-numerique",
    "seconde",
    "Photographie numérique : pixels, résolution et encodage",
    [
      "photographie numérique",
      "pixels",
      "résolution image",
      "codage RGB",
      "compression image"
    ],
    [
      "Calculer le nombre de pixels",
      "Relier codage et taille brute",
      "Distinguer compression avec et sans pertes"
    ],
    [
      [
        "Image matricielle",
        "Une image matricielle est une grille de pixels dont chaque pixel possède une valeur de couleur. La définition indique le nombre de pixels en largeur et en hauteur.",
        "Une image de 1920 × 1080 contient 2 073 600 pixels, indépendamment de la taille physique de l'écran."
      ],
      [
        "Couleur et taille des données",
        "Dans un modèle RGB à 8 bits par composante, un pixel utilise 24 bits, soit trois octets hors autres données. La taille brute est le produit du nombre de pixels par les octets par pixel.",
        "Une image RGB de 100 × 100 pixels occupe 30 000 octets de données brutes dans ce modèle, car chaque pixel demande trois octets."
      ],
      [
        "Compression et métadonnées",
        "Une compression sans pertes permet de retrouver exactement les données initiales ; une compression avec pertes accepte certaines différences pour réduire la taille. Des métadonnées peuvent contenir date, appareil ou localisation.",
        "La suppression d'une donnée de localisation avant partage peut protéger la vie privée ; elle ne modifie pas nécessairement les pixels visibles."
      ]
    ],
    [
      [
        "Pixel",
        "Élément d'une image matricielle."
      ],
      [
        "RGB",
        "Codage par composantes rouge, verte et bleue."
      ],
      [
        "Métadonnée",
        "Information descriptive associée à un fichier."
      ]
    ],
    [
      [
        "Calcule le nombre de pixels d'une image de 800 × 600.",
        "Multiplie largeur et hauteur.",
        "800 × 600 = 480 000 pixels. Ce décompte concerne les positions de la grille, pas encore les octets.",
        "calcul"
      ],
      [
        "Une image RGB de 400 × 300 utilise 24 bits par pixel. Calcule la taille brute en octets.",
        "Convertis 24 bits en trois octets.",
        "400 × 300 × 3 = 360 000 octets, sans en-tête ni compression.",
        "calcul"
      ],
      [
        "Pourquoi une image enregistrée en JPEG peut-elle être plus légère mais ne pas restituer exactement les pixels initiaux ?",
        "Distingue réduction de taille et reconstruction exacte.",
        "Le JPEG usuel utilise une compression avec pertes qui modifie certaines informations de l'image. Le fichier est plus petit, mais la reconstruction des pixels n'est généralement pas identique à l'original."
      ]
    ]
  ],
  [
    "snt-2-objets-connectes",
    "seconde",
    "Informatique embarquée et objets connectés : acquisition et action",
    [
      "objets connectés",
      "informatique embarquée",
      "microcontrôleur",
      "capteur actionneur"
    ],
    [
      "Identifier les composants d'un objet connecté",
      "Décrire un algorithme embarqué",
      "Distinguer fonctionnement local et réseau"
    ],
    [
      [
        "Un calculateur dans un objet",
        "Un système embarqué intègre un calculateur dédié à une fonction dans un objet. Il peut traiter des informations de capteurs et piloter des actionneurs avec des contraintes de mémoire et d'énergie.",
        "Un thermostat mesure la température, compare une valeur à une consigne et peut commander un relais selon la logique prévue."
      ],
      [
        "Algorithme de commande",
        "Une boucle de commande acquiert une mesure, vérifie les conditions puis produit une action. Les cas limites, comme une mesure indisponible, doivent être traités explicitement.",
        "Un éclairage peut s'activer lorsque la luminosité est faible et que la présence est détectée, selon des seuils définis."
      ],
      [
        "Connexion et protection des données",
        "Un objet connecté échange des informations avec d'autres équipements via un réseau. Certaines fonctions peuvent rester locales, tandis que des fonctions distantes dépendent de la connexion.",
        "Un équipement peut continuer à enregistrer une température sans Internet et synchroniser les mesures plus tard ; la conception doit préciser ce comportement."
      ]
    ],
    [
      [
        "Microcontrôleur",
        "Circuit intégrant notamment un processeur et des périphériques."
      ],
      [
        "Actionneur",
        "Composant réalisant une action physique."
      ],
      [
        "Système embarqué",
        "Calculateur intégré à un dispositif pour une fonction donnée."
      ]
    ],
    [
      [
        "Identifie le capteur et l'actionneur dans un système qui arrose selon l'humidité du sol.",
        "Cherche ce qui mesure puis ce qui agit.",
        "Le capteur mesure l'humidité ; une électrovanne ou pompe commandée agit sur l'apport d'eau."
      ],
      [
        "Écris une règle de commande d'une lampe si présence vraie et luminosité inférieure à 100 lux.",
        "Combine les deux conditions.",
        "Si présence ET luminosité < 100 lux, allumer ; sinon éteindre. Prévoir ensuite une nouvelle lecture, selon la fréquence choisie."
      ],
      [
        "Pourquoi un verrou connecté doit-il prévoir le comportement en cas de perte de réseau ?",
        "Distingue service local et commande distante.",
        "La perte de réseau peut rendre une commande distante indisponible. Il faut définir une solution locale compatible avec la sécurité et les usages, tester la panne et ne pas supposer que le réseau est toujours disponible."
      ]
    ]
  ],
  [
    "snt-2-donnees-format-csv",
    "seconde",
    "Fichiers CSV : séparateurs, types de données et qualité",
    [
      "fichier CSV",
      "séparateur CSV",
      "données tabulaires",
      "valeurs manquantes"
    ],
    [
      "Lire une ligne et son en-tête",
      "Repérer les valeurs manquantes",
      "Contrôler les unités et types"
    ],
    [
      [
        "Structurer une table",
        "Un fichier CSV représente des données tabulaires sous forme de lignes et de champs séparés. Le séparateur peut varier selon les conventions ; les champs contenant ce séparateur peuvent être entourés de guillemets.",
        "Avec l'en-tête ville;temperature et la ligne Lille;18, la valeur 18 appartient à la colonne temperature."
      ],
      [
        "Types et cohérence",
        "Une valeur lue dans un fichier texte doit être interprétée selon son type : texte, nombre, date ou autre. Des formats différents peuvent produire un tri incorrect ou une conversion impossible.",
        "Les chaînes '10' et '2' triées lexicalement ne suivent pas forcément l'ordre numérique ; il faut convertir la colonne avant un calcul."
      ],
      [
        "Qualité avant calcul",
        "Les valeurs manquantes, doublons et unités différentes doivent être identifiés avant d'agréger les données. Une case vide ne signifie pas automatiquement zéro.",
        "Une série de températures 10, vide, 20 ne doit pas être moyennée comme 10, 0, 20 sans justifier cette convention."
      ]
    ],
    [
      [
        "CSV",
        "Format textuel de données tabulaires séparées."
      ],
      [
        "En-tête",
        "Ligne donnant les noms des colonnes."
      ],
      [
        "Valeur manquante",
        "Donnée absente ou non renseignée."
      ]
    ],
    [
      [
        "Dans nom;note suivi de Lina;14, identifie les deux colonnes et la valeur de note.",
        "Utilise le point-virgule comme séparateur.",
        "Les colonnes sont nom et note ; Lina est le nom, 14 la note."
      ],
      [
        "Calcule la moyenne des valeurs renseignées 8, vide, 12, 16, sans remplacer la case vide.",
        "Compte uniquement les trois valeurs disponibles.",
        "(8+12+16)/3 = 12. Il faut signaler une valeur manquante sur quatre.",
        "calcul"
      ],
      [
        "Deux colonnes de température contiennent des valeurs en °C et en K. Pourquoi faut-il harmoniser avant une moyenne ?",
        "Compare les unités et leur origine.",
        "Les valeurs ne sont pas directement comparables. Convertir toutes les mesures dans une même unité, par exemple T(°C)=T(K)−273,15, puis vérifier les données avant le calcul."
      ]
    ]
  ],
  [
    "snt-2-droit-image-traces",
    "seconde",
    "Publication numérique : métadonnées, traces et droits",
    [
      "traces numériques",
      "droit à l'image",
      "métadonnées EXIF",
      "publication numérique"
    ],
    [
      "Identifier des informations visibles et invisibles",
      "Distinguer accès et autorisation de réutilisation",
      "Choisir une publication responsable"
    ],
    [
      [
        "Traces et métadonnées",
        "Une publication peut révéler son contenu visible mais aussi des informations associées : date, nom de fichier ou métadonnées de localisation. Les services peuvent également enregistrer des journaux de connexion.",
        "Une photographie de paysage peut contenir des coordonnées enregistrées par l'appareil même si aucune adresse n'apparaît dans l'image."
      ],
      [
        "Accès et réutilisation",
        "Un contenu accessible sur Internet n'est pas automatiquement libre de droits. Il faut distinguer droit d'auteur, licence et respect de la vie privée ou de l'image des personnes.",
        "Une photographie sous licence autorisant la réutilisation avec attribution peut néanmoins nécessiter d'examiner d'autres droits liés aux personnes représentées."
      ],
      [
        "Limiter les risques",
        "Avant une publication, on vérifie la nécessité des informations partagées, les paramètres de visibilité et les autorisations pertinentes. Une suppression ultérieure ne garantit pas la disparition de toutes les copies.",
        "Partager une image dans un groupe restreint limite sa diffusion initiale, mais un destinataire peut en faire une copie ; il faut donc éviter les données inutiles."
      ]
    ],
    [
      [
        "EXIF",
        "Format de métadonnées associé à certains fichiers photographiques."
      ],
      [
        "Licence",
        "Autorisation de réutilisation selon des conditions."
      ],
      [
        "Trace numérique",
        "Information produite ou conservée par une activité numérique."
      ]
    ],
    [
      [
        "Donne un exemple d'information qui peut être présente dans un fichier photo sans apparaître dans ses pixels.",
        "Pense aux métadonnées de l'appareil.",
        "La date de prise de vue ou, si enregistrées, les coordonnées géographiques peuvent être présentes dans les métadonnées."
      ],
      [
        "Pourquoi une image trouvée sur un site public n'est-elle pas nécessairement réutilisable dans un exposé publié en ligne ?",
        "Distingue visibilité et autorisation.",
        "La mise en ligne ne supprime pas le droit d'auteur. Il faut vérifier la licence, les conditions d'utilisation et les éventuelles exceptions applicables, ainsi que les autres droits concernés."
      ],
      [
        "Propose trois vérifications avant de publier une photo de groupe scolaire sur Internet.",
        "Pense aux personnes, aux données cachées et à la visibilité.",
        "Vérifier les autorisations requises, supprimer les métadonnées inutiles, choisir une visibilité adaptée et respecter les règles de l'établissement. Ne pas publier si les conditions ne sont pas réunies."
      ]
    ]
  ]
]);
