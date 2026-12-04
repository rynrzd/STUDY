import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

/** Chapitres approfondis : six activités distinctes et trois parties de cours. */
export const ENRICHISSEMENT_CYCLE_TERMINAL = chapitresEditoriaux([
  {
    "fiche": {
      "id": "hggsp-1-democratie-institutions",
      "matiere": "HGGSP",
      "niveau": "premiere",
      "voie": "generale",
      "type": "histoire",
      "titre": "Démocratie : participation et contre-pouvoirs",
      "resume": "Dans une démocratie directe, les citoyens prennent eux-mêmes certaines décisions. Dans une démocratie représentative, ils élisent des représentants qui décident en leur nom. Ces deux mécanismes peuvent coexister.",
      "source": "https://eduscol.education.gouv.fr/5802/programmes-et-ressources-en-histoire-geographie-geopolitique-et-sciences-politiques-voie-g",
      "sourceTitre": "Éduscol · HGGSP au lycée"
    },
    "motsCles": [
      "démocratie",
      "démocratie directe",
      "démocratie représentative",
      "contre-pouvoirs",
      "pluralisme",
      "citoyenneté",
      "Athènes"
    ],
    "objectifs": [
      "Comparer démocratie directe et représentative",
      "Identifier les garanties de l'État de droit",
      "Interpréter des données de participation"
    ],
    "parties": [
      {
        "id": "principes",
        "titre": "Participation et représentation",
        "paragraphes": [
          "Dans une démocratie directe, les citoyens prennent eux-mêmes certaines décisions. Dans une démocratie représentative, ils élisent des représentants qui décident en leur nom. Ces deux mécanismes peuvent coexister.",
          "À Athènes au Ve siècle avant notre ère, les citoyens participaient directement à l'assemblée. Les femmes, les esclaves et les étrangers résidents étaient exclus de la citoyenneté : participation directe ne signifie donc pas égalité universelle."
        ]
      },
      {
        "id": "garanties",
        "titre": "Les garanties d'un État de droit",
        "paragraphes": [
          "Une élection n'est pas une garantie suffisante de démocratie. Les libertés d'expression et d'association, le pluralisme, les élections libres et les contrôles du pouvoir sont nécessaires à son fonctionnement.",
          "Les pouvoirs publics sont soumis au droit. Une justice indépendante peut contrôler la légalité des décisions et protéger des droits. L'étude des institutions doit distinguer les textes et leur application effective."
        ]
      },
      {
        "id": "participation",
        "titre": "Mesurer et interpréter la participation",
        "paragraphes": [
          "La participation politique ne se limite pas au vote : elle comprend notamment les engagements associatifs et les débats publics. L'abstention peut avoir des motivations diverses et parfois des causes matérielles.",
          "Le taux de participation se calcule en divisant le nombre de votants par celui des électeurs inscrits, puis en multipliant par 100. Une baisse de ce taux ne permet pas, à elle seule, de connaître les motivations des abstentionnistes."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Pluralisme",
        "definition": "Coexistence de plusieurs opinions et courants politiques."
      },
      {
        "terme": "État de droit",
        "definition": "Système où les pouvoirs publics sont soumis au droit."
      },
      {
        "terme": "Abstention",
        "definition": "Non-participation d'un électeur inscrit à un scrutin."
      }
    ],
    "exercices": [
      {
        "id": "hggsp-1-democratie-institutions-1",
        "partieId": "principes",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle situation illustre une démocratie représentative ?",
        "indice": "Repère qui prend les décisions au nom des électeurs.",
        "correction": "Les citoyens élisent des représentants qui prennent des décisions en leur nom.",
        "choix": [
          "Une assemblée héréditaire décide seule",
          "Les électeurs choisissent leurs représentants",
          "Tous votent directement chaque loi"
        ],
        "bonneReponse": 1
      },
      {
        "id": "hggsp-1-democratie-institutions-2",
        "partieId": "principes",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "redaction",
        "enonce": "Pourquoi Athènes ne correspond-elle pas au suffrage universel contemporain ?",
        "indice": "Distingue les habitants des citoyens habilités à participer.",
        "correction": "Seuls les citoyens peuvent participer à la vie politique athénienne. Les femmes, les esclaves et les étrangers résidents en sont exclus : la citoyenneté ne concerne qu'une partie de la population."
      },
      {
        "id": "hggsp-1-democratie-institutions-3",
        "partieId": "garanties",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Un pays fictif organise des élections, mais interdit aux opposants de publier leurs idées. Explique la limite démocratique.",
        "indice": "Examine les conditions dans lesquelles les électeurs peuvent choisir.",
        "correction": "Sans liberté d'expression et pluralisme effectif, les électeurs ne peuvent pas librement comparer les options politiques. L'existence d'un scrutin ne suffit donc pas à garantir la démocratie."
      },
      {
        "id": "hggsp-1-democratie-institutions-4",
        "partieId": "participation",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Dans une commune fictive, 7 200 des 12 000 inscrits votent. Calcule participation et abstention.",
        "indice": "Prends le nombre total d'inscrits comme dénominateur.",
        "correction": "Participation : 7 200/12 000 × 100 = 60 %. Abstention : 40 %, soit 4 800 inscrits. Un vote blanc n'est pas une abstention."
      },
      {
        "id": "hggsp-1-democratie-institutions-5",
        "partieId": "garanties",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique pourquoi une majorité élue peut être légitime sans disposer d'un pouvoir illimité.",
        "indice": "Distingue le mandat électoral des limites imposées par le droit.",
        "correction": "La majorité tire sa légitimité du vote mais demeure soumise au droit. Les libertés de l'opposition et les contrôles indépendants contribuent à empêcher les abus : la démocratie articule décision majoritaire et garantie des droits."
      },
      {
        "id": "hggsp-1-democratie-institutions-6",
        "partieId": "participation",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "La participation passe de 70 % à 55 %. Peut-on affirmer que tous les abstentionnistes rejettent la démocratie ?",
        "indice": "Distingue une évolution statistique et les motivations individuelles.",
        "correction": "Non. La baisse de 15 points décrit un changement de participation, mais ne révèle pas les motivations individuelles. Il faut étudier les conditions du scrutin et d'autres données, notamment des enquêtes."
      }
    ],
    "precisionSource": "Parcours original AvecStudy, lié au programme de référence Éduscol cité. Les activités et corrigés sont rédigés pour la banque et ne revendiquent aucune validation officielle."
  },
  {
    "fiche": {
      "id": "ses-t-chomage-indicateurs",
      "matiere": "SES",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "Chômage : mesurer, expliquer et agir",
      "resume": "La population active regroupe les personnes en emploi et les chômeurs. Au sens du BIT, le chômage implique notamment l'absence d'emploi, la disponibilité et une recherche active d'emploi ou un emploi trouvé qui commence prochainement selon les critères retenus.",
      "source": "https://eduscol.education.gouv.fr/5838/programmes-et-ressources-en-sciences-economiques-et-sociales-voie-gt",
      "sourceTitre": "Éduscol · SES au lycée"
    },
    "motsCles": [
      "chômage",
      "population active",
      "taux de chômage",
      "chômage structurel",
      "chômage conjoncturel",
      "appariement",
      "politique de l'emploi"
    ],
    "objectifs": [
      "Calculer le taux de chômage",
      "Distinguer chômage structurel et conjoncturel",
      "Relier une politique au mécanisme économique"
    ],
    "parties": [
      {
        "id": "mesure",
        "titre": "Mesurer le chômage",
        "paragraphes": [
          "La population active regroupe les personnes en emploi et les chômeurs. Au sens du BIT, le chômage implique notamment l'absence d'emploi, la disponibilité et une recherche active d'emploi ou un emploi trouvé qui commence prochainement selon les critères retenus.",
          "Le taux de chômage est le nombre de chômeurs rapporté à la population active. Les inactifs ne figurent pas au dénominateur. Le halo autour du chômage comprend des personnes souhaitant travailler mais ne remplissant pas tous les critères du chômage."
        ]
      },
      {
        "id": "causes",
        "titre": "Expliquer les causes du chômage",
        "paragraphes": [
          "Le chômage conjoncturel est lié aux fluctuations de l'activité économique. Lorsque les commandes diminuent, les entreprises peuvent réduire leur production et leurs recrutements, ce qui augmente le risque de chômage.",
          "Le chômage structurel correspond à des caractéristiques durables du marché du travail, comme l'inadéquation des qualifications aux emplois proposés ou les difficultés d'appariement. Les deux mécanismes peuvent coexister."
        ]
      },
      {
        "id": "politiques",
        "titre": "Comparer les politiques de l'emploi",
        "paragraphes": [
          "Un soutien de la demande peut contribuer à relancer l'activité lorsque les entreprises manquent de débouchés. Son efficacité dépend des conditions économiques et des modalités de mise en œuvre.",
          "La formation et l'accompagnement peuvent réduire certaines difficultés d'appariement. Il faut examiner les causes du chômage, les résultats mesurés et les éventuels effets indésirables avant d'évaluer une politique."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Population active",
        "definition": "Ensemble des personnes en emploi et des chômeurs."
      },
      {
        "terme": "Appariement",
        "definition": "Mise en relation des emplois et des travailleurs."
      },
      {
        "terme": "Chômage conjoncturel",
        "definition": "Chômage lié aux fluctuations de l'activité économique."
      }
    ],
    "exercices": [
      {
        "id": "ses-t-chomage-indicateurs-1",
        "partieId": "mesure",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "À quel ensemble rapporte-t-on le nombre de chômeurs pour calculer le taux de chômage ?",
        "indice": "Les personnes inactives ne sont pas incluses.",
        "correction": "Le dénominateur est la population active, qui regroupe les personnes en emploi et les chômeurs.",
        "choix": [
          "La population totale",
          "La population active",
          "Les seuls salariés"
        ],
        "bonneReponse": 1
      },
      {
        "id": "ses-t-chomage-indicateurs-2",
        "partieId": "mesure",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Une économie fictive compte 900 personnes en emploi, 100 chômeurs et 250 inactifs. Calcule le taux de chômage.",
        "indice": "Additionne d'abord les personnes en emploi et les chômeurs.",
        "correction": "La population active vaut 900 + 100 = 1 000. Le taux vaut 100/1 000 × 100 = 10 %. Les 250 inactifs ne sont pas comptés."
      },
      {
        "id": "ses-t-chomage-indicateurs-3",
        "partieId": "causes",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "redaction",
        "enonce": "Une entreprise réduit ses recrutements à cause d'une baisse de commandes pendant une récession. Quel mécanisme illustre ce cas ?",
        "indice": "Relie le volume de commandes aux besoins en personnel.",
        "correction": "Il s'agit d'un mécanisme conjoncturel : la baisse de la demande réduit l'activité et les besoins de main-d'œuvre. Elle ne prouve pas à elle seule une insuffisance des compétences."
      },
      {
        "id": "ses-t-chomage-indicateurs-4",
        "partieId": "causes",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Des postes de maintenance restent vacants et les chômeurs disponibles n'ont pas les qualifications demandées. Explique ce phénomène.",
        "indice": "Compare les qualifications recherchées et celles disponibles.",
        "correction": "Il s'agit d'une difficulté d'appariement entre qualifications disponibles et besoins des entreprises. Une formation adaptée peut contribuer à réduire cette inadéquation structurelle."
      },
      {
        "id": "ses-t-chomage-indicateurs-5",
        "partieId": "mesure",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "calcul",
        "enonce": "Sur 1 000 actifs, 100 sont chômeurs. Vingt deviennent inactifs sans retrouver d'emploi. Calcule le nouveau taux.",
        "indice": "Le numérateur et le dénominateur changent ensemble.",
        "correction": "Le nombre de chômeurs devient 80 et la population active 980. Le taux est 80/980 × 100 ≈ 8,16 %. Il baisse sans création d'emploi, ce qui montre la nécessité d'examiner aussi les effectifs."
      },
      {
        "id": "ses-t-chomage-indicateurs-6",
        "partieId": "politiques",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Compare les objectifs d'une politique de formation et d'une relance de la demande face au chômage.",
        "indice": "Associe chaque instrument au mécanisme sur lequel il agit.",
        "correction": "La formation vise notamment les inadéquations durables entre qualifications et emplois. Une relance de la demande peut répondre à une insuffisance d'activité. Le choix dépend du diagnostic et les effets doivent être évalués."
      }
    ],
    "precisionSource": "Parcours original AvecStudy, lié au programme de référence Éduscol cité. Les activités et corrigés sont rédigés pour la banque et ne revendiquent aucune validation officielle."
  },
  {
    "fiche": {
      "id": "nsi-t-graphes-parcours",
      "matiere": "NSI",
      "niveau": "terminale",
      "voie": "generale",
      "type": "technologie",
      "titre": "Graphes : représentation et parcours BFS/DFS",
      "resume": "Un graphe associe des sommets et des relations entre ces sommets. Dans un graphe non orienté, une arête relie deux sommets sans imposer de direction. Dans un graphe orienté, un arc possède un sens.",
      "source": "https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g",
      "sourceTitre": "Éduscol · NSI au lycée"
    },
    "motsCles": [
      "graphes",
      "parcours de graphe",
      "sommet",
      "arête",
      "BFS",
      "DFS",
      "liste d'adjacence",
      "parcours en largeur",
      "parcours en profondeur"
    ],
    "objectifs": [
      "Construire une liste d'adjacence",
      "Distinguer BFS et DFS",
      "Gérer les cycles et contrôler la terminaison"
    ],
    "parties": [
      {
        "id": "modeliser",
        "titre": "Représenter les relations",
        "paragraphes": [
          "Un graphe associe des sommets et des relations entre ces sommets. Dans un graphe non orienté, une arête relie deux sommets sans imposer de direction. Dans un graphe orienté, un arc possède un sens.",
          "Une liste d'adjacence indique les voisins de chaque sommet. Les arêtes non orientées A–B, A–C et B–D donnent les listes A:[B,C], B:[A,D], C:[A], D:[B]. Chaque arête apparaît des deux côtés."
        ]
      },
      {
        "id": "parcourir",
        "titre": "Parcours en largeur et profondeur",
        "paragraphes": [
          "Le parcours en largeur, BFS, explore les sommets par distance croissante en nombre d'arêtes depuis le départ. Une file FIFO traite en premier les sommets découverts en premier. BFS calcule des distances minimales dans un graphe non pondéré.",
          "Le parcours en profondeur, DFS, explore une branche avant de revenir aux autres voisins. Il peut utiliser une pile ou des appels récursifs. L'ordre exact des visites dépend de l'ordre dans lequel les voisins sont examinés."
        ]
      },
      {
        "id": "verifier",
        "titre": "Éviter les cycles et les oublis",
        "paragraphes": [
          "Dans un graphe cyclique, un parcours sans mémorisation peut revenir indéfiniment sur les mêmes sommets. Un ensemble de sommets visités permet de traiter chacun une seule fois ; en largeur, on peut marquer les sommets à l'ajout dans la file.",
          "Un parcours depuis un sommet A ne visite que les sommets accessibles depuis A. Pour explorer toutes les composantes d'un graphe non orienté, on relance un parcours depuis chaque sommet encore non visité."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Sommet",
        "definition": "Objet représenté dans un graphe."
      },
      {
        "terme": "Liste d'adjacence",
        "definition": "Structure associant à chaque sommet ses voisins."
      },
      {
        "terme": "File FIFO",
        "definition": "Structure où le premier élément ajouté est retiré en premier."
      }
    ],
    "exercices": [
      {
        "id": "nsi-t-graphes-parcours-1",
        "partieId": "modeliser",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Dans un réseau d'amis représenté par un graphe non orienté, que désigne une arête ?",
        "indice": "Une arête représente une relation entre objets.",
        "correction": "Une arête représente une relation réciproque entre deux sommets et non l'identité de l'un des sommets.",
        "choix": [
          "Une relation réciproque entre deux sommets",
          "Un nom de sommet",
          "La capacité de la mémoire"
        ],
        "bonneReponse": 0
      },
      {
        "id": "nsi-t-graphes-parcours-2",
        "partieId": "modeliser",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Écris les listes d'adjacence du graphe non orienté dont les arêtes sont A–B, B–C et A–D.",
        "indice": "Inscris chaque arête dans les deux listes concernées.",
        "correction": "A:[B,D], B:[A,C], C:[B], D:[A]. Une arête non orientée apparaît dans les listes de chacun des deux sommets."
      },
      {
        "id": "nsi-t-graphes-parcours-3",
        "partieId": "parcourir",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Avec A:[B,C], B:[A,D], C:[A,E], D:[B], E:[C], donne l'ordre BFS depuis A en utilisant l'ordre des voisins indiqué.",
        "indice": "Suis une file FIFO en ajoutant B puis C avant D et E.",
        "correction": "L'ordre est A, B, C, D, E. La file traite B puis C avant les nouveaux voisins. Les sommets déjà découverts ne sont pas ajoutés de nouveau."
      },
      {
        "id": "nsi-t-graphes-parcours-4",
        "partieId": "parcourir",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle structure sert habituellement au parcours en profondeur itératif ?",
        "indice": "Compare l'ordre LIFO et l'ordre FIFO.",
        "correction": "Une pile LIFO, dont le dernier élément ajouté est retiré en premier, permet d'explorer une branche avant de revenir en arrière.",
        "choix": [
          "Une file FIFO obligatoire",
          "Une pile LIFO",
          "Une constante"
        ],
        "bonneReponse": 1
      },
      {
        "id": "nsi-t-graphes-parcours-5",
        "partieId": "verifier",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Dans le triangle A–B–C–A, pourquoi un parcours récursif sans ensemble de sommets visités peut-il ne jamais finir ?",
        "indice": "Observe le retour possible vers le sommet d'origine.",
        "correction": "Depuis A, la procédure peut appeler B, qui peut rappeler A, sans fin. Il faut marquer un sommet comme visité avant d'explorer les voisins et ignorer ceux déjà visités."
      },
      {
        "id": "nsi-t-graphes-parcours-6",
        "partieId": "parcourir",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi BFS trouve-t-il une distance minimale en nombre d'arêtes dans un graphe non pondéré, alors que DFS ne le garantit pas ?",
        "indice": "Raisonne sur l'ordre des couches de distance.",
        "correction": "BFS explore successivement les couches de distance 0, 1, 2, etc. La première découverte d'un sommet donne donc une distance minimale. DFS peut explorer une longue branche avant un chemin plus court."
      }
    ],
    "precisionSource": "Parcours original AvecStudy, lié au programme de référence Éduscol cité. Les activités et corrigés sont rédigés pour la banque et ne revendiquent aucune validation officielle."
  },
  {
    "fiche": {
      "id": "espagnol-t-subjonctif-souhait",
      "matiere": "Espagnol",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "El presente de subjuntivo : souhait, nécessité et doute",
      "resume": "Pour les verbes réguliers en -ar, les terminaisons du présent du subjonctif sont -e, -es, -e, -emos, -éis, -en. Pour les verbes en -er et -ir, elles sont -a, -as, -a, -amos, -áis, -an.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Espagnol au lycée"
    },
    "motsCles": [
      "subjonctif espagnol",
      "presente de subjuntivo",
      "subjuntivo",
      "quiero que",
      "es necesario que",
      "dudo que",
      "ojalá"
    ],
    "objectifs": [
      "Reconnaître les déclencheurs du subjonctif",
      "Former les formes régulières et irrégulières",
      "Choisir entre infinitif et subordonnée"
    ],
    "parties": [
      {
        "id": "former",
        "titre": "Former le présent du subjonctif",
        "paragraphes": [
          "Pour les verbes réguliers en -ar, les terminaisons du présent du subjonctif sont -e, -es, -e, -emos, -éis, -en. Pour les verbes en -er et -ir, elles sont -a, -as, -a, -amos, -áis, -an.",
          "Hablar donne hable, hables, hable, hablemos, habléis, hablen. Comer donne coma, comas, coma, comamos, comáis, coman. Certains verbes sont irréguliers : ser donne sea et ir donne vaya au singulier."
        ]
      },
      {
        "id": "choisir",
        "titre": "Employer le mode selon le sens",
        "paragraphes": [
          "Quiero que vengas exprime une volonté concernant une autre personne. Es necesario que estudies exprime une nécessité. Dudo que sea cierto exprime un doute : ces constructions appellent le subjonctif.",
          "Le seul mot que ne suffit pas à choisir le mode. Creo que es cierto exprime une croyance affirmative avec l'indicatif, tandis que No creo que sea cierto appelle généralement le subjonctif dans cette construction."
        ]
      },
      {
        "id": "ecrire",
        "titre": "Choisir l'infinitif ou la subordonnée",
        "paragraphes": [
          "Lorsque le sujet de querer est aussi celui de l'action souhaitée, on utilise normalement l'infinitif : Quiero estudiar. Avec un autre sujet, on peut construire Quiero que estudies.",
          "Pour rédiger, souligne le déclencheur, identifie le sujet de chaque proposition et choisis le mode verbal. Relis les terminaisons : une forme mal conjuguée peut changer le sens ou la personne."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Subjuntivo",
        "definition": "Mode verbal utilisé notamment dans certaines subordonnées de volonté ou de doute."
      },
      {
        "terme": "Indicativo",
        "definition": "Mode employé notamment dans les affirmations."
      },
      {
        "terme": "Infinitivo",
        "definition": "Forme non conjuguée, par exemple hablar."
      }
    ],
    "exercices": [
      {
        "id": "espagnol-t-subjonctif-souhait-1",
        "partieId": "former",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Choisis la forme de hablar au subjonctif présent avec yo.",
        "indice": "Les verbes en -ar prennent ici la terminaison -e.",
        "correction": "La forme attendue est hable. Hablo est à l'indicatif présent et hablé au passé simple.",
        "choix": [
          "Hablo",
          "Hable",
          "Hablé"
        ],
        "bonneReponse": 1
      },
      {
        "id": "espagnol-t-subjonctif-souhait-2",
        "partieId": "choisir",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Complète Es necesario que tú ___ (estudiar) et justifie le mode choisi.",
        "indice": "Repère l'expression de nécessité et le sujet tú.",
        "correction": "Es necesario que tú estudies. La nécessité introduit ici le subjonctif et la deuxième personne du singulier de estudiar donne estudies."
      },
      {
        "id": "espagnol-t-subjonctif-souhait-3",
        "partieId": "former",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Conjugue comer au présent du subjonctif avec nosotros, puis ser avec ella.",
        "indice": "Comer prend -amos avec nosotros ; mémorise sea pour ser.",
        "correction": "Nosotros comamos et ella sea. Comer suit les terminaisons régulières des verbes en -er ; ser présente une forme irrégulière."
      },
      {
        "id": "espagnol-t-subjonctif-souhait-4",
        "partieId": "ecrire",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Comment exprimer « Je veux étudier » si le même sujet accomplit les deux actions ?",
        "indice": "Les deux verbes ont pour sujet la même personne.",
        "correction": "Quiero estudiar. L'infinitif convient lorsque le sujet de querer est aussi celui de estudiar.",
        "choix": [
          "Quiero estudiar",
          "Quiero que tú estudies",
          "Quiero estudié"
        ],
        "bonneReponse": 0
      },
      {
        "id": "espagnol-t-subjonctif-souhait-5",
        "partieId": "choisir",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique la différence entre Creo que es cierto et No creo que sea cierto.",
        "indice": "Observe la négation et le changement de mode verbal.",
        "correction": "La première phrase affirme une croyance et emploie ici l'indicatif es. La seconde exprime le rejet ou le doute et emploie le subjonctif sea dans la construction standard étudiée."
      },
      {
        "id": "espagnol-t-subjonctif-souhait-6",
        "partieId": "ecrire",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Écris trois phrases en espagnol : un souhait pour toi, un souhait pour un ami et une nécessité pour cet ami.",
        "indice": "Vérifie si le sujet de la principale et celui de l'action sont identiques.",
        "correction": "Exemple : Quiero aprender español. Quiero que mi amigo aprenda español. Es necesario que mi amigo practique. Le premier utilise l'infinitif, les autres une subordonnée au subjonctif."
      }
    ],
    "precisionSource": "Parcours original AvecStudy, lié au programme de référence Éduscol cité. Les activités et corrigés sont rédigés pour la banque et ne revendiquent aucune validation officielle."
  }
] satisfies readonly NouveauChapitre[]);
