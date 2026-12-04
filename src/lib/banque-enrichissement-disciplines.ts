import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

/** Dix-huit disciplines auparavant limitées à trois chapitres : contenus originaux. */
export const ENRICHISSEMENT_DISCIPLINES = chapitresEditoriaux([
  {
    "fiche": {
      "id": "anglais-t-passive-voice",
      "matiere": "Anglais",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "Passive voice : décrire un processus et ses résultats",
      "resume": "La voix passive place au premier plan ce qui reçoit l'action : The factory produces batteries devient Batteries are produced by the factory. Le complément d'objet de la phrase active devient sujet de la phrase passive.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Anglais au lycée"
    },
    "motsCles": [
      "passive voice",
      "voix passive",
      "past participle",
      "is made",
      "was built"
    ],
    "objectifs": [
      "Identifier l'objet de l'action",
      "Former la voix passive aux temps usuels",
      "Choisir une formulation adaptée au contexte"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Former la voix passive",
        "paragraphes": [
          "La voix passive place au premier plan ce qui reçoit l'action : The factory produces batteries devient Batteries are produced by the factory. Le complément d'objet de la phrase active devient sujet de la phrase passive.",
          "Le verbe be porte le temps et s'accorde avec le sujet, tandis que le participe passé reste inchangé. Au présent : is tested ou are tested ; au prétérit : was tested ou were tested. Il faut vérifier les participes irréguliers comme built, written et made."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Décrire un procédé avec précision",
        "paragraphes": [
          "Le complément introduit par by indique l'agent lorsque celui-ci est utile. Dans The samples were analysed yesterday, il est possible de ne pas préciser l'agent si l'information centrale est la date de l'analyse.",
          "La voix passive ne change pas la chronologie des faits. Pour présenter une chaîne de fabrication, on peut écrire First, the material is cut. Then, the pieces are assembled. Enfin, vérifier le nombre des sujets et la cohérence des temps."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Passive voice",
        "definition": "Construction où le sujet reçoit l'action."
      },
      {
        "terme": "Past participle",
        "definition": "Participe passé, par exemple tested ou built."
      },
      {
        "terme": "Agent",
        "definition": "Personne ou élément réalisant l'action."
      }
    ],
    "exercices": [
      {
        "id": "anglais-t-passive-voice-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Choisis la phrase passive correcte au présent pour des pièces contrôlées.",
        "indice": "Repère le sujet pluriel et le participe passé.",
        "correction": "The parts are checked. Le sujet pluriel exige are, suivi du participe passé checked.",
        "choix": [
          "The parts is checked",
          "The parts are checked",
          "The parts are check"
        ],
        "bonneReponse": 1
      },
      {
        "id": "anglais-t-passive-voice-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Transforme The engineers built the bridge in 2024 à la voix passive.",
        "indice": "Conserve le prétérit et déplace le complément d'objet.",
        "correction": "The bridge was built by the engineers in 2024. Le sujet devient the bridge et was porte le prétérit ; built est le participe passé de build."
      },
      {
        "id": "anglais-t-passive-voice-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis : Les échantillons sont mesurés, puis les résultats sont enregistrés.",
        "indice": "Utilise are suivi d'un participe passé pour chaque action.",
        "correction": "The samples are measured, then the results are recorded. Les deux sujets sont pluriels et les deux verbes sont au présent passif."
      },
      {
        "id": "anglais-t-passive-voice-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi choisir The document was published yesterday plutôt qu'une phrase active quand l'auteur est inconnu ?",
        "indice": "Identifie l'information importante et ce qui reste inconnu.",
        "correction": "La voix passive met le document et sa date de publication au premier plan sans inventer l'identité de l'auteur. Was published indique un fait passé ; l'agent est facultatif."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ens-scient-1-son-frequence",
      "matiere": "Enseignement scientifique",
      "niveau": "premiere",
      "voie": "generale",
      "type": "physique",
      "titre": "Son et musique : fréquence, harmoniques et échantillonnage",
      "resume": "Un son périodique peut être décrit par sa période T en secondes et sa fréquence f en hertz, avec f = 1/T. Plus la fréquence fondamentale est élevée, plus la hauteur perçue est généralement aiguë.",
      "source": "https://eduscol.education.gouv.fr/5790/programmes-et-ressources-en-enseignement-scientifique-voie-g",
      "sourceTitre": "Éduscol · Enseignement scientifique au lycée"
    },
    "motsCles": [
      "son et musique",
      "harmoniques",
      "fréquence fondamentale",
      "échantillonnage",
      "timbre"
    ],
    "objectifs": [
      "Relier fréquence et hauteur",
      "Distinguer hauteur et timbre",
      "Comprendre le principe de numérisation"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Fréquence et composition d'un son",
        "paragraphes": [
          "Un son périodique peut être décrit par sa période T en secondes et sa fréquence f en hertz, avec f = 1/T. Plus la fréquence fondamentale est élevée, plus la hauteur perçue est généralement aiguë.",
          "Deux instruments peuvent produire la même note fondamentale tout en ayant des timbres différents. Leur composition en harmoniques et l'évolution temporelle du signal diffèrent. Une harmonique de rang n possède une fréquence égale à n fois la fondamentale."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Numérisation et limites du signal",
        "paragraphes": [
          "Numériser un son consiste notamment à mesurer l'amplitude du signal à intervalles réguliers. La fréquence d'échantillonnage indique le nombre de mesures effectuées par seconde ; la quantification associe à chaque mesure une valeur discrète.",
          "Pour représenter sans repliement un signal limité à une fréquence maximale F, la fréquence d'échantillonnage doit dépasser 2F. La taille brute d'un enregistrement dépend de la durée, du nombre de canaux et du nombre de bits par échantillon."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Fondamentale",
        "definition": "Fréquence de base d'un son périodique."
      },
      {
        "terme": "Harmonique",
        "definition": "Composante dont la fréquence est un multiple entier de la fondamentale."
      },
      {
        "terme": "Échantillonnage",
        "definition": "Mesure du signal à intervalles temporels réguliers."
      }
    ],
    "exercices": [
      {
        "id": "ens-scient-1-son-frequence-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un signal sonore possède une période de 0,0025 s. Calcule sa fréquence en hertz.",
        "indice": "Utilise l'inverse de la période exprimée en secondes.",
        "correction": "f = 1/T = 1/0,0025 = 400 Hz. La période doit être convertie en secondes avant le calcul."
      },
      {
        "id": "ens-scient-1-son-frequence-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une guitare et un piano jouent tous deux un la de 440 Hz. Pourquoi peut-on les distinguer à l'oreille ?",
        "indice": "Distingue la hauteur du son et les caractéristiques de sa forme.",
        "correction": "La fondamentale est identique, mais les amplitudes des harmoniques et l'enveloppe temporelle sont différentes. Ces caractéristiques contribuent au timbre propre à chaque instrument."
      },
      {
        "id": "ens-scient-1-son-frequence-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un son mono est enregistré à 44 100 échantillons/s, 16 bits par échantillon, pendant 10 s. Calcule la taille brute en octets.",
        "indice": "Multiplie les échantillons par leur taille, puis convertis les bits.",
        "correction": "44 100 × 16 × 10 = 7 056 000 bits, soit 882 000 octets en divisant par 8, sans en-tête ni compression."
      },
      {
        "id": "ens-scient-1-son-frequence-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Un signal contient des fréquences jusqu'à 12 kHz. Un échantillonnage à 20 kHz suffit-il pour éviter le repliement ?",
        "indice": "Compare la fréquence d'échantillonnage au double de la fréquence maximale.",
        "correction": "Non : il faut une fréquence supérieure à 24 kHz pour le signal décrit. À 20 kHz, des composantes peuvent être interprétées comme des fréquences plus basses. Il faut augmenter la fréquence ou filtrer le signal."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "management-1-parties-prenantes",
      "matiere": "Management",
      "niveau": "premiere",
      "voie": "technologique",
      "serie": "STMG",
      "type": "methode",
      "titre": "Parties prenantes : intérêts, tensions et compromis",
      "resume": "Une partie prenante est un acteur qui influence les décisions d'une organisation ou subit leurs effets. Les salariés, les dirigeants et les associés sont souvent internes ; les clients, les fournisseurs, les collectivités et les riverains sont des exemples externes.",
      "source": "https://eduscol.education.gouv.fr/5862/programmes-et-ressources-en-serie-stmg",
      "sourceTitre": "Éduscol · Management au lycée"
    },
    "motsCles": [
      "parties prenantes",
      "intérêts divergents",
      "gouvernance",
      "compromis",
      "salariés"
    ],
    "objectifs": [
      "Identifier les acteurs d'une organisation",
      "Distinguer intérêts et pouvoir d'action",
      "Justifier un compromis réaliste"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Identifier les parties prenantes",
        "paragraphes": [
          "Une partie prenante est un acteur qui influence les décisions d'une organisation ou subit leurs effets. Les salariés, les dirigeants et les associés sont souvent internes ; les clients, les fournisseurs, les collectivités et les riverains sont des exemples externes.",
          "Les attentes ne sont pas nécessairement identiques : les clients peuvent rechercher des prix faibles, les salariés de bonnes conditions de travail et les associés une rémunération du capital. Certaines attentes convergent cependant, par exemple la continuité d'une activité viable."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Arbitrer des attentes contradictoires",
        "paragraphes": [
          "Un dirigeant ne peut pas toujours satisfaire simultanément toutes les attentes. Il doit identifier les contraintes juridiques, financières et humaines, examiner les conséquences des choix, puis expliquer les raisons d'un arbitrage.",
          "Pour évaluer un compromis, on choisit des indicateurs adaptés : satisfaction des clients, taux d'absentéisme, coût, délai ou impact environnemental. Un indicateur seul ne démontre pas qu'une décision est acceptable pour tous les acteurs."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Partie prenante",
        "definition": "Acteur concerné par les décisions d'une organisation."
      },
      {
        "terme": "Arbitrage",
        "definition": "Choix entre plusieurs objectifs ou contraintes."
      },
      {
        "terme": "Indicateur",
        "definition": "Mesure servant à suivre une situation ou un résultat."
      }
    ],
    "exercices": [
      {
        "id": "management-1-parties-prenantes-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel acteur est une partie prenante externe d'une entreprise de livraison ?",
        "indice": "Distingue les personnes internes et externes à l'entreprise.",
        "correction": "Un client est externe à l'organisation tout en étant concerné par ses services et ses choix tarifaires.",
        "choix": [
          "Un salarié",
          "Un client",
          "Le directeur salarié"
        ],
        "bonneReponse": 1
      },
      {
        "id": "management-1-parties-prenantes-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une usine souhaite augmenter la production de nuit. Identifie deux parties prenantes et leurs attentes possibles.",
        "indice": "Identifie les acteurs qui décident et ceux qui subissent des effets.",
        "correction": "La direction peut souhaiter produire davantage ; les riverains peuvent vouloir limiter le bruit. Les salariés peuvent également demander des horaires et conditions de travail adaptés."
      },
      {
        "id": "management-1-parties-prenantes-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Propose un compromis entre une hausse de production et la réduction des nuisances nocturnes.",
        "indice": "Cherche une solution qui réduit le conflit sans ignorer les contraintes.",
        "correction": "Limiter les opérations bruyantes à certains horaires et financer une isolation acoustique peut répondre aux deux objectifs. Il faut vérifier les règles applicables, le coût et les mesures de bruit."
      },
      {
        "id": "management-1-parties-prenantes-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Les ventes progressent après un changement d'horaires, mais l'absentéisme augmente. Explique pourquoi il faut plusieurs indicateurs.",
        "indice": "Compare les dimensions commerciale et sociale de la performance.",
        "correction": "La hausse des ventes renseigne sur la performance commerciale, tandis que l'absentéisme signale une possible difficulté sociale. On doit étudier les causes et les autres données avant de conclure à la réussite globale."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "eco-gestion-t-budget-tresorerie",
      "matiere": "Économie-gestion",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STMG",
      "type": "methode",
      "titre": "Budget de trésorerie : encaissements et décaissements",
      "resume": "Un budget de trésorerie prévoit les entrées et les sorties d'argent sur une période. Une vente à crédit ne devient un encaissement que lorsque le client paie. Une dépense peut également être réglée après sa date d'engagement.",
      "source": "https://eduscol.education.gouv.fr/5862/programmes-et-ressources-en-serie-stmg",
      "sourceTitre": "Éduscol · Économie-gestion au lycée"
    },
    "motsCles": [
      "budget de trésorerie",
      "encaissements",
      "décaissements",
      "solde de trésorerie",
      "délai de paiement"
    ],
    "objectifs": [
      "Distinguer résultat et trésorerie",
      "Calculer un solde prévisionnel",
      "Anticiper un besoin de financement"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Construire le budget de trésorerie",
        "paragraphes": [
          "Un budget de trésorerie prévoit les entrées et les sorties d'argent sur une période. Une vente à crédit ne devient un encaissement que lorsque le client paie. Une dépense peut également être réglée après sa date d'engagement.",
          "Le solde final d'une période est égal au solde initial augmenté des encaissements et diminué des décaissements. Ce solde devient celui du début de la période suivante. Il est donc essentiel de placer les mouvements à la date prévue de paiement."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interpréter et anticiper un manque de liquidités",
        "paragraphes": [
          "Une organisation rentable peut manquer temporairement de trésorerie si ses clients paient tard alors que ses fournisseurs doivent être réglés rapidement. La rentabilité et la disponibilité immédiate d'argent répondent à deux questions différentes.",
          "Un solde prévisionnel négatif doit conduire à examiner les solutions possibles : adapter les échéances, anticiper des encaissements ou chercher un financement adapté. Chaque solution doit être étudiée avec ses coûts et ses contraintes."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Encaissement",
        "definition": "Entrée effective d'argent."
      },
      {
        "terme": "Décaissement",
        "definition": "Sortie effective d'argent."
      },
      {
        "terme": "Trésorerie",
        "definition": "Liquidités disponibles à une date donnée."
      }
    ],
    "exercices": [
      {
        "id": "eco-gestion-t-budget-tresorerie-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Une société commence le mois avec 3 000 €, encaisse 8 000 € et décaisse 9 500 €. Quel est son solde final ?",
        "indice": "Ajoute les entrées et retranche les sorties.",
        "correction": "3 000 + 8 000 − 9 500 = 1 500 €. Ce montant est la trésorerie finale prévue du mois."
      },
      {
        "id": "eco-gestion-t-budget-tresorerie-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une vente de 4 000 € est facturée en mars et réglée en avril. Dans quel mois figure l'encaissement ?",
        "indice": "Cherche la date à laquelle l'argent arrive réellement.",
        "correction": "Il figure en avril, mois du règlement effectif. La date de facturation et celle de l'entrée d'argent ne sont pas nécessairement identiques."
      },
      {
        "id": "eco-gestion-t-budget-tresorerie-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Le solde initial est de 500 €, les encaissements prévus de 2 000 € et les paiements de 3 100 €. Détermine le déficit prévisionnel.",
        "indice": "Calcule le solde avant d'interpréter son signe.",
        "correction": "500 + 2 000 − 3 100 = −600 €. Il manque donc 600 € pour couvrir les paiements prévus, hors autres mouvements."
      },
      {
        "id": "eco-gestion-t-budget-tresorerie-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique comment une entreprise qui vend avec bénéfice peut rencontrer une difficulté de trésorerie.",
        "indice": "Distingue les ventes réalisées et les règlements effectifs.",
        "correction": "Les recettes comptables peuvent être enregistrées avant l'encaissement, alors que les salaires ou fournisseurs doivent être payés. Un décalage entre les échéances peut entraîner un manque de liquidités malgré le bénéfice."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "hlp-1-representations-monde",
      "matiere": "HLP",
      "niveau": "premiere",
      "voie": "generale",
      "type": "methode",
      "titre": "Les représentations du monde : regard, fiction et altérité",
      "resume": "Un récit, une carte ou une image ne reproduit pas mécaniquement le réel. Chaque représentation sélectionne des informations, adopte un point de vue et utilise des conventions. Il faut donc étudier ses choix autant que son sujet.",
      "source": "https://eduscol.education.gouv.fr/5805/programmes-et-ressources-en-humanites-litterature-et-philosophie-voie-g",
      "sourceTitre": "Éduscol · HLP au lycée"
    },
    "motsCles": [
      "représentations du monde",
      "altérité",
      "regard étranger",
      "fiction",
      "relativiser"
    ],
    "objectifs": [
      "Distinguer représentation et réalité",
      "Analyser le point de vue d'un récit",
      "Construire une comparaison argumentée"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Représenter un monde depuis un point de vue",
        "paragraphes": [
          "Un récit, une carte ou une image ne reproduit pas mécaniquement le réel. Chaque représentation sélectionne des informations, adopte un point de vue et utilise des conventions. Il faut donc étudier ses choix autant que son sujet.",
          "L'altérité désigne ce qui est autre, notamment les façons de vivre ou de penser différentes des nôtres. Un récit de rencontre peut révéler autant les catégories du narrateur que les pratiques des personnes qu'il décrit."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interroger les représentations par la fiction",
        "paragraphes": [
          "Le regard d'un personnage étranger à une société peut rendre visibles des habitudes qui paraissent ordinaires à ses membres. Ce procédé de décentrement invite le lecteur à examiner ses propres présupposés et les limites de ses jugements.",
          "Pour commenter une représentation, on distingue le fait raconté, l'interprétation du narrateur et l'effet produit sur le lecteur. Une comparaison argumentée s'appuie sur des indices précis du texte, sans attribuer automatiquement le point de vue du personnage à l'auteur."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Altérité",
        "definition": "Caractère de ce qui est autre ou différent."
      },
      {
        "terme": "Décentrement",
        "definition": "Effort pour examiner une situation depuis un autre point de vue."
      },
      {
        "terme": "Représentation",
        "definition": "Construction qui donne à voir ou à comprendre une réalité."
      }
    ],
    "exercices": [
      {
        "id": "hlp-1-representations-monde-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel énoncé distingue correctement une carte du territoire qu'elle représente ?",
        "indice": "Pense aux informations qu'une carte doit omettre.",
        "correction": "Une carte sélectionne des informations selon une échelle, un but et des conventions ; elle ne reproduit pas toute la réalité.",
        "choix": [
          "Une carte montre tout sans choix",
          "Une carte sélectionne des informations",
          "Une carte est toujours une fiction sans rapport au réel"
        ],
        "bonneReponse": 1
      },
      {
        "id": "hlp-1-representations-monde-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Un voyageur décrit une fête inconnue comme étrange parce que ses rites diffèrent des siens. Que révèle ce jugement ?",
        "indice": "Distingue le fait observé et le jugement du narrateur.",
        "correction": "Il révèle une comparaison fondée sur les habitudes du voyageur. Le mot étrange renseigne donc sur son point de vue autant que sur la fête ; il ne suffit pas à caractériser objectivement les rites."
      },
      {
        "id": "hlp-1-representations-monde-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Invente deux phrases où un visiteur observe les files d'attente et où son regard interroge une habitude quotidienne.",
        "indice": "Choisis une habitude banale et fais-la observer par quelqu'un d'extérieur.",
        "correction": "Exemple : Il s'étonnait de ces longues lignes silencieuses, comme si chacun avait accepté une place invisible. Il se demanda si attendre ensemble était une manière d'organiser la confiance. Le regard extérieur transforme une habitude en question."
      },
      {
        "id": "hlp-1-representations-monde-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi un récit à la première personne n'autorise-t-il pas à identifier systématiquement le narrateur à l'auteur ?",
        "indice": "Distingue la personne qui écrit et la voix construite dans le texte.",
        "correction": "Le narrateur est une instance construite par le récit. Ses perceptions et jugements peuvent être limités, contradictoires ou ironiques. L'analyse doit s'appuyer sur le dispositif narratif avant d'attribuer une opinion à l'auteur."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "llcer-1-imaginary-worlds",
      "matiere": "LLCER",
      "niveau": "premiere",
      "voie": "generale",
      "type": "methode",
      "titre": "Imaginary worlds: utopia, dystopia and social criticism",
      "resume": "A utopia imagines a desirable society, while a dystopia generally portrays a society whose organisation produces oppression, inequality or other serious problems. A fictional world can combine attractive promises with troubling consequences.",
      "source": "https://eduscol.education.gouv.fr/5814/programmes-et-ressources-en-langues-litteratures-et-cultures-etrangeres-et-regionales-voie-g",
      "sourceTitre": "Éduscol · LLCER au lycée"
    },
    "motsCles": [
      "dystopia",
      "utopia",
      "imaginary worlds",
      "social criticism",
      "worldbuilding"
    ],
    "objectifs": [
      "Identifier les caractéristiques d'un univers fictif",
      "Interpréter un détail symbolique",
      "Argumenter en anglais à partir d'un extrait"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Lire les règles d'un monde imaginaire",
        "paragraphes": [
          "A utopia imagines a desirable society, while a dystopia generally portrays a society whose organisation produces oppression, inequality or other serious problems. A fictional world can combine attractive promises with troubling consequences.",
          "Worldbuilding is the construction of the fictional world's rules, spaces and social institutions. To analyse it, identify a concrete detail in the text, such as a restriction or a recurring object, then explain what it suggests about power or values."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Analyser les effets de la fiction",
        "paragraphes": [
          "A dystopian narrative may make contemporary concerns easier to recognise by exaggerating selected features. The aim of analysis is not to equate every fictional detail with reality, but to explain how the invented situation invites readers to question social choices.",
          "When writing a literary paragraph in English, make a claim, quote a short relevant element and explain its effect. Use tentative verbs such as suggests or implies when the interpretation is plausible but not explicitly stated."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Utopia",
        "definition": "Imagined society presented as desirable."
      },
      {
        "terme": "Dystopia",
        "definition": "Imagined society marked by disturbing conditions."
      },
      {
        "terme": "Worldbuilding",
        "definition": "Construction of the setting and rules of a fictional world."
      }
    ],
    "exercices": [
      {
        "id": "llcer-1-imaginary-worlds-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "A story depicts a city where every conversation is monitored and dissent is forbidden. Which term best describes this setting?",
        "indice": "Identify the restrictions imposed by the society.",
        "correction": "Dystopia is the best choice because the fictional society restricts freedom and presents oppressive conditions.",
        "choix": [
          "Dystopia",
          "Pastoral idyll",
          "Travel guide"
        ],
        "bonneReponse": 0
      },
      {
        "id": "llcer-1-imaginary-worlds-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Analyse this original sentence: Every morning, the citizens received the same official dream. What does it suggest?",
        "indice": "Focus on the words same and official.",
        "correction": "The repeated adjective same and the expression official dream suggest that even imagination may be controlled. The unusual detail invites readers to question individuality and authority in this fictional society."
      },
      {
        "id": "llcer-1-imaginary-worlds-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Write two English sentences linking a fictional ban on books to a possible theme of social criticism.",
        "indice": "State a claim and explain the meaning of the fictional restriction.",
        "correction": "Example: The ban on books suggests that the authorities fear independent thought. By restricting access to knowledge, the narrative questions the relationship between information and power."
      },
      {
        "id": "llcer-1-imaginary-worlds-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explain why an apparently perfect fictional society may still be read as a dystopia.",
        "indice": "Compare the society's promises with the consequences of its rules.",
        "correction": "A society may promise order, security or equality while imposing surveillance or removing freedom. The contrast between its declared ideals and its actual rules can expose the cost of the apparent perfection."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "italien-t-condizionale",
      "matiere": "Italien",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "Il condizionale presente : souhaits, conseils et politesse",
      "resume": "Au conditionnel présent italien, les terminaisons usuelles sont -ei, -esti, -ebbe, -emmo, -este, -ebbero. Les verbes réguliers en -are prennent le radical en -er-, tandis que les verbes en -ire conservent leur i.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Italien au lycée"
    },
    "motsCles": [
      "condizionale presente",
      "conditionnel italien",
      "vorrei",
      "potresti",
      "dovresti"
    ],
    "objectifs": [
      "Former le conditionnel présent",
      "Exprimer une demande polie",
      "Distinguer souhait et conseil"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Conjuguer le conditionnel présent",
        "paragraphes": [
          "Au conditionnel présent italien, les terminaisons usuelles sont -ei, -esti, -ebbe, -emmo, -este, -ebbero. Les verbes réguliers en -are prennent le radical en -er-, tandis que les verbes en -ire conservent leur i.",
          "Parlare donne parlerei, parleresti, parlerebbe. Finire donne finirei, finiresti, finirebbe. Certains verbes ont un radical irrégulier : volere donne vorrei, potere donne potrei, et dovere donne dovrei."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Formuler une demande ou un conseil",
        "paragraphes": [
          "Vorrei exprime un souhait ou une demande polie, comme Vorrei un biglietto. Potresti introduce une demande adressée à quelqu'un, tandis que dovresti permet de formuler un conseil : Dovresti riposarti.",
          "Pour rédiger un dialogue, il faut identifier qui parle et à qui la demande est adressée. Vorrei concerne le locuteur ; potresti concerne une personne tutoyée. On adapte le registre et on conserve la cohérence des personnes grammaticales."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Vorrei",
        "definition": "Je voudrais."
      },
      {
        "terme": "Potresti",
        "definition": "Tu pourrais."
      },
      {
        "terme": "Dovresti",
        "definition": "Tu devrais."
      }
    ],
    "exercices": [
      {
        "id": "italien-t-condizionale-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Choisis la forme correcte de parlare au conditionnel avec io.",
        "indice": "Repère la terminaison -ei du conditionnel.",
        "correction": "Parlerei est la première personne du conditionnel présent de parlare ; parlo est le présent et parlerò le futur.",
        "choix": [
          "Parlo",
          "Parlerei",
          "Parlerò"
        ],
        "bonneReponse": 1
      },
      {
        "id": "italien-t-condizionale-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Conjugue finire avec noi au conditionnel présent, puis potere avec io.",
        "indice": "Utilise -emmo pour noi et mémorise le radical potr-.",
        "correction": "Noi finiremmo et io potrei. La première forme utilise la terminaison -emmo ; potere possède le radical irrégulier potr-."
      },
      {
        "id": "italien-t-condizionale-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis poliment : Je voudrais un billet ; pourrais-tu m'aider ?",
        "indice": "Utilise vorrei pour le souhait et potresti pour la demande.",
        "correction": "Vorrei un biglietto; potresti aiutarmi? Vorrei exprime le souhait du locuteur et potresti s'adresse à une personne tutoyée."
      },
      {
        "id": "italien-t-condizionale-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Rédige un bref conseil à un ami qui est fatigué, en utilisant dovere au conditionnel et en donnant une raison.",
        "indice": "Conjugue dovere avec tu et relie le conseil à une cause.",
        "correction": "Exemple : Dovresti riposarti, perché sei molto stanco. Le conditionnel dovresti présente un conseil, et perché introduit la justification."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "chinois-t-aspect-le",
      "matiere": "Chinois",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "Chinois : exprimer une action accomplie avec 了 (le)",
      "resume": "En mandarin, la particule aspectuelle 了 (le) peut être placée après le verbe pour présenter une action comme accomplie dans le contexte. Dans 我买了一本书 (wǒ mǎi le yì běn shū), le locuteur dit avoir acheté un livre.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Chinois au lycée"
    },
    "motsCles": [
      "action accomplie en chinois",
      "particule aspectuelle",
      "了",
      "没",
      "完成"
    ],
    "objectifs": [
      "Reconnaître le 了 aspectuel",
      "Employer 没 pour nier un accomplissement",
      "Distinguer aspect et repère temporel"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Décrire une action accomplie",
        "paragraphes": [
          "En mandarin, la particule aspectuelle 了 (le) peut être placée après le verbe pour présenter une action comme accomplie dans le contexte. Dans 我买了一本书 (wǒ mǎi le yì běn shū), le locuteur dit avoir acheté un livre.",
          "La particule 了 n'est pas simplement une terminaison du passé : le chinois utilise aussi des repères temporels comme 昨天 (hier). Il existe également un 了 final pouvant signaler un changement de situation ; on se concentre ici sur le 了 placé après le verbe."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Construire et nier un énoncé",
        "paragraphes": [
          "Dans les phrases simples étudiées, on peut suivre l'ordre sujet, repère temporel, verbe, 了, objet. 我昨天看了一部电影 signifie que j'ai regardé un film hier. Le classificateur 部 accompagne notamment les films.",
          "Pour nier qu'une action ait été accomplie, on emploie généralement 没 ou 没有 devant le verbe, sans le 了 aspectuel : 我昨天没看电影 signifie que je n'ai pas regardé de film hier. Le repère temporel peut rester inchangé."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "了 (le)",
        "definition": "Particule aspectuelle pouvant présenter un événement comme accompli."
      },
      {
        "terme": "没 (méi)",
        "definition": "Négation courante de l'accomplissement d'une action."
      },
      {
        "terme": "昨天 (zuótiān)",
        "definition": "Hier."
      }
    ],
    "exercices": [
      {
        "id": "chinois-t-aspect-le-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle phrase présente explicitement l'achat accompli d'un livre ?",
        "indice": "Repère la particule placée après le verbe 买.",
        "correction": "我买了一本书 (wǒ mǎi le yì běn shū) comporte 了 après le verbe 买 et signifie que j'ai acheté un livre.",
        "choix": [
          "我想买书",
          "我买了一本书",
          "我没买书"
        ],
        "bonneReponse": 1
      },
      {
        "id": "chinois-t-aspect-le-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis 我昨天看了一部电影 en identifiant le repère temporel.",
        "indice": "Repère 昨天 et distingue le verbe de la particule.",
        "correction": "J'ai regardé un film hier. 昨天 signifie hier, 看 est regarder, et 了 après 看 présente l'événement comme accompli."
      },
      {
        "id": "chinois-t-aspect-le-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Nie l'accomplissement dans 我昨天看了一部电影 sans changer le jour.",
        "indice": "Place 没 devant le verbe et retire le 了 aspectuel.",
        "correction": "我昨天没看电影 (ou 我昨天没有看电影). La négation de l'accomplissement se construit avec 没 ou 没有, sans conserver le 了 aspectuel."
      },
      {
        "id": "chinois-t-aspect-le-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique pourquoi traduire systématiquement 了 par le passé composé français est trop simplificateur.",
        "indice": "Distingue le temps chronologique et le point de vue sur l'action.",
        "correction": "了 aspectuel présente une action comme accomplie dans un contexte, mais ne fixe pas à lui seul sa date. Un autre 了, final, peut signaler un changement de situation. Il faut donc interpréter la construction et le contexte."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "latin-t-parfait",
      "matiere": "Latin",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "Le parfait latin : reconnaître et traduire les actions accomplies",
      "resume": "Le parfait de l'indicatif actif présente souvent un événement accompli. Ses terminaisons usuelles sont -i, -isti, -it, -imus, -istis, -erunt, avec également certaines formes en -ere à la troisième personne du pluriel.",
      "source": "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt",
      "sourceTitre": "Éduscol · Latin au lycée"
    },
    "motsCles": [
      "parfait latin",
      "perfectum",
      "amavi",
      "vidit",
      "dixerunt"
    ],
    "objectifs": [
      "Reconnaître les terminaisons du parfait actif",
      "Identifier le radical du parfait",
      "Choisir une traduction selon le récit"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Reconnaître les formes du parfait",
        "paragraphes": [
          "Le parfait de l'indicatif actif présente souvent un événement accompli. Ses terminaisons usuelles sont -i, -isti, -it, -imus, -istis, -erunt, avec également certaines formes en -ere à la troisième personne du pluriel.",
          "Le radical du parfait n'est pas toujours identique à celui du présent. Amo, amare, amavi donne amav- ; video, videre, vidi donne vid- ; dico, dicere, dixi donne dix-. Les temps primitifs du dictionnaire permettent d'identifier ces radicaux."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Traduire selon le contexte du récit",
        "paragraphes": [
          "En français, un parfait latin peut souvent se traduire par un passé simple ou un passé composé, selon le registre et le contexte. Puella librum legit peut, selon la forme et le contexte, signifier que la jeune fille lit ou qu'elle a lu : la quantité vocalique et le récit aident.",
          "Il faut d'abord identifier la personne et la voix du verbe, puis rechercher le sujet et les compléments. Dans Romani pontem fecerunt, le sujet au nominatif pluriel est Romani et pontem est l'objet à l'accusatif singulier."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Perfectum",
        "definition": "Système des formes du parfait."
      },
      {
        "terme": "Radical",
        "definition": "Élément du verbe auquel s'ajoutent les terminaisons."
      },
      {
        "terme": "Accusatif",
        "definition": "Cas marquant notamment le complément d'objet direct."
      }
    ],
    "exercices": [
      {
        "id": "latin-t-parfait-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle forme de amare est au parfait de l'indicatif actif, première personne du singulier ?",
        "indice": "Cherche le radical amav- et la terminaison -i.",
        "correction": "Amavi signifie j'ai aimé ou j'aimai ; amo est au présent et amabam à l'imparfait.",
        "choix": [
          "Amo",
          "Amavi",
          "Amabam"
        ],
        "bonneReponse": 1
      },
      {
        "id": "latin-t-parfait-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Identifie la personne et le temps de dixerunt, issu de dico, dicere, dixi.",
        "indice": "Sépare le radical dix- et la terminaison -erunt.",
        "correction": "Dixerunt est la troisième personne du pluriel du parfait actif : ils ont dit ou ils dirent. Le radical dix- et la terminaison -erunt permettent cette analyse."
      },
      {
        "id": "latin-t-parfait-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis Romani pontem fecerunt en justifiant la fonction de pontem.",
        "indice": "Repère le nominatif, l'accusatif et la terminaison du verbe.",
        "correction": "Les Romains construisirent (ou ont construit) un pont. Romani est le sujet pluriel, pontem l'accusatif singulier complément d'objet, et fecerunt le parfait actif pluriel."
      },
      {
        "id": "latin-t-parfait-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi ne faut-il pas déterminer le temps d'un verbe latin uniquement à partir de sa traduction française ?",
        "indice": "Pars de la forme latine, puis interprète le contexte narratif.",
        "correction": "Plusieurs temps français peuvent traduire une même forme latine selon le contexte. Il faut analyser la morphologie du verbe et son rôle dans le récit avant de choisir la traduction française."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "grec-t-accusatif",
      "matiere": "Grec ancien",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "L'accusatif grec : analyser le complément d'objet",
      "resume": "L'accusatif marque notamment le complément d'objet direct de nombreux verbes transitifs. Les articles τόν au masculin singulier, τήν au féminin singulier et τό au neutre singulier peuvent aider à repérer ce cas.",
      "source": "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt",
      "sourceTitre": "Éduscol · Grec ancien au lycée"
    },
    "motsCles": [
      "accusatif grec",
      "αἰτιατική",
      "τὸν",
      "τὴν",
      "complément d'objet grec"
    ],
    "objectifs": [
      "Reconnaître l'article à l'accusatif",
      "Distinguer sujet et objet",
      "Traduire une phrase avec ordre variable"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Reconnaître les formes de l'accusatif",
        "paragraphes": [
          "L'accusatif marque notamment le complément d'objet direct de nombreux verbes transitifs. Les articles τόν au masculin singulier, τήν au féminin singulier et τό au neutre singulier peuvent aider à repérer ce cas.",
          "Le nom et ses éventuels adjectifs doivent être analysés avec leur article. Certaines formes neutres du nominatif et de l'accusatif sont identiques, ce qui impose de tenir compte du verbe et des autres éléments de la phrase."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Identifier les fonctions avant de traduire",
        "paragraphes": [
          "L'ordre des mots en grec ancien peut varier davantage qu'en français. Dans ὁ μαθητὴς τὸν λόγον γράφει, l'article ὁ indique le sujet masculin nominatif, tandis que τὸν λόγον est à l'accusatif et constitue l'objet du verbe.",
          "Pour traduire, on identifie d'abord le verbe conjugué, puis le groupe sujet et le complément d'objet. Un ordre inhabituel peut mettre une information en relief sans modifier sa fonction grammaticale ; la traduction française doit rester naturelle."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Accusatif",
        "definition": "Cas qui marque notamment l'objet direct."
      },
      {
        "terme": "τὸν λόγον",
        "definition": "Le discours ou le texte, à l'accusatif."
      },
      {
        "terme": "γράφει",
        "definition": "Il ou elle écrit."
      }
    ],
    "exercices": [
      {
        "id": "grec-t-accusatif-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel article signale normalement un accusatif masculin singulier ?",
        "indice": "Compare les trois formes de l'article masculin.",
        "correction": "Τόν est l'article masculin singulier à l'accusatif. Ὁ est le nominatif, τοῦ le génitif.",
        "choix": [
          "ὁ",
          "τόν",
          "τοῦ"
        ],
        "bonneReponse": 1
      },
      {
        "id": "grec-t-accusatif-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Dans ὁ μαθητὴς τὸν λόγον γράφει, identifie le sujet et le complément d'objet.",
        "indice": "Utilise les articles et le sens du verbe.",
        "correction": "Ὁ μαθητής est le sujet au nominatif ; τὸν λόγον est le complément d'objet à l'accusatif. Γράφει signifie écrit."
      },
      {
        "id": "grec-t-accusatif-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis τὸν λόγον ὁ μαθητὴς γράφει. Le changement d'ordre modifie-t-il les fonctions ?",
        "indice": "Ne prends pas automatiquement le premier groupe pour le sujet.",
        "correction": "L'élève écrit le texte. L'accusatif τὸν λόγον reste l'objet et le nominatif ὁ μαθητής reste le sujet. L'ordre peut mettre l'objet en relief sans changer les fonctions."
      },
      {
        "id": "grec-t-accusatif-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Explique pourquoi une forme neutre comme τὸ δῶρον ne suffit pas toujours à déterminer le sujet ou l'objet.",
        "indice": "Distingue l'identification morphologique et l'analyse syntaxique.",
        "correction": "Le neutre présente souvent une forme identique au nominatif et à l'accusatif. Il faut examiner le verbe, les autres groupes et le sens de la phrase pour déterminer la fonction."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ac-sti2d-t-isolation",
      "matiere": "Architecture et construction",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Isolation thermique : résistance et déperditions d'une paroi",
      "resume": "Pour une couche homogène d'épaisseur e en mètres et de conductivité thermique λ en W/(m·K), la résistance thermique surfacique vaut R = e/λ et s'exprime en m²·K/W. Une résistance élevée réduit les échanges thermiques à travers la couche.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Architecture et construction au lycée"
    },
    "motsCles": [
      "isolation thermique",
      "résistance thermique",
      "conductivité thermique",
      "déperditions thermiques",
      "paroi"
    ],
    "objectifs": [
      "Calculer la résistance thermique d'une couche",
      "Comparer deux matériaux",
      "Interpréter les limites d'un modèle de paroi"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Résistance thermique d'une couche",
        "paragraphes": [
          "Pour une couche homogène d'épaisseur e en mètres et de conductivité thermique λ en W/(m·K), la résistance thermique surfacique vaut R = e/λ et s'exprime en m²·K/W. Une résistance élevée réduit les échanges thermiques à travers la couche.",
          "Les résistances de couches successives s'additionnent dans un modèle unidimensionnel. Pour déterminer la transmission thermique d'une paroi complète, on tient aussi compte des résistances superficielles et, selon la situation, des ponts thermiques."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Estimer le flux et choisir une solution",
        "paragraphes": [
          "Dans un modèle stationnaire simplifié, la puissance thermique traversant une surface A est P = A × ΔT/R_total. Une différence de température plus importante entraîne davantage de déperditions pour une même paroi.",
          "Le choix d'un isolant ne dépend pas seulement de sa conductivité : épaisseur disponible, humidité, sécurité incendie, coût et impacts sur le cycle de vie interviennent également. Une comparaison doit annoncer ses hypothèses et rester cohérente avec l'usage."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Conductivité λ",
        "definition": "Propriété caractérisant la conduction thermique d'un matériau."
      },
      {
        "terme": "Résistance R",
        "definition": "Opposition surfacique au transfert thermique."
      },
      {
        "terme": "Pont thermique",
        "definition": "Zone de la construction où les transferts thermiques sont localement augmentés."
      }
    ],
    "exercices": [
      {
        "id": "ac-sti2d-t-isolation-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un isolant de 0,12 m possède λ = 0,04 W/(m·K). Calcule sa résistance thermique.",
        "indice": "Divise l'épaisseur par la conductivité.",
        "correction": "R = e/λ = 0,12/0,04 = 3 m²·K/W. L'épaisseur doit être exprimée en mètres."
      },
      {
        "id": "ac-sti2d-t-isolation-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Une paroi possède deux couches de résistances 0,5 et 3 m²·K/W. Calcule leur résistance totale hors résistances superficielles.",
        "indice": "Additionne les résistances des couches traversées.",
        "correction": "Les résistances des couches en série s'ajoutent : R = 0,5 + 3 = 3,5 m²·K/W. Ce modèle omet les résistances superficielles."
      },
      {
        "id": "ac-sti2d-t-isolation-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Une paroi de 20 m² possède R_total = 4 m²·K/W et sépare deux ambiances à 20 °C d'écart. Calcule la puissance perdue.",
        "indice": "Utilise la surface et l'écart de température dans la formule.",
        "correction": "P = A × ΔT/R_total = 20 × 20/4 = 100 W, dans le modèle stationnaire simplifié."
      },
      {
        "id": "ac-sti2d-t-isolation-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi deux isolants de même résistance thermique ne sont-ils pas nécessairement équivalents dans un projet réel ?",
        "indice": "Identifie au moins deux autres critères de choix d'un matériau.",
        "correction": "Leur comportement à l'humidité, leur réaction au feu, leur épaisseur, leur coût et leurs impacts environnementaux peuvent différer. Il faut comparer les contraintes du projet, et non le seul R."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ee-sti2d-t-conversion",
      "matiere": "Énergies et environnement",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Convertisseurs électriques : rendement et pertes successives",
      "resume": "Un convertisseur adapte les caractéristiques de l'énergie électrique. Par exemple, un redresseur transforme une tension alternative en tension continue, tandis qu'un onduleur permet de produire une tension alternative à partir d'une source continue.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Énergies et environnement au lycée"
    },
    "motsCles": [
      "convertisseur électrique",
      "rendements successifs",
      "conversion électrique",
      "onduleur",
      "pertes de conversion"
    ],
    "objectifs": [
      "Identifier une conversion électrique",
      "Calculer un rendement global",
      "Quantifier les pertes sans confondre énergie et puissance"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Décrire les conversions électriques",
        "paragraphes": [
          "Un convertisseur adapte les caractéristiques de l'énergie électrique. Par exemple, un redresseur transforme une tension alternative en tension continue, tandis qu'un onduleur permet de produire une tension alternative à partir d'une source continue.",
          "Un convertisseur réel dissipe une partie de l'énergie reçue, notamment sous forme de chaleur. En régime établi, le rendement s'écrit η = P_sortie/P_entrée pour des puissances moyennes cohérentes. Un rendement de 90 % correspond à 0,90 dans les calculs."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Associer des convertisseurs en cascade",
        "paragraphes": [
          "Lorsque la sortie d'un convertisseur alimente entièrement le suivant et qu'aucune autre source n'intervient, le rendement global est le produit des rendements individuels. Il ne faut pas additionner les pourcentages de rendement.",
          "Les pertes totales sont la différence entre les puissances d'entrée et de sortie de la chaîne. Pour calculer une énergie sur une durée, on multiplie la puissance moyenne par cette durée, en vérifiant les unités choisies."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Redresseur",
        "definition": "Convertisseur alternatif-continu."
      },
      {
        "terme": "Onduleur",
        "definition": "Convertisseur continu-alternatif."
      },
      {
        "terme": "Rendement global",
        "definition": "Rapport entre la puissance utile finale et la puissance reçue initialement."
      }
    ],
    "exercices": [
      {
        "id": "ee-sti2d-t-conversion-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel convertisseur permet de produire une tension alternative à partir d'une batterie continue ?",
        "indice": "Identifie la nature de la tension d'entrée et de sortie.",
        "correction": "Un onduleur réalise une conversion continu-alternatif. Le choix exact dépend des caractéristiques électriques demandées.",
        "choix": [
          "Un redresseur",
          "Un onduleur",
          "Une résistance seule"
        ],
        "bonneReponse": 1
      },
      {
        "id": "ee-sti2d-t-conversion-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un convertisseur reçoit 250 W et fournit 225 W utiles. Calcule son rendement et ses pertes.",
        "indice": "Divise la puissance utile par la puissance reçue.",
        "correction": "η = 225/250 = 0,90, soit 90 %. Les pertes valent 250 − 225 = 25 W."
      },
      {
        "id": "ee-sti2d-t-conversion-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Deux convertisseurs en cascade ont des rendements de 0,90 et 0,80. Ils reçoivent initialement 500 W. Calcule la sortie finale.",
        "indice": "Multiplie les deux rendements avant de calculer la sortie.",
        "correction": "η_global = 0,90 × 0,80 = 0,72. P_sortie = 500 × 0,72 = 360 W. La chaîne perd 140 W."
      },
      {
        "id": "ee-sti2d-t-conversion-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi améliorer le rendement d'une seule conversion peut-il avoir un effet sur la consommation de toute la chaîne ?",
        "indice": "Raisonne à puissance utile finale identique.",
        "correction": "Une conversion plus efficace réduit les pertes nécessaires pour fournir une même puissance finale. Le résultat dépend aussi des autres étages, du régime de fonctionnement et de la durée d'utilisation."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "itec-sti2d-t-tolerances",
      "matiere": "Innovation technologique et éco-conception",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Cotation et tolérances : dimension, jeu et assemblage",
      "resume": "Une cote nominale est la dimension de référence d'une pièce. Les écarts supérieur et inférieur indiquent les dimensions acceptables. Une cote 20 ± 0,1 mm autorise ainsi des dimensions entre 19,9 et 20,1 mm.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Innovation technologique et éco-conception au lycée"
    },
    "motsCles": [
      "cotation fonctionnelle",
      "tolérances dimensionnelles",
      "jeu d'assemblage",
      "dimension nominale",
      "ajustement"
    ],
    "objectifs": [
      "Calculer les limites dimensionnelles",
      "Déterminer les jeux extrêmes",
      "Justifier une tolérance fonctionnelle"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Dimension nominale et intervalle de tolérance",
        "paragraphes": [
          "Une cote nominale est la dimension de référence d'une pièce. Les écarts supérieur et inférieur indiquent les dimensions acceptables. Une cote 20 ± 0,1 mm autorise ainsi des dimensions entre 19,9 et 20,1 mm.",
          "L'intervalle de tolérance est la différence entre la dimension maximale et la dimension minimale. Des tolérances très serrées peuvent augmenter le coût de fabrication et de contrôle. Il faut définir une précision adaptée à la fonction recherchée."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Calculer les jeux d'un assemblage",
        "paragraphes": [
          "Pour un assemblage arbre-alésage, le jeu diamétral est le diamètre de l'alésage moins celui de l'arbre. Le jeu minimal est obtenu avec l'alésage minimal et l'arbre maximal ; le jeu maximal avec l'alésage maximal et l'arbre minimal.",
          "Un jeu positif permet un espace entre les pièces dans ce modèle géométrique. Un jeu négatif correspond à un serrage théorique. Le choix dépend de la fonction, des matériaux, de la température et des procédés de montage."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Cote nominale",
        "definition": "Dimension de référence indiquée sur le dessin."
      },
      {
        "terme": "Tolérance",
        "definition": "Intervalle des dimensions acceptables."
      },
      {
        "terme": "Jeu diamétral",
        "definition": "Différence entre le diamètre de l'alésage et celui de l'arbre."
      }
    ],
    "exercices": [
      {
        "id": "itec-sti2d-t-tolerances-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Une cote vaut 50 ± 0,2 mm. Donne les dimensions minimale et maximale, puis l'intervalle de tolérance.",
        "indice": "Applique les écarts à la valeur nominale.",
        "correction": "Minimum : 49,8 mm ; maximum : 50,2 mm. L'intervalle total vaut 50,2 − 49,8 = 0,4 mm."
      },
      {
        "id": "itec-sti2d-t-tolerances-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une pièce cotée 30 ± 0,05 mm mesure 30,07 mm. Est-elle conforme à cette cote ?",
        "indice": "Calcule d'abord la dimension maximale autorisée.",
        "correction": "Non, la limite supérieure est 30,05 mm. La mesure 30,07 mm la dépasse de 0,02 mm, sous réserve de l'incertitude de mesure applicable."
      },
      {
        "id": "itec-sti2d-t-tolerances-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un alésage mesure entre 10,10 et 10,20 mm et un arbre entre 10,00 et 10,05 mm. Calcule les jeux extrêmes.",
        "indice": "Associe les dimensions extrêmes dans le sens défavorable puis favorable.",
        "correction": "Jeu minimal : 10,10 − 10,05 = 0,05 mm. Jeu maximal : 10,20 − 10,00 = 0,20 mm. Les deux sont positifs."
      },
      {
        "id": "itec-sti2d-t-tolerances-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi ne pas imposer la tolérance la plus étroite possible à toutes les pièces d'un objet ?",
        "indice": "Relie la précision nécessaire à la fonction de chaque pièce.",
        "correction": "Une précision excessive peut accroître le coût, le temps de production et les rebuts sans bénéfice fonctionnel. Il faut privilégier les cotes qui garantissent effectivement le montage, la sécurité ou l'usage."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "sin-sti2d-t-logique-booleenne",
      "matiere": "Systèmes d'information et numérique",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Logique booléenne : conditions, tables de vérité et commande",
      "resume": "Une variable booléenne ne prend que deux valeurs, souvent notées 0 et 1. L'opérateur ET produit 1 uniquement si toutes ses entrées valent 1. L'opérateur OU inclusif produit 1 si au moins une entrée vaut 1.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Systèmes d'information et numérique au lycée"
    },
    "motsCles": [
      "logique booléenne",
      "table de vérité",
      "porte logique",
      "ET OU NON",
      "équation logique"
    ],
    "objectifs": [
      "Interpréter les opérateurs logiques",
      "Établir une table de vérité",
      "Vérifier une commande sur tous les cas"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Opérateurs booléens et valeurs logiques",
        "paragraphes": [
          "Une variable booléenne ne prend que deux valeurs, souvent notées 0 et 1. L'opérateur ET produit 1 uniquement si toutes ses entrées valent 1. L'opérateur OU inclusif produit 1 si au moins une entrée vaut 1.",
          "L'opérateur NON inverse une valeur logique. Pour analyser une expression combinant plusieurs opérations, on précise les parenthèses. Par exemple, A ET (NON B) vaut 1 lorsque A vaut 1 et B vaut 0."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Transformer une règle en commande vérifiable",
        "paragraphes": [
          "Une commande peut être décrite par une expression logique. Si une lampe doit s'allumer uniquement lorsque l'autorisation A est vraie et que l'obscurité N est détectée, la sortie L = A ET N traduit ce besoin simplifié.",
          "Une table de vérité recense les combinaisons possibles d'entrées et les sorties correspondantes. Pour deux entrées, il existe quatre combinaisons. La table aide à repérer les situations oubliées avant de mettre en œuvre une commande réelle."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Booléen",
        "definition": "Valeur logique vraie ou fausse."
      },
      {
        "terme": "ET",
        "definition": "Opérateur vrai lorsque toutes ses entrées sont vraies."
      },
      {
        "terme": "Table de vérité",
        "definition": "Table des sorties pour toutes les combinaisons d'entrées."
      }
    ],
    "exercices": [
      {
        "id": "sin-sti2d-t-logique-booleenne-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle est la valeur de A ET B lorsque A = 1 et B = 0 ?",
        "indice": "Vérifie si les deux entrées valent simultanément 1.",
        "correction": "La sortie vaut 0. Un ET ne vaut 1 que lorsque ses deux entrées sont vraies.",
        "choix": [
          "0",
          "1",
          "2"
        ],
        "bonneReponse": 0
      },
      {
        "id": "sin-sti2d-t-logique-booleenne-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Établis les sorties de A OU B pour les couples 00, 01, 10 et 11.",
        "indice": "Le cas où les deux entrées valent 1 est aussi vrai.",
        "correction": "Les sorties sont respectivement 0, 1, 1, 1. Le OU inclusif vaut vrai dès qu'au moins une entrée est vraie."
      },
      {
        "id": "sin-sti2d-t-logique-booleenne-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une ventilation est autorisée si A vaut 1 et si le défaut D vaut 0. Écris l'expression logique.",
        "indice": "Inverse la variable de défaut avant de la combiner avec l'autorisation.",
        "correction": "V = A ET (NON D). Lorsque D vaut 1, la sortie est 0 quelle que soit A ; lorsque D vaut 0, V suit A."
      },
      {
        "id": "sin-sti2d-t-logique-booleenne-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pour V = A ET (NON D), vérifie les quatre couples (A,D) et explique l'utilité de cette table.",
        "indice": "Énumère tous les couples et applique les parenthèses en premier.",
        "correction": "00 donne 0 ; 01 donne 0 ; 10 donne 1 ; 11 donne 0. La table confirme que le défaut bloque la sortie et que l'autorisation est nécessaire. En système réel, il faut aussi considérer les défaillances physiques."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "si-t-cinematique-rotation",
      "matiere": "Sciences de l'ingénieur",
      "niveau": "terminale",
      "voie": "generale",
      "type": "technologie",
      "titre": "Cinématique : vitesse angulaire et vitesse linéaire",
      "resume": "La vitesse angulaire ω exprime la variation d'un angle par unité de temps, en rad/s. Pour une rotation uniforme à N tours/minute, ω = 2πN/60, car un tour correspond à 2π radians et une minute à 60 secondes.",
      "source": "https://eduscol.education.gouv.fr/5832/programmes-et-ressources-en-sciences-de-l-ingenieur-voie-gt",
      "sourceTitre": "Éduscol · Sciences de l'ingénieur au lycée"
    },
    "motsCles": [
      "cinématique de rotation",
      "vitesse angulaire",
      "vitesse linéaire",
      "rad par seconde",
      "rotation uniforme"
    ],
    "objectifs": [
      "Convertir des tours par minute en radians par seconde",
      "Relier vitesse angulaire et rayon",
      "Expliquer les limites de la relation de roulement"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Décrire un mouvement de rotation",
        "paragraphes": [
          "La vitesse angulaire ω exprime la variation d'un angle par unité de temps, en rad/s. Pour une rotation uniforme à N tours/minute, ω = 2πN/60, car un tour correspond à 2π radians et une minute à 60 secondes.",
          "Un point situé à une distance r de l'axe possède une vitesse tangentielle de norme v = rω. À vitesse angulaire identique, les points les plus éloignés de l'axe ont donc une vitesse linéaire plus importante."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Appliquer le modèle à une roue",
        "paragraphes": [
          "Pour une roue de rayon r roulant sans glisser sur un sol fixe, la vitesse de translation de son centre a pour norme rω. Cette relation suppose un contact sans glissement et une roue assimilée à un solide.",
          "Un résultat de calcul doit être confronté aux conditions du système : patinage, déformation de la roue et variation de vitesse peuvent modifier les observations. Il est nécessaire de distinguer la vitesse d'un point par rapport à l'axe et sa vitesse par rapport au sol."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Vitesse angulaire",
        "definition": "Variation de l'angle par unité de temps."
      },
      {
        "terme": "Vitesse tangentielle",
        "definition": "Vitesse d'un point tangente à sa trajectoire circulaire."
      },
      {
        "terme": "Roulement sans glissement",
        "definition": "Contact idéal sans vitesse relative au point de contact."
      }
    ],
    "exercices": [
      {
        "id": "si-t-cinematique-rotation-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un arbre tourne à 120 tours/minute. Calcule sa vitesse angulaire en rad/s.",
        "indice": "Convertis les tours par minute en tours par seconde.",
        "correction": "ω = 2π × 120/60 = 4π rad/s, soit environ 12,57 rad/s."
      },
      {
        "id": "si-t-cinematique-rotation-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un point à 0,15 m d'un axe tourne à 20 rad/s. Détermine sa vitesse tangentielle.",
        "indice": "Multiplie le rayon par la vitesse angulaire.",
        "correction": "v = rω = 0,15 × 20 = 3 m/s. La distance à l'axe est exprimée en mètres."
      },
      {
        "id": "si-t-cinematique-rotation-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Une roue de rayon 0,25 m roule sans glisser à 8 rad/s. Calcule la vitesse de son centre en m/s puis en km/h.",
        "indice": "Applique v = rω, puis convertis les m/s en km/h.",
        "correction": "v = 0,25 × 8 = 2 m/s, soit 2 × 3,6 = 7,2 km/h, sous l'hypothèse de roulement sans glissement."
      },
      {
        "id": "si-t-cinematique-rotation-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Un capteur indique la même vitesse de rotation pour une roue qui roule normalement et une roue qui patine. La vitesse du véhicule est-elle forcément identique ?",
        "indice": "Identifie l'hypothèse du modèle qui n'est plus satisfaite.",
        "correction": "Non. La relation entre rotation et translation exige le roulement sans glissement. Lorsque la roue patine, sa rotation ne suffit plus à déterminer le déplacement du véhicule par rapport au sol."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "eps-endurance-allure",
      "matiere": "EPS",
      "niveau": "tous",
      "voie": "toutes",
      "type": "methode",
      "titre": "Course d'endurance : allure, régularité et gestion de l'effort",
      "resume": "L'allure est le temps nécessaire pour parcourir une distance donnée, souvent exprimé en minutes par kilomètre. La vitesse moyenne est la distance totale divisée par la durée totale. Ces deux indicateurs donnent des informations complémentaires.",
      "source": "https://eduscol.education.gouv.fr/5784/programmes-et-ressources-en-education-physique-et-sportive-eps-voie-gt",
      "sourceTitre": "Éduscol · EPS au lycée"
    },
    "motsCles": [
      "course d'endurance",
      "allure de course",
      "régularité",
      "vitesse moyenne",
      "gestion de l'effort"
    ],
    "objectifs": [
      "Calculer une allure moyenne",
      "Comparer les temps intermédiaires",
      "Adapter l'effort avec l'enseignant"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Mesurer une allure et sa régularité",
        "paragraphes": [
          "L'allure est le temps nécessaire pour parcourir une distance donnée, souvent exprimé en minutes par kilomètre. La vitesse moyenne est la distance totale divisée par la durée totale. Ces deux indicateurs donnent des informations complémentaires.",
          "Pour observer la régularité, on compare les temps intermédiaires sur des distances identiques. Une baisse progressive de vitesse peut traduire un départ trop rapide ou d'autres facteurs. Il faut tenir compte du terrain et des conditions de pratique."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Adapter l'effort aux conditions de pratique",
        "paragraphes": [
          "Un objectif d'endurance doit être adapté à la situation, aux capacités de l'élève et aux consignes de l'enseignant. La régularité peut aider à gérer l'effort lorsque le projet consiste à tenir une allure donnée pendant une durée fixée.",
          "Les sensations et les données de temps sont des informations utiles, mais ne remplacent pas les consignes de sécurité. En cas de douleur inhabituelle, de malaise ou de difficulté respiratoire anormale, on arrête l'effort et on prévient l'enseignant."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Allure",
        "definition": "Durée nécessaire pour parcourir une unité de distance."
      },
      {
        "terme": "Temps intermédiaire",
        "definition": "Temps relevé à une étape du parcours."
      },
      {
        "terme": "Régularité",
        "definition": "Stabilité relative du rythme sur des distances comparables."
      }
    ],
    "exercices": [
      {
        "id": "eps-endurance-allure-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un élève parcourt 2 km en 12 minutes. Calcule son allure moyenne en minutes par kilomètre.",
        "indice": "Divise le temps total par la distance en kilomètres.",
        "correction": "12/2 = 6 minutes par kilomètre. Cette valeur est une moyenne calculée sur la totalité du parcours."
      },
      {
        "id": "eps-endurance-allure-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Trois tours de 400 m sont réalisés en 2 min, 2 min 10 s et 2 min 20 s. Calcule la durée totale.",
        "indice": "Convertis les trois temps en secondes avant de les additionner.",
        "correction": "120 + 130 + 140 = 390 s, soit 6 min 30 s. La distance totale parcourue est de 1 200 m."
      },
      {
        "id": "eps-endurance-allure-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Les trois temps de tour précédents augmentent. Que peut-on observer, et que ne peut-on pas conclure avec certitude ?",
        "indice": "Distingue un constat mesuré et une hypothèse explicative.",
        "correction": "La vitesse diminue d'un tour à l'autre. On peut suspecter un départ trop rapide ou une fatigue, mais les temps seuls ne prouvent pas la cause : le terrain, la météo ou la consigne peuvent intervenir."
      },
      {
        "id": "eps-endurance-allure-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Comment préparer une prochaine course à allure régulière à partir de ces observations, sans fixer d'objectif irréaliste ?",
        "indice": "Propose une démarche de préparation, de mesure et d'ajustement.",
        "correction": "Avec l'enseignant, choisir une allure adaptée, prévoir des repères intermédiaires et observer les sensations. Comparer les temps après l'effort permet d'ajuster le projet, sans imposer une performance incompatible avec la sécurité."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "technologie-t-organigramme",
      "matiere": "Technologie",
      "niveau": "tous",
      "voie": "toutes",
      "type": "technologie",
      "titre": "Organigrammes : représenter et tester une séquence de commande",
      "resume": "Un organigramme représente les étapes d'un algorithme et leurs enchaînements. On utilise généralement une forme de début ou de fin, un rectangle pour une action et un losange pour une décision à plusieurs issues possibles.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Technologie au lycée"
    },
    "motsCles": [
      "organigramme",
      "logigramme",
      "séquence de commande",
      "condition oui non",
      "test de scénario"
    ],
    "objectifs": [
      "Lire les symboles d'un organigramme",
      "Construire une branche conditionnelle",
      "Tester des cas limites"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Représenter un algorithme par des symboles",
        "paragraphes": [
          "Un organigramme représente les étapes d'un algorithme et leurs enchaînements. On utilise généralement une forme de début ou de fin, un rectangle pour une action et un losange pour une décision à plusieurs issues possibles.",
          "Les flèches indiquent le sens d'exécution. Une décision doit préciser clairement son test et ses branches, par exemple oui et non. Une boucle permet de revenir vers une étape précédente lorsque la commande doit répéter une vérification."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Vérifier la logique avant l'implémentation",
        "paragraphes": [
          "Une lampe automatique peut suivre la règle : lire la luminosité, tester si elle est inférieure à un seuil, allumer ou éteindre la lampe, puis recommencer la lecture. Chaque branche doit conduire à une suite définie.",
          "Le test des cas limites vérifie les valeurs proches de la frontière, notamment l'égalité au seuil. Pour un système réel, on doit aussi définir le comportement lorsque le capteur fournit une donnée absente ou invalide."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Organigramme",
        "definition": "Représentation graphique des étapes d'un algorithme."
      },
      {
        "terme": "Décision",
        "definition": "Test dont le résultat détermine la branche exécutée."
      },
      {
        "terme": "Cas limite",
        "definition": "Situation proche d'une frontière de décision."
      }
    ],
    "exercices": [
      {
        "id": "technologie-t-organigramme-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quel symbole représente habituellement un test à deux issues dans un organigramme ?",
        "indice": "Cherche le symbole réservé aux décisions conditionnelles.",
        "correction": "Le losange représente une décision, avec des branches identifiées selon le résultat du test.",
        "choix": [
          "Un losange",
          "Un rectangle d'action",
          "Une flèche seule"
        ],
        "bonneReponse": 0
      },
      {
        "id": "technologie-t-organigramme-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Décris l'organigramme d'une alarme qui sonne lorsque la porte est ouverte et l'activation est vraie.",
        "indice": "Commence par les entrées, puis la condition et ses deux résultats.",
        "correction": "Début, lire porte et activation, tester porte ouverte ET activation vraie ; si oui, déclencher l'alarme, sinon la désactiver ; revenir à la lecture. Les deux branches sont définies."
      },
      {
        "id": "technologie-t-organigramme-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une lampe s'allume si la luminosité est strictement inférieure à 100 lux. Donne les sorties pour 99, 100 et 101 lux.",
        "indice": "Vérifie explicitement le cas d'égalité au seuil.",
        "correction": "À 99 lux, la lampe est allumée. À 100 et 101 lux, elle est éteinte. La condition est strictement inférieure et ne comprend donc pas l'égalité."
      },
      {
        "id": "technologie-t-organigramme-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi faut-il prévoir un scénario où le capteur de luminosité ne renvoie aucune valeur ?",
        "indice": "Distingue un résultat de mesure valide et une panne de mesure.",
        "correction": "Une donnée absente n'est pas une valeur numérique exploitable. Sans traitement explicite, le programme peut décider à tort ou se bloquer. Il faut définir un comportement approprié à la fonction et aux risques du système."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "philo-t-justice-equite",
      "matiere": "Philosophie",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "Justice et équité : égalité des règles et traitement des situations",
      "resume": "L'égalité peut désigner le fait d'appliquer une même règle à tous, mais aussi l'égalité de droits ou de possibilités. Le problème de la justice consiste notamment à examiner si une règle identique produit toujours un traitement juste dans des situations différentes.",
      "source": "https://eduscol.education.gouv.fr/5826/programmes-et-ressources-en-philosophie-voie-gt",
      "sourceTitre": "Éduscol · Philosophie au lycée"
    },
    "motsCles": [
      "justice et équité",
      "égalité de traitement",
      "justice",
      "équité",
      "droit et justice"
    ],
    "objectifs": [
      "Distinguer égalité et équité",
      "Construire un problème philosophique",
      "Examiner une objection à un raisonnement"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Distinguer égalité et justice",
        "paragraphes": [
          "L'égalité peut désigner le fait d'appliquer une même règle à tous, mais aussi l'égalité de droits ou de possibilités. Le problème de la justice consiste notamment à examiner si une règle identique produit toujours un traitement juste dans des situations différentes.",
          "L'équité désigne une attention aux circonstances particulières dans l'application d'une règle générale. Elle ne signifie pas que toute différence de traitement est légitime : il faut justifier la pertinence du critère retenu et éviter le favoritisme."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Mettre une thèse à l'épreuve",
        "paragraphes": [
          "Une règle d'évaluation identique peut protéger contre l'arbitraire, mais certains aménagements peuvent être nécessaires pour garantir des conditions comparables. Ce cas permet d'interroger le rapport entre égalité formelle et égalité effective.",
          "Pour construire une réflexion philosophique, on définit les termes, formule une difficulté et examine plusieurs arguments. Une objection solide ne consiste pas à nier la thèse sans raison : elle identifie une limite ou un cas dans lequel la thèse devient problématique."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Égalité formelle",
        "definition": "Application d'une même règle ou reconnaissance d'un même droit."
      },
      {
        "terme": "Équité",
        "definition": "Attention justifiée aux circonstances particulières."
      },
      {
        "terme": "Arbitraire",
        "definition": "Décision qui n'est pas fondée sur des critères justifiables."
      }
    ],
    "exercices": [
      {
        "id": "philo-t-justice-equite-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle formulation distingue le mieux l'équité d'une simple préférence personnelle ?",
        "indice": "Cherche une raison qui puisse être discutée publiquement.",
        "correction": "L'équité repose sur des différences de situation pertinentes et justifiables ; elle ne repose pas sur une préférence arbitraire.",
        "choix": [
          "Favoriser ses proches",
          "Adapter une règle selon des critères justifiables",
          "Refuser toute règle commune"
        ],
        "bonneReponse": 1
      },
      {
        "id": "philo-t-justice-equite-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Deux élèves ont des besoins d'accessibilité différents. Explique pourquoi leur donner exactement les mêmes conditions matérielles peut être insuffisant.",
        "indice": "Distingue égalité des conditions formelles et possibilité effective.",
        "correction": "Une règle matérielle identique peut ne pas permettre un accès comparable à l'évaluation. Un aménagement justifié peut réduire un obstacle sans supprimer les exigences évaluées."
      },
      {
        "id": "philo-t-justice-equite-3",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Formule une problématique à partir de la question : la justice consiste-t-elle à traiter tout le monde de la même façon ?",
        "indice": "Identifie les raisons en faveur des deux exigences.",
        "correction": "On peut demander : comment concilier l'exigence de règles communes, qui protège contre l'arbitraire, avec la prise en compte de différences pertinentes pour garantir un traitement juste ? La problématique expose une tension."
      },
      {
        "id": "philo-t-justice-equite-4",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Présente une objection à l'idée que l'équité autorise toute adaptation individuelle, puis propose une réponse.",
        "indice": "Distingue l'adaptation argumentée de la décision arbitraire.",
        "correction": "L'objection est que des adaptations sans critères communs ouvrent la porte au favoritisme. Une réponse consiste à exiger des critères publics, pertinents et contrôlables, afin que l'adaptation serve une égalité justifiée plutôt qu'un privilège."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  }
] satisfies readonly NouveauChapitre[]);
