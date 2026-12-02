import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

/** Quatorze sujets supplémentaires du lycée, rédigés indépendamment. */
export const ENRICHISSEMENT_PROGRAMMES = chapitresEditoriaux([
  {
    "fiche": {
      "id": "snt-2-gps-cartographie",
      "matiere": "SNT",
      "niveau": "seconde",
      "voie": "toutes",
      "type": "technologie",
      "titre": "Localisation et cartographie numérique : coordonnées, GPS et itinéraires",
      "resume": "La latitude situe une position au nord ou au sud de l'équateur, tandis que la longitude la situe à l'est ou à l'ouest du méridien de Greenwich. Des coordonnées en degrés décimaux doivent préciser leur ordre et leur signe.",
      "source": "https://eduscol.education.gouv.fr/5820/programmes-et-ressources-en-sciences-numeriques-et-technologie-voie-gt",
      "sourceTitre": "Éduscol · SNT au lycée"
    },
    "motsCles": [
      "cartographie numérique",
      "géolocalisation",
      "GPS",
      "latitude longitude",
      "itinéraire"
    ],
    "objectifs": [
      "Lire des coordonnées géographiques",
      "Expliquer le principe de localisation satellite",
      "Comparer les critères d'un itinéraire"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Coordonnées et localisation par satellite",
        "paragraphes": [
          "La latitude situe une position au nord ou au sud de l'équateur, tandis que la longitude la situe à l'est ou à l'ouest du méridien de Greenwich. Des coordonnées en degrés décimaux doivent préciser leur ordre et leur signe.",
          "Un récepteur GNSS, tel qu'un récepteur GPS, estime sa position à partir de signaux de plusieurs satellites. Il mesure notamment des temps de propagation ; quatre satellites au moins permettent en principe d'estimer trois coordonnées et le décalage d'horloge du récepteur."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Calculer et interpréter un itinéraire",
        "paragraphes": [
          "Une carte numérique associe des données géographiques à une représentation. Un itinéraire peut être calculé sur un réseau de routes représenté par un graphe dont les intersections constituent les sommets et les tronçons les relations.",
          "Le trajet le plus court en distance n'est pas nécessairement le plus rapide : vitesse autorisée, circulation, type de voie et restrictions peuvent changer le coût des déplacements. La localisation d'un appareil est aussi une donnée personnelle à protéger lorsqu'elle est associée à un individu."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Latitude",
        "definition": "Position angulaire au nord ou au sud de l'équateur."
      },
      {
        "terme": "Longitude",
        "definition": "Position angulaire à l'est ou à l'ouest du méridien de Greenwich."
      },
      {
        "terme": "GNSS",
        "definition": "Système mondial de navigation par satellite."
      }
    ],
    "exercices": [
      {
        "id": "snt-2-gps-cartographie-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Une latitude de −12° indique quelle position par rapport à l'équateur ?",
        "indice": "Repère la convention de signe de la latitude.",
        "correction": "Le signe négatif correspond à une latitude sud, donc à 12 degrés au sud de l'équateur.",
        "choix": [
          "Au nord",
          "Au sud",
          "À l'est"
        ],
        "bonneReponse": 1
      },
      {
        "id": "snt-2-gps-cartographie-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Pourquoi un récepteur GPS ne se contente-t-il pas d'un unique satellite pour déterminer sa position ?",
        "indice": "Distingue une contrainte de distance et une position unique.",
        "correction": "Un seul signal ne fixe pas une position unique dans l'espace. Plusieurs distances estimées permettent de contraindre les coordonnées et de tenir compte du décalage de l'horloge du récepteur."
      },
      {
        "id": "snt-2-gps-cartographie-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un trajet de 12 km dure 24 minutes ; un autre de 15 km dure 20 minutes. Compare leurs vitesses moyennes.",
        "indice": "Convertis les durées en heures avant de diviser.",
        "correction": "Premier trajet : 12/0,4 = 30 km/h. Second : 15/(1/3) = 45 km/h. Le second est plus long mais dure moins longtemps."
      },
      {
        "id": "snt-2-gps-cartographie-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi une application de cartographie doit-elle distinguer l'autorisation ponctuelle de localisation et son historique ?",
        "indice": "Compare les informations nécessaires et celles accumulées dans le temps.",
        "correction": "La localisation ponctuelle peut suffire pour un itinéraire. L'historique révèle davantage sur les déplacements et habitudes. Une application doit limiter la collecte au besoin réel et permettre un choix éclairé."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "arts-1-lumiere-contraste",
      "matiere": "Arts",
      "niveau": "premiere",
      "voie": "generale",
      "type": "methode",
      "titre": "Lumière et clair-obscur : construire le volume et l'atmosphère",
      "resume": "La valeur tonale désigne le degré de clarté d'une zone, du plus sombre au plus clair. Dans une représentation figurative, les transitions de valeurs peuvent suggérer le volume d'un objet et la position de la source lumineuse.",
      "source": "https://eduscol.education.gouv.fr/5772/programmes-et-ressources-en-arts-plastiques-voie-gt",
      "sourceTitre": "Éduscol · Arts au lycée"
    },
    "motsCles": [
      "clair-obscur",
      "ombre portée",
      "lumière directionnelle",
      "valeurs tonales",
      "modelé"
    ],
    "objectifs": [
      "Distinguer ombre propre et ombre portée",
      "Analyser la direction de la lumière",
      "Relier contraste et intention artistique"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Observer les valeurs et la source lumineuse",
        "paragraphes": [
          "La valeur tonale désigne le degré de clarté d'une zone, du plus sombre au plus clair. Dans une représentation figurative, les transitions de valeurs peuvent suggérer le volume d'un objet et la position de la source lumineuse.",
          "L'ombre propre appartient à la partie de l'objet moins éclairée. L'ombre portée se projette sur une autre surface lorsque l'objet intercepte la lumière. Leur forme et leur netteté dépendent notamment de la direction et de l'étendue de la source."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Construire une intention par le contraste",
        "paragraphes": [
          "Le clair-obscur utilise des contrastes entre zones lumineuses et sombres pour structurer l'image, mettre en évidence un sujet ou produire une atmosphère. Un fort contraste n'implique pas automatiquement une seule interprétation : il faut observer le contexte de l'œuvre.",
          "Dans une pratique plastique, on peut réaliser plusieurs études d'un même objet en déplaçant la source lumineuse. Comparer les résultats permet de distinguer les contraintes physiques de la lumière et les choix expressifs du dessin ou de la photographie."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Clair-obscur",
        "definition": "Organisation expressive des rapports entre lumière et ombre."
      },
      {
        "terme": "Ombre propre",
        "definition": "Partie moins éclairée de l'objet lui-même."
      },
      {
        "terme": "Ombre portée",
        "definition": "Ombre projetée par l'objet sur une autre surface."
      }
    ],
    "exercices": [
      {
        "id": "arts-1-lumiere-contraste-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "L'ombre d'une tasse projetée sur la table correspond à quelle notion ?",
        "indice": "Identifie la surface qui reçoit l'ombre.",
        "correction": "Il s'agit d'une ombre portée, produite lorsque la tasse intercepte la lumière et projette une zone sombre sur la table.",
        "choix": [
          "Ombre propre",
          "Ombre portée",
          "Reflet spéculaire"
        ],
        "bonneReponse": 1
      },
      {
        "id": "arts-1-lumiere-contraste-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une lampe se trouve à gauche d'une sphère opaque sur une table. Décris les zones d'ombre et de lumière attendues.",
        "indice": "Pars de la direction de la source et suis les rayons lumineux.",
        "correction": "La partie de la sphère tournée vers la lampe est éclairée, tandis que le côté opposé présente une ombre propre. L'ombre portée s'étend globalement du côté opposé à la lampe, selon sa hauteur et la géométrie."
      },
      {
        "id": "arts-1-lumiere-contraste-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Propose une composition où un visage éclairé attire l'attention au milieu d'un arrière-plan sombre.",
        "indice": "Choisis la zone la plus contrastée et justifie son rôle visuel.",
        "correction": "Exemple : placer le visage près du centre d'intérêt, utiliser une source latérale et limiter les valeurs claires du fond. Le contraste local guide le regard tout en laissant certaines parties du visage dans l'ombre."
      },
      {
        "id": "arts-1-lumiere-contraste-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi deux images utilisant un fort clair-obscur peuvent-elles produire des effets très différents ?",
        "indice": "Ne déduis pas l'intention de la seule présence de zones sombres.",
        "correction": "Le contraste dépend aussi de la composition, du sujet, des couleurs, du cadrage et du contexte. Une même technique peut évoquer l'intimité, le mystère ou la mise en scène selon ses relations avec les autres choix plastiques."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "etlv-t-compare-materials",
      "matiere": "ETLV",
      "niveau": "terminale",
      "voie": "technologique",
      "type": "methode",
      "titre": "Compare materials in English: properties and trade-offs",
      "resume": "When comparing materials, identify the property, its unit and the conditions of measurement. Density can be expressed in kg/m³; strength and stiffness are different properties. Avoid describing a material as better without specifying the relevant criterion.",
      "source": "https://eduscol.education.gouv.fr/5868/ressources-en-enseignement-technologique-en-langue-vivante-etlv-au-cycle-terminal-de-la-voie-technologique",
      "sourceTitre": "Éduscol · ETLV au lycée"
    },
    "motsCles": [
      "compare materials",
      "material properties",
      "trade-off",
      "lightweight",
      "recyclability"
    ],
    "objectifs": [
      "Comparer les propriétés en anglais",
      "Exprimer une concession",
      "Justifier un choix technique à partir de données"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Describe measurable material properties",
        "paragraphes": [
          "When comparing materials, identify the property, its unit and the conditions of measurement. Density can be expressed in kg/m³; strength and stiffness are different properties. Avoid describing a material as better without specifying the relevant criterion.",
          "Use comparative structures such as lighter than, more expensive than or less rigid than. For numerical evidence, write The sample has a mass of 0.6 kg, whereas the other sample has a mass of 0.9 kg. Keep units consistent."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Explain a justified engineering choice",
        "paragraphes": [
          "A trade-off is a compromise between competing requirements. A lightweight material can reduce the mass of a product but may have a higher purchase cost. A reasoned recommendation states the priority and explains how the selected option satisfies it.",
          "Use linking expressions such as however, whereas and although to acknowledge limitations. Environmental claims also require evidence: recyclable does not mean that every product will actually be collected and recycled. State the conditions of the comparison."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Density",
        "definition": "Mass per unit volume."
      },
      {
        "terme": "Trade-off",
        "definition": "Compromise between competing requirements."
      },
      {
        "terme": "Stiffness",
        "definition": "Resistance to deformation under loading."
      }
    ],
    "exercices": [
      {
        "id": "etlv-t-compare-materials-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Which sentence correctly compares two materials by mass ?",
        "indice": "Choose the comparative construction with than.",
        "correction": "Sample A is lighter than sample B. The comparative lighter than specifies the criterion instead of making a vague claim.",
        "choix": [
          "A is lighter that B",
          "A is lighter than B",
          "A is more lightest B"
        ],
        "bonneReponse": 1
      },
      {
        "id": "etlv-t-compare-materials-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Translate into English: Le matériau A est moins cher, tandis que le matériau B est plus rigide.",
        "indice": "Use less expensive and stiffer with a contrast connector.",
        "correction": "Material A is less expensive, whereas material B is stiffer. The word whereas contrasts two distinct properties without confusing them."
      },
      {
        "id": "etlv-t-compare-materials-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Sample A weighs 0.8 kg and costs €12; sample B weighs 0.5 kg and costs €20. Recommend a sample if mass is the main priority.",
        "indice": "State the priority, give numerical evidence and acknowledge the cost.",
        "correction": "Sample B is preferable if mass is the main requirement because it is 0.3 kg lighter. However, it costs €8 more. The recommendation depends on whether the extra cost is acceptable."
      },
      {
        "id": "etlv-t-compare-materials-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Write a short technical recommendation that avoids claiming a recyclable material has zero environmental impact.",
        "indice": "Distinguish a material property from the actual outcome of its life cycle.",
        "correction": "Example: We recommend this material because it can be recycled in an appropriate collection system. However, its production and transport also consume resources, so a full comparison requires life-cycle data."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "espagnol-t-por-para",
      "matiere": "Espagnol",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "Por y para : exprimer cause, moyen, but et destination",
      "resume": "Por introduit souvent la cause, le moyen ou le passage par un lieu. Lo hice por necesidad signifie que je l'ai fait par nécessité ; enviar por correo signifie envoyer par courrier. Ces emplois ne se traduisent pas tous par le même mot français.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Espagnol au lycée"
    },
    "motsCles": [
      "por y para",
      "cause en espagnol",
      "para que",
      "por correo",
      "destinataire"
    ],
    "objectifs": [
      "Reconnaître les emplois courants de por",
      "Reconnaître les emplois courants de para",
      "Justifier un choix de préposition"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Exprimer une cause ou un moyen avec por",
        "paragraphes": [
          "Por introduit souvent la cause, le moyen ou le passage par un lieu. Lo hice por necesidad signifie que je l'ai fait par nécessité ; enviar por correo signifie envoyer par courrier. Ces emplois ne se traduisent pas tous par le même mot français.",
          "Dans Caminamos por el parque, por indique un espace parcouru. Dans Gracias por tu ayuda, il introduit la raison du remerciement. Il faut donc repérer le rapport de sens avant de choisir la préposition."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Exprimer un but ou une destination avec para",
        "paragraphes": [
          "Para introduit notamment le but, le destinataire ou une échéance : Estudio para aprender, Este regalo es para Ana, El trabajo es para mañana. Avec para suivi d'un infinitif, on exprime souvent le but d'une action.",
          "Lorsque le but concerne un autre sujet grammatical, la construction para que suivie du subjonctif est fréquente : Te lo explico para que lo entiendas. Les emplois étudiés sont des repères courants, pas une liste exhaustive de toutes les expressions espagnoles."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Por",
        "definition": "Préposition exprimant notamment la cause ou le moyen."
      },
      {
        "terme": "Para",
        "definition": "Préposition exprimant notamment le but ou le destinataire."
      },
      {
        "terme": "Para que",
        "definition": "Construction de but suivie du subjonctif."
      }
    ],
    "exercices": [
      {
        "id": "espagnol-t-por-para-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Complète Gracias ___ tu ayuda en choisissant la préposition appropriée.",
        "indice": "Identifie la raison pour laquelle on remercie.",
        "correction": "Gracias por tu ayuda. Por introduit ici la raison du remerciement, et non son destinataire.",
        "choix": [
          "por",
          "para",
          "sans préposition"
        ],
        "bonneReponse": 0
      },
      {
        "id": "espagnol-t-por-para-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis : Nous envoyons le document par courrier électronique.",
        "indice": "Repère le moyen par lequel le document est envoyé.",
        "correction": "Enviamos el documento por correo electrónico. Por introduit le moyen de transmission dans cette expression."
      },
      {
        "id": "espagnol-t-por-para-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Complète Estudio ___ aprobar el examen et Este mensaje es ___ Marta.",
        "indice": "Identifie le but dans la première phrase et le destinataire dans la seconde.",
        "correction": "Estudio para aprobar el examen : para introduit le but. Este mensaje es para Marta : para introduit le destinataire."
      },
      {
        "id": "espagnol-t-por-para-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique la différence de sens entre Lo hago por necesidad et Lo hago para aprender.",
        "indice": "Distingue ce qui motive l'action et ce qu'elle vise.",
        "correction": "Por necesidad exprime la cause ou la motivation de l'action ; para aprender exprime le but recherché. La première formulation répond à pourquoi au sens de cause, la seconde à dans quel objectif."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "allemand-t-passiv-werden",
      "matiere": "Allemand",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "Das Vorgangspassiv : décrire une action avec werden",
      "resume": "Le passif d'action allemand se construit avec werden conjugué et le participe II du verbe lexical. Der Techniker prüft das Gerät devient Das Gerät wird geprüft : le complément d'objet direct devient sujet de la phrase passive.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Allemand au lycée"
    },
    "motsCles": [
      "Vorgangspassiv",
      "werden Passiv",
      "passif allemand",
      "Partizip II",
      "wird gebaut"
    ],
    "objectifs": [
      "Former le passif d'action au présent",
      "Former le passif d'action au prétérit",
      "Choisir une formulation adaptée au procédé"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Construire le passif avec werden",
        "paragraphes": [
          "Le passif d'action allemand se construit avec werden conjugué et le participe II du verbe lexical. Der Techniker prüft das Gerät devient Das Gerät wird geprüft : le complément d'objet direct devient sujet de la phrase passive.",
          "Le verbe werden s'accorde avec ce nouveau sujet. Die Geräte werden geprüft utilise le pluriel. Dans une phrase déclarative principale, le verbe conjugué occupe normalement la deuxième position et le participe apparaît en fin de proposition."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Décrire un événement passé ou un processus",
        "paragraphes": [
          "Au prétérit, werden devient wurde au singulier ou wurden au pluriel : Das Gerät wurde geprüft. La forme du participe II ne change pas selon le temps ni le nombre du sujet dans cette construction.",
          "L'agent peut être ajouté avec von suivi du datif lorsqu'il est utile, mais il n'est pas obligatoire. Dans une description technique, on peut mettre les étapes au premier plan : Zuerst wird das Material geschnitten, dann wird es geprüft."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Vorgangspassiv",
        "definition": "Passif qui présente une action ou un processus."
      },
      {
        "terme": "Partizip II",
        "definition": "Participe passé allemand."
      },
      {
        "terme": "werden",
        "definition": "Auxiliaire du passif d'action."
      }
    ],
    "exercices": [
      {
        "id": "allemand-t-passiv-werden-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Choisis la phrase passive correcte au présent pour plusieurs machines contrôlées.",
        "indice": "Identifie le nombre du sujet puis l'auxiliaire.",
        "correction": "Die Maschinen werden geprüft. Le sujet pluriel exige werden ; geprüft est le participe II.",
        "choix": [
          "Die Maschinen wird geprüft",
          "Die Maschinen werden geprüft",
          "Die Maschinen werden prüfen"
        ],
        "bonneReponse": 1
      },
      {
        "id": "allemand-t-passiv-werden-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Transforme Der Techniker prüft das Gerät en une phrase passive.",
        "indice": "Déplace l'objet au début et garde le participe en fin.",
        "correction": "Das Gerät wird vom Techniker geprüft. Das Gerät devient sujet, wird est conjugué au singulier et vom Techniker indique l'agent au datif."
      },
      {
        "id": "allemand-t-passiv-werden-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis : Le pont a été construit en 2020, en utilisant le prétérit passif.",
        "indice": "Utilise wurde pour le sujet singulier die Brücke.",
        "correction": "Die Brücke wurde 2020 gebaut. Wurde marque le prétérit passif et gebaut est le participe II de bauen."
      },
      {
        "id": "allemand-t-passiv-werden-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Écris deux étapes d'un procédé en allemand au passif et explique pourquoi l'agent peut être omis.",
        "indice": "Utilise zuerst, dann et deux participes II.",
        "correction": "Exemple : Zuerst wird das Material geschnitten. Dann wird es verpackt. Le passif met les opérations au premier plan ; l'identité de la personne qui les effectue peut ne pas être pertinente."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "hggsp-t-histoire-memoires",
      "matiere": "HGGSP",
      "niveau": "terminale",
      "voie": "generale",
      "type": "histoire",
      "titre": "Histoire et mémoires : sources, témoignages et pluralité des récits",
      "resume": "La mémoire désigne des souvenirs et des représentations du passé, transmis individuellement ou collectivement. Elle peut évoluer en fonction des expériences vécues, du contexte familial, des commémorations et des débats publics.",
      "source": "https://eduscol.education.gouv.fr/5802/programmes-et-ressources-en-histoire-geographie-geopolitique-et-sciences-politiques-voie-g",
      "sourceTitre": "Éduscol · HGGSP au lycée"
    },
    "motsCles": [
      "histoire et mémoires",
      "mémoire collective",
      "témoignage historique",
      "commémoration",
      "critique des sources"
    ],
    "objectifs": [
      "Distinguer démarche historique et mémoire",
      "Analyser un témoignage dans son contexte",
      "Expliquer pourquoi plusieurs mémoires peuvent coexister"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Comprendre les différences entre histoire et mémoire",
        "paragraphes": [
          "La mémoire désigne des souvenirs et des représentations du passé, transmis individuellement ou collectivement. Elle peut évoluer en fonction des expériences vécues, du contexte familial, des commémorations et des débats publics.",
          "L'histoire est une démarche de connaissance qui confronte les sources, établit leur contexte et argumente ses interprétations. Un témoignage est précieux, mais il n'est ni automatiquement exhaustif ni dispensé de critique ; l'historien cherche à le comparer à d'autres documents."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interroger les usages publics du passé",
        "paragraphes": [
          "Une commémoration sélectionne des événements et des symboles afin de transmettre une signification du passé. Étudier une cérémonie implique de repérer ses organisateurs, sa date, son public et les événements mis en avant, sans confondre hommage et démonstration historique.",
          "Différents groupes peuvent retenir des expériences et des souvenirs distincts d'un même événement. L'étude historique cherche à comprendre ces différences et à vérifier les affirmations factuelles à partir de sources, sans supposer que toutes les interprétations ont la même solidité."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Mémoire collective",
        "definition": "Représentations partagées du passé au sein d'un groupe."
      },
      {
        "terme": "Témoignage",
        "definition": "Récit d'une expérience ou d'un événement par une personne."
      },
      {
        "terme": "Critique des sources",
        "definition": "Examen de la provenance, du contexte et de la portée d'un document."
      }
    ],
    "exercices": [
      {
        "id": "hggsp-t-histoire-memoires-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel geste relève d'une démarche historique rigoureuse à partir d'un témoignage ?",
        "indice": "Choisis la méthode qui vérifie la provenance et confronte les informations.",
        "correction": "Le comparer à d'autres sources et examiner son contexte permet de préciser sa portée et ses éventuelles limites.",
        "choix": [
          "Le considérer comme exhaustif",
          "Le comparer à des sources contextualisées",
          "Le rejeter parce qu'il est subjectif"
        ],
        "bonneReponse": 1
      },
      {
        "id": "hggsp-t-histoire-memoires-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Un témoin rapporte un événement plusieurs décennies après l'avoir vécu. Quels éléments faut-il examiner ?",
        "indice": "Distingue la date de l'événement et la date du récit.",
        "correction": "Il faut identifier la date du témoignage, le contexte de l'entretien, la position du témoin au moment des faits et les autres sources disponibles. Le décalage temporel n'annule pas sa valeur, mais invite à l'analyse critique."
      },
      {
        "id": "hggsp-t-histoire-memoires-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Deux groupes organisent des commémorations différentes d'un même événement. Explique comment analyser ce contraste.",
        "indice": "Compare ce qui est sélectionné et ce qui est laissé en retrait.",
        "correction": "On compare les organisateurs, les symboles, les discours, les publics et les expériences mises en avant. Ces choix éclairent des mémoires distinctes ; les faits historiques doivent être vérifiés indépendamment."
      },
      {
        "id": "hggsp-t-histoire-memoires-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi reconnaître la pluralité des mémoires ne signifie-t-il pas que toute affirmation sur le passé est historiquement valide ?",
        "indice": "Distingue la diversité des points de vue et la validation des faits.",
        "correction": "Les mémoires peuvent exprimer des vécus différents, mais les affirmations factuelles restent soumises à l'examen critique des sources. L'historien distingue les expériences rapportées, les interprétations et les faits documentés."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "sti2d-1-transmission-mecanique",
      "matiere": "STI2D",
      "niveau": "premiere",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Transmission mécanique : engrenages, rapports de vitesse et couple",
      "resume": "Deux roues dentées extérieures en prise tournent en sens opposés. Si la roue motrice possède Z1 dents et la roue menée Z2 dents, le rapport des normes des vitesses de rotation vaut N2/N1 = Z1/Z2, dans le modèle sans glissement.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · STI2D au lycée"
    },
    "motsCles": [
      "transmission mécanique",
      "rapport de transmission",
      "engrenages",
      "nombre de dents",
      "couple"
    ],
    "objectifs": [
      "Calculer un rapport de vitesse",
      "Identifier le sens de rotation",
      "Relier puissance mécanique et couple"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Comprendre un engrenage simple",
        "paragraphes": [
          "Deux roues dentées extérieures en prise tournent en sens opposés. Si la roue motrice possède Z1 dents et la roue menée Z2 dents, le rapport des normes des vitesses de rotation vaut N2/N1 = Z1/Z2, dans le modèle sans glissement.",
          "Une petite roue motrice entraînant une roue menée plus grande réduit la vitesse de sortie. L'intérêt d'une transmission dépend du besoin : entraîner rapidement un mécanisme ou produire un couple de sortie plus important, en tenant compte des pertes."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Relier vitesse, couple et puissance",
        "paragraphes": [
          "La puissance mécanique d'un arbre en rotation est P = Cω, où C est le couple en N·m et ω la vitesse angulaire en rad/s. Dans une transmission idéale sans pertes, la puissance de sortie est égale à la puissance d'entrée.",
          "Avec un rendement η, la puissance de sortie vaut η × P_entrée. Pour une réduction de vitesse, le couple de sortie peut augmenter, mais cette augmentation ne crée pas d'énergie : elle s'accompagne d'une baisse de vitesse et de pertes éventuelles."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Engrenage",
        "definition": "Transmission par roues dentées en prise."
      },
      {
        "terme": "Couple",
        "definition": "Grandeur caractérisant l'action mécanique de rotation."
      },
      {
        "terme": "Rapport de transmission",
        "definition": "Rapport entre vitesses de sortie et d'entrée selon la convention annoncée."
      }
    ],
    "exercices": [
      {
        "id": "sti2d-1-transmission-mecanique-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Une roue de 20 dents entraîne une roue de 60 dents à 900 tr/min. Calcule la vitesse de sortie.",
        "indice": "Divise le nombre de dents motrices par celui de la roue menée.",
        "correction": "N2 = 900 × 20/60 = 300 tr/min. La sortie tourne trois fois moins vite ; les roues extérieures tournent en sens opposés."
      },
      {
        "id": "sti2d-1-transmission-mecanique-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Deux roues dentées extérieures sont en prise directe. Quel est leur sens relatif de rotation ?",
        "indice": "Observe les mouvements tangents au point de contact.",
        "correction": "Elles tournent en sens opposés. Ajouter une roue intermédiaire extérieure inverse à nouveau le sens relatif entre la première et la dernière."
      },
      {
        "id": "sti2d-1-transmission-mecanique-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un arbre fournit un couple de 4 N·m à une vitesse de 25 rad/s. Calcule la puissance mécanique.",
        "indice": "Multiplie le couple par la vitesse angulaire.",
        "correction": "P = Cω = 4 × 25 = 100 W. Le couple et la vitesse angulaire doivent utiliser les unités cohérentes du système international."
      },
      {
        "id": "sti2d-1-transmission-mecanique-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "calcul",
        "enonce": "Une transmission reçoit 120 W, possède un rendement de 0,85 et une vitesse de sortie de 10 rad/s. Calcule le couple de sortie.",
        "indice": "Calcule d'abord la puissance utile avant de diviser par la vitesse.",
        "correction": "P_sortie = 120 × 0,85 = 102 W. C_sortie = 102/10 = 10,2 N·m. La différence de puissance vaut 18 W."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "maths-t-exponentielle",
      "matiere": "Mathématiques",
      "niveau": "terminale",
      "voie": "generale",
      "type": "mathematiques",
      "titre": "Fonction exponentielle : propriétés, dérivée et équations",
      "resume": "La fonction exponentielle exp est définie sur l'ensemble des réels et prend des valeurs strictement positives. Elle vérifie exp(0) = 1 et exp(a+b) = exp(a) × exp(b). On en déduit notamment exp(−a) = 1/exp(a).",
      "source": "https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt",
      "sourceTitre": "Éduscol · Mathématiques au lycée"
    },
    "motsCles": [
      "fonction exponentielle",
      "exp x",
      "exponentielle dérivée",
      "croissance exponentielle",
      "équation exponentielle"
    ],
    "objectifs": [
      "Utiliser les propriétés de l'exponentielle",
      "Étudier la dérivée d'une expression",
      "Résoudre une équation avec le logarithme"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Propriétés de la fonction exponentielle",
        "paragraphes": [
          "La fonction exponentielle exp est définie sur l'ensemble des réels et prend des valeurs strictement positives. Elle vérifie exp(0) = 1 et exp(a+b) = exp(a) × exp(b). On en déduit notamment exp(−a) = 1/exp(a).",
          "La dérivée de exp(x) est exp(x). Comme cette dernière est strictement positive, la fonction exponentielle est strictement croissante sur les réels. Pour une fonction dérivable u, la dérivée de exp(u(x)) est u'(x) × exp(u(x))."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Résoudre et interpréter une équation",
        "paragraphes": [
          "Le logarithme népérien ln est défini sur les réels strictement positifs. Il est réciproque de l'exponentielle : ln(exp(x)) = x et exp(ln(y)) = y pour y > 0. Ces relations permettent de résoudre des équations du type exp(x) = y.",
          "Dans un modèle de croissance ou de décroissance, la fonction A exp(kt) évolue selon le signe de k lorsque A est positif. Un tel modèle doit rester lié à ses hypothèses : il ne garantit pas que le phénomène réel se poursuive indéfiniment."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Exponentielle",
        "definition": "Fonction positive exp dont la dérivée est elle-même et exp(0)=1."
      },
      {
        "terme": "Logarithme népérien",
        "definition": "Fonction réciproque de l'exponentielle sur les réels strictement positifs."
      },
      {
        "terme": "Fonction composée",
        "definition": "Fonction obtenue en appliquant une fonction à la valeur d'une autre."
      }
    ],
    "exercices": [
      {
        "id": "maths-t-exponentielle-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Simplifie exp(3) × exp(−1) sans approximation numérique.",
        "indice": "Additionne les exposants dans le produit.",
        "correction": "exp(3) × exp(−1) = exp(3 − 1) = exp(2). On applique la propriété du produit des exponentielles."
      },
      {
        "id": "maths-t-exponentielle-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Calcule la dérivée de f(x) = exp(2x − 3).",
        "indice": "Applique la règle de dérivation d'une fonction composée.",
        "correction": "La dérivée de u(x)=2x−3 vaut 2. Donc f'(x) = 2 exp(2x−3). Elle est positive pour tout réel x."
      },
      {
        "id": "maths-t-exponentielle-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Résous l'équation exp(2x) = 5 dans les réels.",
        "indice": "Utilise ln pour retrouver l'exposant, puis isole x.",
        "correction": "En appliquant ln aux deux membres, 2x = ln(5), donc x = ln(5)/2, soit environ 0,805. L'unicité vient de la stricte croissance."
      },
      {
        "id": "maths-t-exponentielle-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Une population est modélisée par 300 exp(0,04t). Explique le sens de 300 et pourquoi le modèle ne prouve pas une croissance illimitée.",
        "indice": "Calcule la valeur initiale et distingue les hypothèses du modèle.",
        "correction": "À t=0, exp(0)=1 : la population initiale vaut 300. Le coefficient positif 0,04 produit une croissance dans le modèle. Les ressources et d'autres facteurs peuvent limiter cette croissance réelle ; le modèle doit être vérifié sur son domaine d'usage."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "pc-t-dosage-titrage",
      "matiere": "Physique-chimie",
      "niveau": "terminale",
      "voie": "generale",
      "type": "physique",
      "titre": "Dosage par titrage : équivalence et quantité de matière",
      "resume": "Le titrage détermine une quantité de matière ou une concentration en faisant réagir l'espèce titrée avec un réactif titrant de concentration connue. La réaction support doit être suffisamment rapide, totale et adaptée à la mesure.",
      "source": "https://eduscol.education.gouv.fr/5829/programmes-et-ressources-en-physique-chimie-voie-gt",
      "sourceTitre": "Éduscol · Physique-chimie au lycée"
    },
    "motsCles": [
      "dosage par titrage",
      "équivalence du titrage",
      "réaction support",
      "solution titrante",
      "volume équivalent"
    ],
    "objectifs": [
      "Identifier l'espèce titrée et titrante",
      "Utiliser la stœchiométrie à l'équivalence",
      "Calculer une concentration inconnue"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Principe d'un dosage par titrage",
        "paragraphes": [
          "Le titrage détermine une quantité de matière ou une concentration en faisant réagir l'espèce titrée avec un réactif titrant de concentration connue. La réaction support doit être suffisamment rapide, totale et adaptée à la mesure.",
          "Le volume de titrant ajouté est suivi pendant l'expérience. À l'équivalence, les réactifs ont été introduits dans les proportions stœchiométriques de l'équation équilibrée. Une méthode expérimentale, comme un suivi pH-métrique, permet de repérer cette situation."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Exploiter la relation à l'équivalence",
        "paragraphes": [
          "Pour une réaction aA + bB → produits, l'équivalence vérifie n_A/a = n_B/b. La quantité apportée par une solution de concentration c et de volume V vaut n=cV, avec V exprimé en litres si c est en mol/L.",
          "Pour une réaction de proportion 1:1, on obtient c_A V_A = c_B V_E. Ce résultat ne s'applique pas sans vérification des coefficients stœchiométriques. La précision dépend aussi de la lecture des volumes et de la détermination du point d'équivalence."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Titrant",
        "definition": "Réactif de concentration connue ajouté progressivement."
      },
      {
        "terme": "Équivalence",
        "definition": "Situation où les réactifs sont introduits dans les proportions stœchiométriques."
      },
      {
        "terme": "Concentration molaire",
        "definition": "Quantité de matière par litre de solution."
      }
    ],
    "exercices": [
      {
        "id": "pc-t-dosage-titrage-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "À l'équivalence d'un titrage 1:1, quelle relation entre les quantités initiales titrées et ajoutées est correcte ?",
        "indice": "Vérifie les coefficients de l'équation équilibrée.",
        "correction": "Les deux quantités de matière sont égales pour une stœchiométrie 1:1, indépendamment de l'égalité éventuelle des volumes.",
        "choix": [
          "n_A = n_B",
          "V_A = V_B dans tous les cas",
          "c_A = c_B dans tous les cas"
        ],
        "bonneReponse": 0
      },
      {
        "id": "pc-t-dosage-titrage-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "On utilise 12 mL d'une solution titrante de concentration 0,10 mol/L. Calcule la quantité ajoutée.",
        "indice": "Convertis d'abord les millilitres en litres.",
        "correction": "12 mL = 0,012 L. n = cV = 0,10 × 0,012 = 1,2 × 10⁻³ mol."
      },
      {
        "id": "pc-t-dosage-titrage-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "On titre 20,0 mL d'une solution A par B de concentration 0,100 mol/L. Réaction 1:1 et V_E = 15,0 mL. Calcule c_A.",
        "indice": "Écris la relation stœchiométrique avant d'isoler c_A.",
        "correction": "c_A = c_B V_E/V_A = 0,100 × 15,0/20,0 = 0,0750 mol/L. Les volumes doivent être dans la même unité."
      },
      {
        "id": "pc-t-dosage-titrage-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "calcul",
        "enonce": "La réaction est A + 2B → produits. À l'équivalence, 0,0040 mol de B a été ajoutée pour 25,0 mL de A. Calcule c_A.",
        "indice": "Utilise n_A/1 = n_B/2, pas l'égalité des quantités.",
        "correction": "n_A = n_B/2 = 0,0020 mol. c_A = 0,0020/0,0250 = 0,080 mol/L. Le coefficient 2 doit être pris en compte."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "francais-2-theatre-double-enonciation",
      "matiere": "Français",
      "niveau": "seconde",
      "voie": "toutes",
      "type": "methode",
      "titre": "Théâtre : double énonciation, didascalies et conflit",
      "resume": "Un texte de théâtre combine les paroles prononcées par les personnages et les didascalies, qui peuvent indiquer gestes, déplacements, décors ou modalités de jeu. Ces indications orientent la représentation sans se confondre avec les paroles prononcées.",
      "source": "https://eduscol.education.gouv.fr/5793/programmes-et-ressources-en-francais-voie-gt",
      "sourceTitre": "Éduscol · Français au lycée"
    },
    "motsCles": [
      "double énonciation",
      "didascalies",
      "dialogue théâtral",
      "conflit dramatique",
      "aparté"
    ],
    "objectifs": [
      "Distinguer paroles et didascalies",
      "Expliquer la double énonciation",
      "Analyser un conflit dans un dialogue"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Lire le dialogue et les indications scéniques",
        "paragraphes": [
          "Un texte de théâtre combine les paroles prononcées par les personnages et les didascalies, qui peuvent indiquer gestes, déplacements, décors ou modalités de jeu. Ces indications orientent la représentation sans se confondre avec les paroles prononcées.",
          "La double énonciation signifie que les paroles d'un personnage s'adressent à d'autres personnages dans la fiction tout en apportant des informations au public. Un spectateur peut ainsi comprendre un sous-entendu que l'interlocuteur sur scène ignore."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interpréter un conflit et ses effets",
        "paragraphes": [
          "Le conflit dramatique naît souvent d'objectifs incompatibles, d'une information cachée ou d'un obstacle à l'action. Les interruptions, répétitions, impératifs et silences peuvent manifester des rapports de force entre les personnages.",
          "Pour analyser une scène, on situe les personnages, on identifie leurs objectifs et on relève des indices précis du dialogue ou du jeu. On explique ensuite l'effet sur le public : tension, surprise, comique ou réflexion, selon le contexte."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Didascalie",
        "definition": "Indication scénique du texte théâtral."
      },
      {
        "terme": "Double énonciation",
        "definition": "Adresse simultanée aux personnages et au public."
      },
      {
        "terme": "Aparté",
        "definition": "Parole conventionnellement entendue du public mais pas des autres personnages."
      }
    ],
    "exercices": [
      {
        "id": "francais-2-theatre-double-enonciation-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Dans un texte théâtral, la mention « Il baisse les yeux » entre parenthèses indique généralement quoi ?",
        "indice": "Distingue indication de jeu et réplique.",
        "correction": "C'est une didascalie : elle décrit un geste ou une indication de jeu et ne constitue pas nécessairement une parole prononcée.",
        "choix": [
          "Une didascalie",
          "Une rime",
          "Une réplique obligatoire"
        ],
        "bonneReponse": 0
      },
      {
        "id": "francais-2-theatre-double-enonciation-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Dans cet extrait original, Léa dit « Je suis parfaitement calme » et la didascalie précise « elle serre les poings ». Quel effet produit ce contraste ?",
        "indice": "Compare ce que le personnage dit et ce que le public voit.",
        "correction": "Le geste contredit les paroles et peut révéler au public une colère dissimulée. Le contraste met en évidence l'écart entre ce que Léa affirme et ce que son comportement laisse comprendre."
      },
      {
        "id": "francais-2-theatre-double-enonciation-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Deux personnages veulent partir, mais l'un cache la clé dont l'autre a besoin. Identifie un ressort possible du conflit.",
        "indice": "Repère l'obstacle et la différence d'information entre personnages.",
        "correction": "Le second personnage est empêché de réaliser son objectif par une information cachée. Le public peut connaître la dissimulation et anticiper un affrontement, ce qui crée de la tension dramatique."
      },
      {
        "id": "francais-2-theatre-double-enonciation-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique comment la double énonciation peut créer un effet comique sans que le personnage qui parle cherche à faire rire.",
        "indice": "Distingue le destinataire dans la scène et le spectateur.",
        "correction": "Une réplique peut être sérieuse dans la fiction mais comique pour le public qui dispose d'une information différente. L'écart entre l'intention du personnage et la compréhension du spectateur produit alors un effet d'ironie ou de décalage."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "histoire-2-renaissance-humanisme",
      "matiere": "Histoire-géographie",
      "niveau": "seconde",
      "voie": "toutes",
      "type": "histoire",
      "titre": "Renaissance et humanisme : savoirs, textes et diffusion des idées",
      "resume": "Aux XVe et XVIe siècles, des lettrés européens étudient les langues et textes anciens, développent des méthodes de lecture critique et accordent une grande importance à la formation intellectuelle. L'humanisme se manifeste sous des formes diverses selon les milieux et les périodes.",
      "source": "https://eduscol.education.gouv.fr/5799/programmes-et-ressources-en-histoire-geographie-voie-gt",
      "sourceTitre": "Éduscol · Histoire-géographie au lycée"
    },
    "motsCles": [
      "humanisme Renaissance",
      "imprimerie caractères mobiles",
      "Érasme",
      "Renaissance",
      "humanisme"
    ],
    "objectifs": [
      "Situer l'humanisme dans le temps",
      "Relier l'imprimerie à la circulation des savoirs",
      "Éviter une vision simplifiée de la Renaissance"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Des renouvellements intellectuels et artistiques",
        "paragraphes": [
          "Aux XVe et XVIe siècles, des lettrés européens étudient les langues et textes anciens, développent des méthodes de lecture critique et accordent une grande importance à la formation intellectuelle. L'humanisme se manifeste sous des formes diverses selon les milieux et les périodes.",
          "La Renaissance s'accompagne de renouvellements artistiques, scientifiques et culturels, mais elle ne signifie pas une rupture totale avec le Moyen Âge. Les héritages médiévaux, les institutions religieuses et les échanges entre régions contribuent aussi à ces transformations."
        ]
      },
      {
        "id": "partie-2",
        "titre": "La circulation et les débats autour des savoirs",
        "paragraphes": [
          "Le développement de l'imprimerie à caractères mobiles en Europe à partir du milieu du XVe siècle facilite la reproduction des textes. Les livres peuvent être diffusés à davantage de lecteurs, même si le prix, les langues et l'alphabétisation limitent encore l'accès.",
          "Les correspondances, voyages et réseaux savants contribuent à la circulation des idées. Érasme, par exemple, participe à des échanges intellectuels européens. La diffusion des écrits suscite également des débats, des conflits et parfois des formes de censure."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Humanisme",
        "definition": "Courants intellectuels mettant notamment l'accent sur l'étude des textes, des langues et la formation humaine."
      },
      {
        "terme": "Imprimerie à caractères mobiles",
        "definition": "Technique de reproduction de textes par assemblage de caractères réutilisables."
      },
      {
        "terme": "Renaissance",
        "definition": "Période de renouvellements culturels et artistiques aux XVe et XVIe siècles en Europe."
      }
    ],
    "exercices": [
      {
        "id": "histoire-2-renaissance-humanisme-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel procédé facilite la reproduction des livres en Europe à partir du milieu du XVe siècle ?",
        "indice": "Repère la technique qui rend possible la reproduction de textes.",
        "correction": "L'imprimerie à caractères mobiles permet la reproduction de plusieurs exemplaires à partir d'une composition, ce qui facilite leur diffusion.",
        "choix": [
          "Le télégraphe électrique",
          "L'imprimerie à caractères mobiles",
          "La photographie numérique"
        ],
        "bonneReponse": 1
      },
      {
        "id": "histoire-2-renaissance-humanisme-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Pourquoi l'étude des textes antiques peut-elle encourager de nouvelles interprétations plutôt qu'une simple répétition du passé ?",
        "indice": "Relie la lecture critique aux méthodes des humanistes.",
        "correction": "La comparaison de manuscrits, l'étude des langues et la lecture critique permettent de questionner des traductions et interprétations existantes. L'héritage ancien devient ainsi une ressource pour de nouveaux débats."
      },
      {
        "id": "histoire-2-renaissance-humanisme-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Explique deux mécanismes par lesquels l'imprimerie et les réseaux savants contribuent à diffuser les idées.",
        "indice": "Distingue la reproduction des écrits et leur circulation entre personnes.",
        "correction": "L'imprimerie facilite la multiplication des exemplaires ; les correspondances et voyages permettent aux savants d'échanger des textes et de discuter leurs interprétations. La circulation dépend toutefois des moyens d'accès."
      },
      {
        "id": "histoire-2-renaissance-humanisme-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi affirmer que la Renaissance remplace complètement un Moyen Âge sans savoir serait-il historiquement incorrect ?",
        "indice": "Repère ce qui est renouvelé et ce qui relève d'un héritage.",
        "correction": "Le Moyen Âge possède des institutions savantes, des universités et des transmissions de textes. La Renaissance transforme et enrichit ces héritages plutôt qu'elle ne part de rien. Il faut étudier continuités et ruptures."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "svt-1-immunite-adaptative",
      "matiere": "SVT",
      "niveau": "premiere",
      "voie": "generale",
      "type": "methode",
      "titre": "Immunité adaptative : lymphocytes, anticorps et mémoire immunitaire",
      "resume": "L'immunité adaptative repose sur des lymphocytes capables de reconnaître spécifiquement des structures antigéniques. Lorsqu'un lymphocyte approprié est activé dans des conditions adaptées, il peut se multiplier et se différencier en cellules spécialisées.",
      "source": "https://eduscol.education.gouv.fr/5835/programmes-et-ressources-en-sciences-de-la-vie-et-de-la-terre-voie-gt",
      "sourceTitre": "Éduscol · SVT au lycée"
    },
    "motsCles": [
      "immunité adaptative",
      "lymphocytes B",
      "anticorps",
      "mémoire immunitaire",
      "antigène"
    ],
    "objectifs": [
      "Distinguer antigène et anticorps",
      "Expliquer la sélection des lymphocytes",
      "Relier mémoire immunitaire et réponse secondaire"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Une réponse spécifique à des antigènes",
        "paragraphes": [
          "L'immunité adaptative repose sur des lymphocytes capables de reconnaître spécifiquement des structures antigéniques. Lorsqu'un lymphocyte approprié est activé dans des conditions adaptées, il peut se multiplier et se différencier en cellules spécialisées.",
          "Certains lymphocytes B activés deviennent des plasmocytes qui sécrètent des anticorps. Ces protéines reconnaissent des structures spécifiques et contribuent, avec d'autres mécanismes immunitaires, à la neutralisation ou à l'élimination des éléments ciblés."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Mémoire et coopération des cellules immunitaires",
        "paragraphes": [
          "Des lymphocytes T participent à la coordination de la réponse ou à l'élimination de cellules infectées, selon leur type. L'immunité adaptative ne se réduit donc pas aux anticorps : plusieurs populations cellulaires coopèrent.",
          "Après certaines réponses immunitaires, des cellules mémoire persistent. Une nouvelle rencontre avec le même antigène peut déclencher une réponse plus rapide et plus efficace. Ce principe contribue à expliquer l'effet de la vaccination, dont les modalités dépendent du vaccin et de la situation."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Antigène",
        "definition": "Structure reconnue spécifiquement par des éléments de la réponse immunitaire."
      },
      {
        "terme": "Anticorps",
        "definition": "Protéine produite par des plasmocytes et capable de reconnaissance spécifique."
      },
      {
        "terme": "Cellule mémoire",
        "definition": "Cellule persistante favorisant une réponse ultérieure adaptée."
      }
    ],
    "exercices": [
      {
        "id": "svt-1-immunite-adaptative-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle cellule sécrète des anticorps en quantité importante après différenciation d'un lymphocyte B ?",
        "indice": "Repère la cellule spécialisée dans la sécrétion de protéines.",
        "correction": "Le plasmocyte est une cellule spécialisée dans la sécrétion d'anticorps, issue de lymphocytes B activés.",
        "choix": [
          "Un plasmocyte",
          "Un globule rouge",
          "Une cellule musculaire"
        ],
        "bonneReponse": 0
      },
      {
        "id": "svt-1-immunite-adaptative-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Explique pourquoi tous les lymphocytes B ne produisent pas nécessairement les mêmes anticorps lors d'une réponse.",
        "indice": "Relie la spécificité du récepteur à l'activation des cellules.",
        "correction": "Les lymphocytes portent des récepteurs de spécificités différentes. L'activation et la sélection de populations adaptées à l'antigène conduisent à la multiplication de cellules spécifiques et à leur différenciation."
      },
      {
        "id": "svt-1-immunite-adaptative-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une courbe montre une réponse plus rapide lors de la deuxième rencontre avec un même antigène. Propose une explication biologique.",
        "indice": "Cherche ce qui persiste après la première réponse.",
        "correction": "Des lymphocytes mémoire issus de la première réponse peuvent être réactivés plus rapidement. Leur présence contribue à une réponse secondaire plus efficace, sans signifier que toutes les infections sont toujours évitées."
      },
      {
        "id": "svt-1-immunite-adaptative-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi une mesure d'anticorps ne décrit-elle pas à elle seule toute l'immunité adaptative ?",
        "indice": "Distingue réponse humorale, cellulaire et mémoire.",
        "correction": "La réponse comprend aussi des lymphocytes T, des interactions entre populations cellulaires et des cellules mémoire. Une mesure d'anticorps renseigne sur une composante, mais ne résume pas l'ensemble des mécanismes de protection."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ses-t-croissance-productivite",
      "matiere": "SES",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "Croissance économique : facteurs de production et productivité",
      "resume": "La croissance économique désigne l'augmentation durable de la production de biens et services d'une économie, généralement mesurée par l'évolution du PIB en volume. Le PIB nominal intègre les variations de prix, tandis que le PIB réel cherche à isoler les variations de volume.",
      "source": "https://eduscol.education.gouv.fr/5838/programmes-et-ressources-en-sciences-economiques-et-sociales-voie-gt",
      "sourceTitre": "Éduscol · SES au lycée"
    },
    "motsCles": [
      "croissance économique",
      "productivité globale des facteurs",
      "PIB réel",
      "accumulation du capital",
      "progrès technique"
    ],
    "objectifs": [
      "Distinguer PIB nominal et réel",
      "Calculer un taux de croissance",
      "Expliquer le rôle de la productivité"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Mesurer l'évolution de la production",
        "paragraphes": [
          "La croissance économique désigne l'augmentation durable de la production de biens et services d'une économie, généralement mesurée par l'évolution du PIB en volume. Le PIB nominal intègre les variations de prix, tandis que le PIB réel cherche à isoler les variations de volume.",
          "Un taux de croissance se calcule par (valeur finale − valeur initiale)/valeur initiale × 100. Une hausse du PIB ne signifie pas mécaniquement que chaque personne bénéficie de la même amélioration : il faut distinguer production totale, population et répartition des revenus."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Comprendre les sources de la croissance",
        "paragraphes": [
          "L'augmentation des quantités de travail et de capital utilisées peut accroître la production. Une hausse de la productivité peut aussi permettre de produire davantage avec des quantités de facteurs comparables, notamment grâce à des innovations ou des améliorations organisationnelles.",
          "La productivité globale des facteurs correspond à une mesure de l'efficacité combinée des facteurs dans un cadre de décomposition de la croissance. Elle ne s'observe pas comme une machine isolée et ne doit pas être confondue avec la seule durée du travail."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "PIB en volume",
        "definition": "Mesure de production corrigée des variations de prix selon la méthode statistique retenue."
      },
      {
        "terme": "Productivité",
        "definition": "Rapport entre une production et les facteurs mobilisés."
      },
      {
        "terme": "Capital productif",
        "definition": "Biens durables utilisés pour produire."
      }
    ],
    "exercices": [
      {
        "id": "ses-t-croissance-productivite-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Le PIB en volume passe de 200 à 210 milliards d'unités monétaires. Calcule le taux de croissance.",
        "indice": "Rapporte la variation de 10 à la valeur initiale.",
        "correction": "(210 − 200)/200 × 100 = 5 %. Le calcul porte sur un PIB en volume et mesure donc une évolution de production."
      },
      {
        "id": "ses-t-croissance-productivite-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Pourquoi une hausse de 5 % du PIB nominal ne prouve-t-elle pas forcément une hausse équivalente des quantités produites ?",
        "indice": "Distingue l'effet des prix et celui des volumes.",
        "correction": "Le PIB nominal peut augmenter parce que les prix augmentent, même si les quantités évoluent peu. Il faut examiner le PIB en volume pour isoler l'évolution réelle de la production."
      },
      {
        "id": "ses-t-croissance-productivite-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Une entreprise passe de 1 000 à 1 200 unités produites avec 100 heures de travail inchangées. Compare la productivité horaire.",
        "indice": "Divise chaque production par les heures correspondantes.",
        "correction": "Initialement 1 000/100 = 10 unités/h. Ensuite 1 200/100 = 12 unités/h, soit une hausse de 20 %. Cela mesure la productivité du travail dans l'exemple."
      },
      {
        "id": "ses-t-croissance-productivite-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Une innovation permet de produire autant avec moins de ressources. Explique son effet potentiel sur la productivité et les limites de cette observation.",
        "indice": "Compare la production et les ressources mobilisées, puis discute les limites.",
        "correction": "Une baisse des facteurs nécessaires pour une même production peut accroître l'efficacité. Pour évaluer l'effet global, il faut tenir compte des autres facteurs, du coût de l'innovation et du cadre de mesure ; une seule observation ne suffit pas à isoler toutes les causes."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "nsi-t-recursivite",
      "matiere": "NSI",
      "niveau": "terminale",
      "voie": "generale",
      "type": "technologie",
      "titre": "Récursivité : cas de base, appels et terminaison",
      "resume": "Une fonction récursive s'appelle elle-même, directement ou indirectement, pour résoudre un problème en le ramenant à une instance plus simple. Elle doit posséder un cas de base qui fournit un résultat sans nouvel appel récursif.",
      "source": "https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g",
      "sourceTitre": "Éduscol · NSI au lycée"
    },
    "motsCles": [
      "récursivité",
      "cas de base",
      "appel récursif",
      "pile d'appels",
      "terminaison récursive"
    ],
    "objectifs": [
      "Identifier un cas de base",
      "Tracer une exécution récursive",
      "Démontrer la terminaison sur un entier naturel"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Construire une fonction récursive",
        "paragraphes": [
          "Une fonction récursive s'appelle elle-même, directement ou indirectement, pour résoudre un problème en le ramenant à une instance plus simple. Elle doit posséder un cas de base qui fournit un résultat sans nouvel appel récursif.",
          "Par exemple, pour n entier naturel, une somme S(n) = 1+…+n peut être définie par S(0)=0 et S(n)=n+S(n−1) si n>0. Chaque appel rapproche l'argument de zéro, ce qui permet d'atteindre le cas de base."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Vérifier la terminaison et le coût",
        "paragraphes": [
          "Pour expliquer la terminaison de cet exemple, on observe que n est un entier naturel qui diminue strictement à chaque appel non terminal. Il ne peut pas diminuer ainsi indéfiniment tout en restant naturel : le cas de base est atteint.",
          "Les appels non terminés occupent généralement de la mémoire dans la pile d'appels. Une fonction récursive peut donc être correcte mathématiquement mais rencontrer une limite de profondeur d'exécution. Il faut comparer les solutions récursives et itératives selon le problème."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Cas de base",
        "definition": "Cas résolu directement sans appel récursif."
      },
      {
        "terme": "Appel récursif",
        "definition": "Invocation d'une fonction par elle-même, directement ou indirectement."
      },
      {
        "terme": "Pile d'appels",
        "definition": "Structure qui mémorise les appels de fonctions en cours."
      }
    ],
    "exercices": [
      {
        "id": "nsi-t-recursivite-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Dans la définition S(0)=0 et S(n)=n+S(n−1) si n>0, quel est le cas de base ?",
        "indice": "Cherche le cas qui ne nécessite aucun appel supplémentaire.",
        "correction": "S(0)=0 est le cas de base, car il fournit directement un résultat sans provoquer de nouvel appel.",
        "choix": [
          "S(0)=0",
          "S(n)=n+S(n−1)",
          "S(n−1) uniquement"
        ],
        "bonneReponse": 0
      },
      {
        "id": "nsi-t-recursivite-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Trace les appels et le résultat de S(4) avec la définition donnée dans le cours.",
        "indice": "Déroule les appels jusqu'à zéro, puis remonte les résultats.",
        "correction": "S(4)=4+S(3), S(3)=3+S(2), S(2)=2+S(1), S(1)=1+S(0), puis S(0)=0. En remontant, le résultat est 4+3+2+1=10."
      },
      {
        "id": "nsi-t-recursivite-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une fonction f(n) renvoie 0 si n=0 et appelle f(n+1) sinon. Pour n=2, pourquoi n'atteint-elle pas le cas de base ?",
        "indice": "Compare la direction de variation de n à la condition d'arrêt.",
        "correction": "Les arguments deviennent 2, 3, 4, etc. Ils s'éloignent de zéro, donc la condition terminale n'est jamais atteinte dans ce modèle. En pratique, l'exécution peut finir par une erreur de profondeur."
      },
      {
        "id": "nsi-t-recursivite-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Propose une définition récursive du nombre de chiffres d'un entier positif n en base 10 et justifie sa terminaison.",
        "indice": "Réduis l'entier d'un chiffre décimal à chaque appel.",
        "correction": "Si 1≤n<10, renvoyer 1. Sinon renvoyer 1+chiffres(n//10). Pour n≥10, la division entière par 10 donne un entier positif strictement inférieur ; on atteint donc le cas de base."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  }
] satisfies readonly NouveauChapitre[]);
