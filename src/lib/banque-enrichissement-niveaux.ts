import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

/** Deuxième chapitre supplémentaire pour les 18 disciplines les moins couvertes. */
export const ENRICHISSEMENT_NIVEAUX = chapitresEditoriaux([
  {
    "fiche": {
      "id": "anglais-1-reported-speech",
      "matiere": "Anglais",
      "niveau": "premiere",
      "voie": "toutes",
      "type": "methode",
      "titre": "Reported speech : rapporter les paroles et les questions",
      "resume": "Le discours indirect rapporte le sens des paroles d'une personne sans nécessairement reproduire ses mots exacts. Emma said, “I am tired” peut devenir Emma said that she was tired, en adaptant le pronom et le temps au contexte.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Anglais au lycée"
    },
    "motsCles": [
      "reported speech",
      "discours indirect anglais",
      "indirect questions",
      "said that",
      "asked whether"
    ],
    "objectifs": [
      "Transformer une affirmation au discours indirect",
      "Rapporter une question sans inversion",
      "Adapter les pronoms et repères temporels au contexte"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Rapporter une affirmation",
        "paragraphes": [
          "Le discours indirect rapporte le sens des paroles d'une personne sans nécessairement reproduire ses mots exacts. Emma said, “I am tired” peut devenir Emma said that she was tired, en adaptant le pronom et le temps au contexte.",
          "Après un verbe introducteur au passé, un recul des temps est fréquent : le présent peut devenir prétérit et will devenir would. Toutefois, il n'est pas systématique si l'énoncé reste valable ou si la situation d'énonciation le justifie."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Rapporter une question ou une indication temporelle",
        "paragraphes": [
          "Une question fermée peut être rapportée avec if ou whether : He asked whether the shop was open. L'ordre des mots est celui d'une proposition déclarative et non celui d'une question directe.",
          "Les mots today, tomorrow ou here peuvent nécessiter une adaptation lorsque le lieu ou le moment du récit change. Le choix dépend du contexte, et non d'une substitution automatique dans toutes les phrases."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Reported speech",
        "definition": "Discours qui rapporte les paroles ou questions."
      },
      {
        "terme": "Backshift",
        "definition": "Recul éventuel du temps grammatical dans le discours indirect."
      },
      {
        "terme": "Whether",
        "definition": "Mot introduisant notamment une question indirecte fermée."
      }
    ],
    "exercices": [
      {
        "id": "anglais-1-reported-speech-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Rapporte Emma said, “I am ready”, dans un récit passé, avec recul du temps.",
        "indice": "Repère la personne qui parle et le temps du récit.",
        "correction": "Emma said that she was ready. Le pronom désigne Emma et was convient au recul du présent dans ce récit.",
        "choix": [
          "Emma said that I am ready",
          "Emma said that she was ready",
          "Emma said that was she ready"
        ],
        "bonneReponse": 1
      },
      {
        "id": "anglais-1-reported-speech-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Transforme la question He asked, “Is the train late?” en question indirecte.",
        "indice": "Utilise whether ou if puis l'ordre déclaratif.",
        "correction": "He asked whether the train was late (ou if the train was late). La question indirecte conserve l'ordre sujet-verbe."
      },
      {
        "id": "anglais-1-reported-speech-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Lundi, Lina annonce « I will call you tomorrow ». Mercredi, rapporte ses paroles à la personne concernée sans ambiguïté sur le jour.",
        "indice": "Rattache tomorrow au lundi, pas au mercredi.",
        "correction": "Lina said she would call you on Tuesday. Would correspond au futur rapporté ; on Tuesday précise le jour visé par tomorrow dans la situation initiale. Un repère absolu évite l'ambiguïté."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ens-scient-t-mix-electricite",
      "matiere": "Enseignement scientifique",
      "niveau": "terminale",
      "voie": "generale",
      "type": "physique",
      "titre": "Production d'électricité : mix énergétique, intermittence et stockage",
      "resume": "Le mix électrique décrit la répartition des sources utilisées pour produire de l'électricité sur une période. Une part de production s'exprime à partir d'énergies, par exemple en MWh, et non directement à partir de puissances installées en MW.",
      "source": "https://eduscol.education.gouv.fr/5790/programmes-et-ressources-en-enseignement-scientifique-voie-g",
      "sourceTitre": "Éduscol · Enseignement scientifique au lycée"
    },
    "motsCles": [
      "mix électrique",
      "mix énergétique",
      "production intermittente",
      "stockage électrique",
      "facteur de charge"
    ],
    "objectifs": [
      "Distinguer puissance installée et énergie produite",
      "Calculer une part de production",
      "Comparer des contraintes de production et de stockage"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Puissance et énergie dans un mix électrique",
        "paragraphes": [
          "Le mix électrique décrit la répartition des sources utilisées pour produire de l'électricité sur une période. Une part de production s'exprime à partir d'énergies, par exemple en MWh, et non directement à partir de puissances installées en MW.",
          "La production d'une installation dépend de sa puissance disponible et de sa durée de fonctionnement. Le facteur de charge est le rapport entre l'énergie réellement produite et l'énergie qu'aurait fournie une installation fonctionnant à sa puissance nominale pendant toute la période."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Équilibrer production, consommation et stockage",
        "paragraphes": [
          "Certaines sources électriques varient selon les conditions météorologiques, comme le solaire et l'éolien. L'équilibre du système exige d'ajuster production, consommation, échanges et stockage selon les besoins et les capacités disponibles.",
          "Un stockage ne crée pas d'énergie : il permet de décaler son utilisation dans le temps, avec des pertes éventuelles. Une comparaison des sources tient compte des émissions sur le cycle de vie, de la disponibilité, des ressources et des contraintes du réseau."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Mix électrique",
        "definition": "Répartition de l'énergie électrique produite entre différentes sources."
      },
      {
        "terme": "Facteur de charge",
        "definition": "Rapport entre production réelle et production nominale maximale sur une période."
      },
      {
        "terme": "MWh",
        "definition": "Unité d'énergie égale à une puissance de 1 MW pendant une heure."
      }
    ],
    "exercices": [
      {
        "id": "ens-scient-t-mix-electricite-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Une installation de 2 MW produit à sa puissance nominale pendant 3 heures. Quelle énergie fournit-elle ?",
        "indice": "Multiplie la puissance par la durée de fonctionnement.",
        "correction": "E = P × t = 2 × 3 = 6 MWh. La puissance en MW multipliée par la durée en heures donne une énergie en MWh."
      },
      {
        "id": "ens-scient-t-mix-electricite-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Sur une journée, une centrale de 10 MW produit 60 MWh. Calcule son facteur de charge.",
        "indice": "Compare la production réelle à celle à pleine puissance pendant 24 heures.",
        "correction": "L'énergie nominale maximale est 10 × 24 = 240 MWh. Le facteur de charge vaut 60/240 = 0,25, soit 25 %."
      },
      {
        "id": "ens-scient-t-mix-electricite-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi une batterie ne résout-elle pas à elle seule toutes les variations de production solaire d'un territoire ?",
        "indice": "Distingue la quantité stockable et la durée du besoin.",
        "correction": "Sa capacité énergétique, sa puissance, ses pertes et son état de charge limitent son action. Il faut comparer la durée des périodes sans production aux ressources disponibles et prévoir d'autres moyens d'équilibrage si nécessaire."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "management-t-chaine-valeur",
      "matiere": "Management",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STMG",
      "type": "methode",
      "titre": "Chaîne de valeur : activités, ressources et avantage concurrentiel",
      "resume": "La chaîne de valeur permet d'étudier les activités qui contribuent à la proposition de valeur d'une organisation. Selon le modèle étudié, on distingue notamment des activités principales, telles que production et distribution, et des activités de soutien.",
      "source": "https://eduscol.education.gouv.fr/5862/programmes-et-ressources-en-serie-stmg",
      "sourceTitre": "Éduscol · Management au lycée"
    },
    "motsCles": [
      "chaîne de valeur",
      "avantage concurrentiel",
      "activités principales",
      "ressources et compétences",
      "externalisation"
    ],
    "objectifs": [
      "Identifier les activités qui créent de la valeur",
      "Relier une compétence à un avantage",
      "Examiner les risques d'une externalisation"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Identifier les activités créatrices de valeur",
        "paragraphes": [
          "La chaîne de valeur permet d'étudier les activités qui contribuent à la proposition de valeur d'une organisation. Selon le modèle étudié, on distingue notamment des activités principales, telles que production et distribution, et des activités de soutien.",
          "Une activité ne crée pas un avantage par sa seule existence. Il faut examiner ce qu'elle apporte au client ou à l'usager, les coûts qu'elle entraîne, ainsi que les ressources et compétences qui permettent à l'organisation de la réaliser."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Choisir et évaluer une organisation des activités",
        "paragraphes": [
          "Externaliser une activité consiste à la confier à un prestataire extérieur. Ce choix peut permettre de bénéficier d'une compétence spécialisée, mais il peut également accroître la dépendance vis-à-vis du fournisseur ou faire perdre une maîtrise importante.",
          "Pour comparer deux solutions, il faut préciser les critères retenus : coût total, qualité, délais, continuité de service, maîtrise des données ou environnement. Le choix dépend des priorités de l'organisation et des risques acceptables."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Chaîne de valeur",
        "definition": "Ensemble d'activités analysées selon leur contribution à la valeur."
      },
      {
        "terme": "Externalisation",
        "definition": "Confier une activité à une organisation extérieure."
      },
      {
        "terme": "Avantage concurrentiel",
        "definition": "Atout permettant de mieux se distinguer de concurrents sur des critères pertinents."
      }
    ],
    "exercices": [
      {
        "id": "management-t-chaine-valeur-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle activité peut soutenir la chaîne de valeur d'un fabricant sans constituer sa production directe ?",
        "indice": "Distingue une activité de soutien et la fabrication directe.",
        "correction": "La formation des salariés soutient les compétences nécessaires aux activités de production, de vente ou de service.",
        "choix": [
          "Former les salariés",
          "Assembler chaque produit",
          "Expédier chaque commande"
        ],
        "bonneReponse": 0
      },
      {
        "id": "management-t-chaine-valeur-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Une entreprise propose une réparation rapide grâce à des techniciens formés. Relie cette compétence à la valeur créée.",
        "indice": "Relie la ressource humaine à un bénéfice pour le client.",
        "correction": "La compétence des techniciens réduit les délais de réparation et améliore le service proposé aux clients. Elle peut contribuer à une différenciation si ce service est recherché et difficile à reproduire."
      },
      {
        "id": "management-t-chaine-valeur-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Une organisation envisage de confier son service informatique à un prestataire moins coûteux. Quels critères faut-il examiner avant de décider ?",
        "indice": "Évalue aussi les risques de dépendance et de continuité du service.",
        "correction": "Comparer le coût complet, la qualité, les engagements de disponibilité, la sécurité des données, la possibilité de changer de prestataire et la perte éventuelle de compétences internes. Un prix inférieur ne suffit pas à démontrer un avantage global."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "eco-gestion-1-revenu-epargne",
      "matiere": "Économie-gestion",
      "niveau": "premiere",
      "voie": "technologique",
      "serie": "STMG",
      "type": "methode",
      "titre": "Revenu disponible : consommation, épargne et budget des ménages",
      "resume": "Le revenu disponible d'un ménage correspond, dans une présentation simplifiée, aux revenus reçus augmentés des prestations monétaires et diminués des impôts directs et cotisations concernés. Il permet de financer la consommation et l'épargne.",
      "source": "https://eduscol.education.gouv.fr/5862/programmes-et-ressources-en-serie-stmg",
      "sourceTitre": "Éduscol · Économie-gestion au lycée"
    },
    "motsCles": [
      "revenu disponible",
      "propension à épargner",
      "budget du ménage",
      "consommation épargne",
      "pouvoir d'achat"
    ],
    "objectifs": [
      "Distinguer revenu initial et disponible",
      "Calculer une épargne et sa part",
      "Interpréter une variation de pouvoir d'achat"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Comprendre le revenu disponible",
        "paragraphes": [
          "Le revenu disponible d'un ménage correspond, dans une présentation simplifiée, aux revenus reçus augmentés des prestations monétaires et diminués des impôts directs et cotisations concernés. Il permet de financer la consommation et l'épargne.",
          "Sur une période, l'épargne correspond à la part du revenu disponible qui n'est pas consommée. Un taux d'épargne se calcule en divisant l'épargne par le revenu disponible, lorsque ce dernier est positif, puis en multipliant par 100."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Pouvoir d'achat et arbitrages budgétaires",
        "paragraphes": [
          "Le pouvoir d'achat dépend du revenu et du niveau des prix. Si le revenu nominal augmente moins rapidement que les prix, le volume de biens et services achetable peut diminuer. Il faut comparer des évolutions relatives sur la même période.",
          "Un budget de ménage distingue dépenses régulières, dépenses variables et dépenses exceptionnelles. Les arbitrages dépendent des besoins, des contraintes et des projets ; une situation chiffrée doit être analysée sans supposer que tous les ménages disposent des mêmes marges."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Revenu disponible",
        "definition": "Revenu pouvant être affecté à la consommation ou à l'épargne."
      },
      {
        "terme": "Épargne",
        "definition": "Part du revenu disponible non consommée."
      },
      {
        "terme": "Pouvoir d'achat",
        "definition": "Quantité de biens et services qu'un revenu permet d'acquérir."
      }
    ],
    "exercices": [
      {
        "id": "eco-gestion-1-revenu-epargne-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un ménage dispose de 2 000 € et consomme 1 800 € dans le mois. Calcule son épargne et son taux d'épargne.",
        "indice": "Calcule d'abord la part du revenu non consommée.",
        "correction": "L'épargne vaut 2 000 − 1 800 = 200 €. Le taux d'épargne vaut 200/2 000 × 100 = 10 %."
      },
      {
        "id": "eco-gestion-1-revenu-epargne-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Un revenu augmente de 2 % tandis que les prix augmentent de 5 %. Explique le sens de l'évolution du pouvoir d'achat.",
        "indice": "Compare les deux coefficients multiplicateurs.",
        "correction": "Le pouvoir d'achat diminue car les prix augmentent plus vite que le revenu nominal. Le rapport 1,02/1,05 ≈ 0,9714 correspond à une baisse d'environ 2,86 %, dans ce modèle simplifié."
      },
      {
        "id": "eco-gestion-1-revenu-epargne-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi deux ménages ayant le même revenu disponible peuvent-ils présenter des taux d'épargne différents ?",
        "indice": "Compare les contraintes et les besoins, pas seulement le revenu.",
        "correction": "Leurs charges, leur composition, leurs conditions de logement, leurs projets et leurs dépenses contraintes peuvent différer. Le revenu seul ne détermine pas les choix ni les possibilités d'épargne."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "hlp-t-humanite-violence",
      "matiere": "HLP",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "Humanité et violence : langage, responsabilité et déshumanisation",
      "resume": "Les textes littéraires et philosophiques peuvent interroger la manière dont la violence est racontée, expliquée ou rendue acceptable. Une représentation ne doit pas être confondue avec une approbation : le dispositif du texte et son contexte sont essentiels.",
      "source": "https://eduscol.education.gouv.fr/5805/programmes-et-ressources-en-humanites-litterature-et-philosophie-voie-g",
      "sourceTitre": "Éduscol · HLP au lycée"
    },
    "motsCles": [
      "humanité et violence",
      "déshumanisation",
      "responsabilité individuelle",
      "euphémisme",
      "langage et violence"
    ],
    "objectifs": [
      "Analyser les effets de mots déshumanisants",
      "Distinguer explication et justification",
      "Construire une réflexion sur la responsabilité"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Interroger les représentations de la violence",
        "paragraphes": [
          "Les textes littéraires et philosophiques peuvent interroger la manière dont la violence est racontée, expliquée ou rendue acceptable. Une représentation ne doit pas être confondue avec une approbation : le dispositif du texte et son contexte sont essentiels.",
          "La déshumanisation consiste notamment à réduire des personnes à des catégories qui occultent leur singularité et leur dignité. Le langage peut contribuer à cette réduction, mais ses effets doivent être étudiés en relation avec les actes, les institutions et les contextes."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Expliquer sans excuser et penser la responsabilité",
        "paragraphes": [
          "Expliquer les causes d'un acte violent consiste à rechercher les mécanismes ou circonstances qui permettent de le comprendre. Justifier un acte consiste à prétendre qu'il est légitime. Les deux opérations ne sont pas équivalentes.",
          "Dans un raisonnement, il faut distinguer la responsabilité individuelle et les contraintes collectives sans les opposer artificiellement. Une analyse peut examiner comment des institutions, des discours ou des pressions influencent les choix, tout en questionnant la responsabilité des acteurs."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Déshumanisation",
        "definition": "Réduction de personnes à des représentations niant leur dignité ou leur singularité."
      },
      {
        "terme": "Euphémisme",
        "definition": "Formulation atténuant la perception d'une réalité."
      },
      {
        "terme": "Justification",
        "definition": "Argument visant à établir la légitimité d'une action ou d'un jugement."
      }
    ],
    "exercices": [
      {
        "id": "hlp-t-humanite-violence-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle distinction est nécessaire dans une réflexion sur la violence ?",
        "indice": "Distingue comprendre un mécanisme et juger un acte.",
        "correction": "Comprendre les causes d'un acte ne signifie pas le déclarer légitime. L'explication et la justification répondent à des questions distinctes.",
        "choix": [
          "Expliquer implique toujours approuver",
          "Expliquer n'implique pas justifier",
          "Toute justification est un fait"
        ],
        "bonneReponse": 1
      },
      {
        "id": "hlp-t-humanite-violence-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Dans un texte fictif, des personnes sont désignées uniquement par des numéros. Analyse un effet possible de ce choix d'écriture.",
        "indice": "Observe ce que le remplacement des noms fait disparaître.",
        "correction": "Les numéros peuvent effacer les noms et la singularité des personnes, en donnant à voir une logique de dépersonnalisation. Il faut cependant examiner le contexte pour déterminer si le texte critique ou met simplement en scène ce procédé."
      },
      {
        "id": "hlp-t-humanite-violence-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Comment peut-on tenir compte des pressions exercées par un groupe sans supprimer automatiquement la responsabilité individuelle ?",
        "indice": "Examine les contraintes et la marge de décision de la personne.",
        "correction": "On peut analyser les contraintes, les possibilités d'action et les choix effectifs de chacun. Les pressions expliquent une partie des comportements, mais leur existence ne suffit pas à rendre toute décision inévitable ni toute action légitime."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "llcer-t-public-discourse",
      "matiere": "LLCER",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "Public discourse: rhetoric, audience and persuasion",
      "resume": "A public speech addresses an audience in a specific situation. The speaker may seek to inform, persuade, mobilise or justify a decision. Identifying the speaker, audience, occasion and main claim helps establish the purpose before interpreting individual words.",
      "source": "https://eduscol.education.gouv.fr/5814/programmes-et-ressources-en-langues-litteratures-et-cultures-etrangeres-et-regionales-voie-g",
      "sourceTitre": "Éduscol · LLCER au lycée"
    },
    "motsCles": [
      "public discourse",
      "rhetorical devices",
      "anaphora",
      "audience",
      "inclusive pronouns"
    ],
    "objectifs": [
      "Identifier l'auditoire d'un discours",
      "Analyser un procédé rhétorique",
      "Distinguer argument et effet persuasif"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Read a speech in its communicative context",
        "paragraphes": [
          "A public speech addresses an audience in a specific situation. The speaker may seek to inform, persuade, mobilise or justify a decision. Identifying the speaker, audience, occasion and main claim helps establish the purpose before interpreting individual words.",
          "Repetition, parallel structures and inclusive pronouns can contribute to a speech's persuasive effect. Anaphora is the repetition of a word or phrase at the beginning of successive clauses or sentences; its effect depends on what is repeated and how."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Evaluate evidence and rhetorical effects",
        "paragraphes": [
          "A persuasive expression is not automatically reliable evidence. A speaker may combine examples, statistics and emotional appeals, and these elements should be analysed separately. An audience can be moved by a claim even when the supporting information is weak.",
          "A literary or cultural analysis should connect a specific quotation to its possible effect. For instance, We can learn; we can change; we can act repeats we can and builds a rhythm of shared possibility. This observation does not require inventing the speaker's personal intentions."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Anaphora",
        "definition": "Repetition at the beginning of successive clauses or sentences."
      },
      {
        "terme": "Audience",
        "definition": "People addressed by a communicative act."
      },
      {
        "terme": "Rhetoric",
        "definition": "Use and study of language in communication and persuasion."
      }
    ],
    "exercices": [
      {
        "id": "llcer-t-public-discourse-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Which device appears in the original sequence We need time. We need trust. We need action?",
        "indice": "Identify the repeated words at the beginning of each sentence.",
        "correction": "Anaphora: the words We need are repeated at the beginning of three successive sentences, creating a rhythmic emphasis.",
        "choix": [
          "Anaphora",
          "An unrelated metaphor",
          "A change of narrator"
        ],
        "bonneReponse": 0
      },
      {
        "id": "llcer-t-public-discourse-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Explain one possible effect of the pronoun we in a public speech, using two English sentences.",
        "indice": "Connect the pronoun to a relationship with the audience.",
        "correction": "The pronoun we can present the speaker and audience as members of a shared group. Its effect depends on whom the pronoun actually includes or excludes in the context."
      },
      {
        "id": "llcer-t-public-discourse-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "A speaker repeats a dramatic claim several times without giving a source. Explain in English why repetition is not enough to establish the claim.",
        "indice": "Distinguish what makes a claim memorable from what supports its accuracy.",
        "correction": "Repetition can make a message memorable and emotionally powerful, but it does not provide independent evidence. The claim must be checked against reliable information; rhetorical effectiveness and factual reliability are different."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "italien-1-imperfetto",
      "matiere": "Italien",
      "niveau": "premiere",
      "voie": "toutes",
      "type": "methode",
      "titre": "L'imperfetto : habitudes, descriptions et arrière-plan du récit",
      "resume": "L'imperfetto se forme notamment avec les terminaisons -vo, -vi, -va, -vamo, -vate, -vano après les voyelles thématiques appropriées. Parlare donne parlavo, parlare à la deuxième personne parlavi ; credere donne credevo et dormire dormivo.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Italien au lycée"
    },
    "motsCles": [
      "imperfetto italiano",
      "imparfait italien",
      "mentre",
      "andavo",
      "ero"
    ],
    "objectifs": [
      "Former les verbes réguliers à l'imparfait",
      "Distinguer arrière-plan et événement",
      "Construire un récit au passé"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Former et reconnaître l'imparfait",
        "paragraphes": [
          "L'imperfetto se forme notamment avec les terminaisons -vo, -vi, -va, -vamo, -vate, -vano après les voyelles thématiques appropriées. Parlare donne parlavo, parlare à la deuxième personne parlavi ; credere donne credevo et dormire dormivo.",
          "Le verbe essere est irrégulier : ero, eri, era, eravamo, eravate, erano. Dans un récit, l'imperfetto exprime fréquemment un état, une description, une action habituelle ou une action en cours au moment d'un autre événement."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Articuler les temps du récit",
        "paragraphes": [
          "Dans Mentre studiavo, è arrivata Maria, l'imperfetto présente l'action en cours et le passato prossimo l'arrivée. Il ne faut pas réduire cette distinction à la longueur objective de l'action : le point de vue du récit compte.",
          "Pour raconter des souvenirs, on peut employer Da bambino, andavo spesso al parco pour exprimer une habitude, puis un temps d'événement lorsque l'on raconte un fait ponctuel. Les repères temporels aident à organiser la chronologie."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Imperfetto",
        "definition": "Temps italien fréquemment utilisé pour les habitudes et l'arrière-plan du récit."
      },
      {
        "terme": "Mentre",
        "definition": "Conjonction signifiant pendant que ou tandis que."
      },
      {
        "terme": "Da bambino",
        "definition": "Expression signifiant quand j'étais enfant, au masculin."
      }
    ],
    "exercices": [
      {
        "id": "italien-1-imperfetto-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Choisis la forme de essere à l'imperfetto pour io.",
        "indice": "Repère la forme irrégulière de essere.",
        "correction": "Ero est la première personne du singulier de essere à l'imperfetto ; sono est le présent et sarò le futur.",
        "choix": [
          "Sono",
          "Ero",
          "Sarò"
        ],
        "bonneReponse": 1
      },
      {
        "id": "italien-1-imperfetto-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis : Pendant que je lisais, Marco est arrivé.",
        "indice": "Utilise mentre suivi de l'imperfetto de leggere.",
        "correction": "Mentre leggevo, Marco è arrivato. Leggevo présente l'action en cours et è arrivato l'événement qui survient."
      },
      {
        "id": "italien-1-imperfetto-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Raconte en italien une habitude de ton enfance, puis un événement ponctuel qui s'est produit un jour.",
        "indice": "Distingue un repère de fréquence d'un événement situé.",
        "correction": "Exemple : Da bambino andavo spesso al parco. Un giorno ho incontrato un vecchio amico. Andavo exprime l'habitude et ho incontrato présente un événement ponctuel."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "chinois-1-modal-volonte",
      "matiere": "Chinois",
      "niveau": "premiere",
      "voie": "toutes",
      "type": "methode",
      "titre": "Chinois : exprimer un souhait et une possibilité avec 想 et 能",
      "resume": "Le verbe 想 (xiǎng) peut introduire un souhait ou une intention lorsqu'il est suivi d'un autre verbe. 我想学中文 (wǒ xiǎng xué Zhōngwén) signifie que je souhaite apprendre le chinois. Le verbe principal suit généralement 想.",
      "source": "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt",
      "sourceTitre": "Éduscol · Chinois au lycée"
    },
    "motsCles": [
      "verbes modaux chinois",
      "想 xiang",
      "能 neng",
      "愿望",
      "possibilité en chinois"
    ],
    "objectifs": [
      "Construire une phrase avec 想",
      "Exprimer une capacité ou possibilité avec 能",
      "Distinguer souhait et possibilité dans un dialogue"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Exprimer une intention avec 想",
        "paragraphes": [
          "Le verbe 想 (xiǎng) peut introduire un souhait ou une intention lorsqu'il est suivi d'un autre verbe. 我想学中文 (wǒ xiǎng xué Zhōngwén) signifie que je souhaite apprendre le chinois. Le verbe principal suit généralement 想.",
          "Pour nier un souhait dans la construction étudiée, on peut placer 不 devant 想 : 我不想去 (wǒ bù xiǎng qù), je ne souhaite pas y aller. La position de la négation contribue à déterminer le sens de l'énoncé."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Exprimer une capacité ou une possibilité avec 能",
        "paragraphes": [
          "能 (néng) indique notamment qu'une action est possible ou qu'une personne peut l'accomplir dans une situation donnée. 我今天不能来 (wǒ jīntiān bù néng lái) signifie que je ne peux pas venir aujourd'hui.",
          "Il faut distinguer le désir d'accomplir une action et la possibilité de la réaliser. 我想去，但是我不能去 signifie que je souhaite y aller mais que je ne peux pas. Les deux verbes permettent ainsi de préciser le sens d'un échange."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "想 (xiǎng)",
        "definition": "Vouloir ou souhaiter dans la construction étudiée."
      },
      {
        "terme": "能 (néng)",
        "definition": "Pouvoir, être en mesure de."
      },
      {
        "terme": "但是 (dànshì)",
        "definition": "Mais, connecteur de contraste."
      }
    ],
    "exercices": [
      {
        "id": "chinois-1-modal-volonte-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle phrase exprime le souhait d'apprendre le chinois ?",
        "indice": "Repère 想 avant le verbe 学.",
        "correction": "我想学中文 (wǒ xiǎng xué Zhōngwén) signifie que je souhaite apprendre le chinois ; 想 introduit le souhait.",
        "choix": [
          "我想学中文",
          "我不能来",
          "我今天很忙"
        ],
        "bonneReponse": 0
      },
      {
        "id": "chinois-1-modal-volonte-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Traduis 我今天不能来 en précisant la fonction de 今天.",
        "indice": "Identifie le repère temporel et le verbe modal nié.",
        "correction": "Je ne peux pas venir aujourd'hui. 今天 est le repère temporel, 不 nie 能, et 来 signifie venir."
      },
      {
        "id": "chinois-1-modal-volonte-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Écris en chinois une phrase indiquant que tu souhaites aller au cinéma, mais que tu ne peux pas y aller aujourd'hui.",
        "indice": "Combine 想去, 但是 et 今天不能去.",
        "correction": "Exemple : 我想去电影院，但是我今天不能去。 想 exprime le souhait ; 但是 introduit le contraste et 不能 indique que l'action n'est pas possible aujourd'hui."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "latin-t-proposition-relative",
      "matiere": "Latin",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "La proposition relative latine : qui, quae, quod",
      "resume": "Le pronom relatif latin qui, quae, quod s'accorde généralement en genre et en nombre avec son antécédent. En revanche, son cas dépend de sa fonction dans la proposition relative. Il peut donc avoir un cas différent de celui de l'antécédent.",
      "source": "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt",
      "sourceTitre": "Éduscol · Latin au lycée"
    },
    "motsCles": [
      "proposition relative latine",
      "qui quae quod",
      "pronom relatif latin",
      "antécédent",
      "quem"
    ],
    "objectifs": [
      "Identifier l'antécédent d'un relatif",
      "Analyser le cas du pronom relatif",
      "Traduire une relative sans perdre sa fonction"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Accorder le relatif avec son antécédent",
        "paragraphes": [
          "Le pronom relatif latin qui, quae, quod s'accorde généralement en genre et en nombre avec son antécédent. En revanche, son cas dépend de sa fonction dans la proposition relative. Il peut donc avoir un cas différent de celui de l'antécédent.",
          "Dans Puella, quae librum legit, venit, quae reprend puella au féminin singulier et joue le rôle de sujet de legit. Dans Liber, quem puella legit, quem reprend liber au masculin singulier mais constitue l'objet direct de legit."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Analyser la relative avant de traduire",
        "paragraphes": [
          "Pour traduire, on délimite d'abord la proposition relative en repérant son verbe. On identifie ensuite le nom repris et la fonction grammaticale du relatif dans cette proposition. Cette démarche évite de choisir une traduction uniquement à partir de la proximité des mots.",
          "Le français distingue notamment qui, que et dont selon la fonction et la construction. Le cas du relatif latin fournit un indice précieux, mais la traduction dépend aussi de la syntaxe du verbe et des prépositions éventuelles."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Antécédent",
        "definition": "Nom ou groupe nominal repris par le pronom relatif."
      },
      {
        "terme": "Pronom relatif",
        "definition": "Mot introduisant une relative et y remplissant une fonction."
      },
      {
        "terme": "Quem",
        "definition": "Forme masculine singulière accusative du relatif qui."
      }
    ],
    "exercices": [
      {
        "id": "latin-t-proposition-relative-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Dans Puella quae venit, quel groupe est repris par quae ?",
        "indice": "Cherche le nom féminin singulier auquel se rattache le relatif.",
        "correction": "Quae reprend puella, féminin singulier, et remplit ici la fonction de sujet du verbe venit.",
        "choix": [
          "Puella",
          "Venit",
          "Aucun antécédent possible"
        ],
        "bonneReponse": 0
      },
      {
        "id": "latin-t-proposition-relative-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Dans Liber quem puella legit, pourquoi le relatif est-il à l'accusatif alors que liber est au nominatif ?",
        "indice": "Distingue l'accord en genre et nombre du choix du cas.",
        "correction": "Quem reprend liber en genre et en nombre, mais il est le complément d'objet direct de legit dans la relative. Son cas dépend de cette fonction et non du cas de l'antécédent."
      },
      {
        "id": "latin-t-proposition-relative-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Traduis Puer, qui epistulam scribit, amicus meus est et identifie la relative.",
        "indice": "Repère les deux verbes et sépare la relative de la principale.",
        "correction": "Le garçon qui écrit une lettre est mon ami. Qui epistulam scribit est la relative ; qui reprend puer et est sujet de scribit. Epistulam est l'objet direct."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "grec-t-aoriste-actif",
      "matiere": "Grec ancien",
      "niveau": "terminale",
      "voie": "generale",
      "type": "methode",
      "titre": "L'aoriste grec : aspect et reconnaissance des formes actives",
      "resume": "L'aoriste grec présente souvent un événement de manière globale, sans insister sur son déroulement interne. À l'indicatif, il est généralement employé pour des événements passés ; d'autres modes ne portent pas nécessairement cette même valeur temporelle.",
      "source": "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt",
      "sourceTitre": "Éduscol · Grec ancien au lycée"
    },
    "motsCles": [
      "aoriste grec",
      "aoriste sigmatique",
      "ἔλυσα",
      "augment grec",
      "aspect verbal"
    ],
    "objectifs": [
      "Reconnaître un aoriste sigmatique simple",
      "Distinguer aspect global et action en cours",
      "Traduire un verbe à partir du contexte"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Reconnaître quelques formes de l'aoriste",
        "paragraphes": [
          "L'aoriste grec présente souvent un événement de manière globale, sans insister sur son déroulement interne. À l'indicatif, il est généralement employé pour des événements passés ; d'autres modes ne portent pas nécessairement cette même valeur temporelle.",
          "Dans l'aoriste sigmatique actif de λύω, on rencontre notamment ἔλυσα, ἔλυσας, ἔλυσε(ν). L'augment initial et le marqueur σ contribuent à reconnaître cette formation. Tous les aoristes ne suivent pas ce modèle : certains ont un autre radical."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interpréter l'aspect dans un récit",
        "paragraphes": [
          "L'imparfait peut présenter une action dans son déroulement ou son caractère répété, tandis que l'aoriste présente souvent un événement dans sa globalité. La distinction ne se réduit donc pas à une opposition entre action longue et action courte.",
          "Pour traduire un verbe, il faut identifier le temps, le mode, la personne et la voix, puis examiner le contexte. Un aoriste indicatif peut souvent se rendre en français par un passé simple ou un passé composé."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Aoriste",
        "definition": "Forme verbale grecque présentant souvent le procès dans sa globalité."
      },
      {
        "terme": "Augment",
        "definition": "Marque présente notamment dans certaines formes passées de l'indicatif."
      },
      {
        "terme": "ἔλυσα",
        "definition": "Première personne du singulier de l'aoriste actif indicatif de λύω."
      }
    ],
    "exercices": [
      {
        "id": "grec-t-aoriste-actif-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle forme est l'aoriste actif indicatif, première personne du singulier de λύω ?",
        "indice": "Repère l'augment initial et la terminaison de première personne.",
        "correction": "Ἔλυσα est la forme attendue : elle comporte l'augment et le marqueur sigmatique de cet aoriste.",
        "choix": [
          "λύω",
          "ἔλυσα",
          "λύεις"
        ],
        "bonneReponse": 1
      },
      {
        "id": "grec-t-aoriste-actif-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Analyse ἔλυσας en indiquant le temps, la voix et la personne.",
        "indice": "Compare la terminaison -ας à celle de la première personne.",
        "correction": "Il s'agit de l'aoriste sigmatique actif indicatif, deuxième personne du singulier de λύω. Selon le contexte, on peut traduire tu délias ou tu as délié."
      },
      {
        "id": "grec-t-aoriste-actif-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi un événement qui a duré plusieurs années peut-il quand même être présenté à l'aoriste dans un récit grec ?",
        "indice": "Distingue la durée réelle et le point de vue grammatical.",
        "correction": "L'aoriste présente le procès globalement, sans insister sur son déroulement interne. Sa valeur aspectuelle ne fixe pas une durée réelle courte : un événement long peut être considéré comme un tout."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ac-sti2d-t-plan-echelle",
      "matiere": "Architecture et construction",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Plans et échelles : dimensions réelles, surfaces et lecture de cotation",
      "resume": "Un plan à l'échelle 1:50 représente une longueur réelle cinquante fois plus grande que sa longueur sur le dessin, à unités identiques. Une longueur de 4 cm sur ce plan correspond donc à 200 cm, soit 2 m en réalité.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Architecture et construction au lycée"
    },
    "motsCles": [
      "échelle de plan",
      "cotation de bâtiment",
      "plan architectural",
      "dimensions réelles",
      "surface à l'échelle"
    ],
    "objectifs": [
      "Convertir une longueur entre plan et réalité",
      "Distinguer longueur et surface à l'échelle",
      "Vérifier une dimension à partir des cotes"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Comprendre les rapports d'échelle",
        "paragraphes": [
          "Un plan à l'échelle 1:50 représente une longueur réelle cinquante fois plus grande que sa longueur sur le dessin, à unités identiques. Une longueur de 4 cm sur ce plan correspond donc à 200 cm, soit 2 m en réalité.",
          "Le facteur d'échelle d'une surface est le carré de celui des longueurs. Lorsqu'on change l'échelle d'un plan de 1:50 à 1:100, les longueurs dessinées sont divisées par deux et les surfaces dessinées par quatre."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Lire les cotes et contrôler la cohérence",
        "paragraphes": [
          "Une cote inscrite sur un plan indique une dimension réelle selon les conventions et unités précisées. Lorsqu'un document est redimensionné à l'impression ou à l'écran, mesurer directement le dessin peut devenir trompeur si l'échelle n'est plus respectée.",
          "Pour vérifier un aménagement, on utilise les cotes disponibles, on contrôle les unités et on distingue dimensions intérieures et extérieures. Une épaisseur de paroi peut expliquer une différence entre surface utile et dimensions globales."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Échelle 1:n",
        "definition": "Rapport selon lequel une longueur dessinée représente n fois cette longueur réelle."
      },
      {
        "terme": "Cote",
        "definition": "Indication de dimension inscrite sur un dessin technique."
      },
      {
        "terme": "Surface utile",
        "definition": "Surface considérée selon les dimensions et conventions d'usage retenues."
      }
    ],
    "exercices": [
      {
        "id": "ac-sti2d-t-plan-echelle-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Sur un plan au 1:100, une pièce mesure 4,5 cm de longueur. Calcule la longueur réelle.",
        "indice": "Multiplie la longueur dessinée par 100.",
        "correction": "4,5 × 100 = 450 cm, soit 4,5 m. Le facteur s'applique à des longueurs exprimées dans la même unité."
      },
      {
        "id": "ac-sti2d-t-plan-echelle-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Une pièce rectangulaire de 6 m sur 4 m est dessinée au 1:50. Détermine ses dimensions sur le plan.",
        "indice": "Convertis les dimensions réelles en centimètres avant de diviser.",
        "correction": "600/50 = 12 cm et 400/50 = 8 cm. Le dessin occupe donc un rectangle de 12 cm sur 8 cm."
      },
      {
        "id": "ac-sti2d-t-plan-echelle-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Un plan imprimé a été réduit automatiquement, mais une cote indique 3,00 m. Pourquoi faut-il préférer la cote à une mesure à la règle ?",
        "indice": "Distingue la dimension écrite de la taille du dessin imprimé.",
        "correction": "La réduction modifie la longueur imprimée sans changer la dimension réelle annoncée par la cote. Sauf incohérence documentaire, la cote fait référence ; mesurer le dessin avec l'échelle initiale peut produire une erreur."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "ee-sti2d-t-cout-electricite",
      "matiere": "Énergies et environnement",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Consommation électrique : profil de puissance, énergie et coût",
      "resume": "La puissance décrit un débit d'énergie instantané ou moyen. Pour une puissance constante P exprimée en kW pendant une durée t en heures, l'énergie vaut E = P × t en kWh. Lorsque la puissance varie par paliers, on additionne les énergies de chaque palier.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Énergies et environnement au lycée"
    },
    "motsCles": [
      "profil de puissance",
      "coût électrique",
      "énergie en kWh",
      "consommation électrique",
      "puissance moyenne"
    ],
    "objectifs": [
      "Calculer l'énergie à partir d'un profil",
      "Estimer un coût variable",
      "Comparer des scénarios d'utilisation"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Calculer l'énergie consommée sur une période",
        "paragraphes": [
          "La puissance décrit un débit d'énergie instantané ou moyen. Pour une puissance constante P exprimée en kW pendant une durée t en heures, l'énergie vaut E = P × t en kWh. Lorsque la puissance varie par paliers, on additionne les énergies de chaque palier.",
          "Un profil de puissance peut présenter des phases de veille, de fonctionnement nominal et de fonctionnement renforcé. La puissance moyenne sur une période est l'énergie totale divisée par la durée totale, et non la moyenne simple des niveaux si leurs durées diffèrent."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interpréter la consommation et son coût",
        "paragraphes": [
          "Avec un tarif variable supposé constant de p euros par kWh, le coût d'énergie vaut E × p. Ce calcul ne comprend pas automatiquement les abonnements, taxes ou autres frais ; les données doivent préciser ce qui est inclus.",
          "Réduire la puissance d'un équipement, limiter son temps d'utilisation ou améliorer son efficacité peut réduire la consommation. La comparaison doit porter sur un service rendu équivalent et considérer les coûts d'investissement lorsque cela est pertinent."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "kWh",
        "definition": "Énergie fournie par 1 kW pendant une heure."
      },
      {
        "terme": "Profil de puissance",
        "definition": "Évolution de la puissance au cours du temps."
      },
      {
        "terme": "Puissance moyenne",
        "definition": "Énergie totale divisée par la durée correspondante."
      }
    ],
    "exercices": [
      {
        "id": "ee-sti2d-t-cout-electricite-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un appareil de 800 W fonctionne 2,5 heures. Calcule l'énergie consommée en kWh.",
        "indice": "Convertis les watts en kilowatts avant de multiplier.",
        "correction": "800 W = 0,8 kW ; E = 0,8 × 2,5 = 2 kWh. La conversion en kW est nécessaire pour obtenir des kWh."
      },
      {
        "id": "ee-sti2d-t-cout-electricite-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un équipement consomme 1 kW pendant 2 h puis 0,1 kW pendant 6 h. Calcule l'énergie totale et la puissance moyenne.",
        "indice": "Additionne les énergies avant de calculer la moyenne temporelle.",
        "correction": "E = 1 × 2 + 0,1 × 6 = 2,6 kWh. La durée totale vaut 8 h ; la puissance moyenne vaut 2,6/8 = 0,325 kW."
      },
      {
        "id": "ee-sti2d-t-cout-electricite-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "calcul",
        "enonce": "Un appareil consomme 4 kWh par jour. Une amélioration réduit cette consommation de 25 %. Avec un tarif fictif de 0,20 €/kWh, estime l'économie annuelle sur 365 jours.",
        "indice": "Calcule d'abord les kWh évités chaque jour.",
        "correction": "L'économie quotidienne vaut 4 × 0,25 = 1 kWh. Sur 365 jours, 365 kWh sont économisés, soit 73 € au tarif supposé constant, hors investissement et frais fixes."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "itec-sti2d-t-fabrication-additive",
      "matiere": "Innovation technologique et éco-conception",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Fabrication additive : orientation, supports et choix du procédé",
      "resume": "La fabrication additive construit une pièce à partir d'un modèle numérique en ajoutant de la matière progressivement. Dans un procédé par dépôt de filament, la pièce est généralement réalisée couche après couche ; d'autres procédés utilisent des poudres ou des résines.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Innovation technologique et éco-conception au lycée"
    },
    "motsCles": [
      "fabrication additive",
      "impression 3D",
      "orientation des couches",
      "supports d'impression",
      "anisotropie"
    ],
    "objectifs": [
      "Distinguer fabrication additive et soustractive",
      "Expliquer l'effet de l'orientation des couches",
      "Comparer des procédés selon le besoin"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Comprendre la fabrication par ajout de matière",
        "paragraphes": [
          "La fabrication additive construit une pièce à partir d'un modèle numérique en ajoutant de la matière progressivement. Dans un procédé par dépôt de filament, la pièce est généralement réalisée couche après couche ; d'autres procédés utilisent des poudres ou des résines.",
          "La fabrication soustractive retire au contraire de la matière d'un brut, par exemple lors d'un usinage. Le choix ne dépend pas seulement de la géométrie : série de production, matériau, qualité attendue, délai et coût doivent être considérés."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Orientation et contraintes du procédé",
        "paragraphes": [
          "L'orientation de fabrication peut influencer le temps d'impression, l'état de surface, la quantité de supports et les propriétés mécaniques. Certaines pièces obtenues couche par couche présentent des propriétés différentes selon la direction sollicitée.",
          "Un support temporaire peut être nécessaire pour certaines géométries, selon le procédé. Il consomme de la matière et nécessite parfois une opération de retrait. L'optimisation consiste à rechercher une orientation compatible avec les surfaces fonctionnelles et les contraintes mécaniques."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Fabrication additive",
        "definition": "Procédé de fabrication par ajout progressif de matière."
      },
      {
        "terme": "Anisotropie",
        "definition": "Variation d'une propriété selon la direction considérée."
      },
      {
        "terme": "Support temporaire",
        "definition": "Structure auxiliaire utilisée pour fabriquer certaines formes."
      }
    ],
    "exercices": [
      {
        "id": "itec-sti2d-t-fabrication-additive-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle opération illustre un procédé additif plutôt que soustractif ?",
        "indice": "Distingue construire par ajout et former par enlèvement.",
        "correction": "Déposer successivement des couches de matière pour construire une pièce est un exemple de fabrication additive.",
        "choix": [
          "Fraiser un bloc",
          "Déposer des couches de filament",
          "Percer une plaque"
        ],
        "bonneReponse": 1
      },
      {
        "id": "itec-sti2d-t-fabrication-additive-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Pourquoi modifier l'orientation d'une pièce imprimée peut-il modifier sa résistance dans une direction donnée ?",
        "indice": "Relie la direction des efforts à celle des couches.",
        "correction": "Les interfaces entre couches et les conditions du procédé peuvent conduire à des propriétés anisotropes. Il faut orienter la pièce en tenant compte des efforts et vérifier les propriétés du matériau réellement fabriqué."
      },
      {
        "id": "itec-sti2d-t-fabrication-additive-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Un prototype complexe est nécessaire en deux exemplaires, puis une grande série est envisagée. Comment comparer l'impression additive et un procédé industriel de série ?",
        "indice": "Compare les coûts de préparation et ceux de chaque exemplaire.",
        "correction": "Comparer la faisabilité géométrique, le délai de mise au point, l'outillage, la qualité et le coût par pièce. L'additif peut être pertinent pour les prototypes, tandis qu'un autre procédé peut devenir avantageux pour une grande série ; il faut chiffrer le cas réel."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "sin-sti2d-t-conversion-analogique",
      "matiere": "Systèmes d'information et numérique",
      "niveau": "terminale",
      "voie": "technologique",
      "serie": "STI2D",
      "type": "technologie",
      "titre": "Conversion analogique-numérique : résolution, codes et acquisition",
      "resume": "Un capteur peut produire une tension analogique variant avec la grandeur mesurée. Un convertisseur analogique-numérique attribue à la tension d'entrée un code numérique parmi un nombre fini de possibilités, ce qui permet son traitement informatique.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Systèmes d'information et numérique au lycée"
    },
    "motsCles": [
      "conversion analogique numérique",
      "convertisseur analogique numérique",
      "résolution ADC",
      "quantification",
      "code binaire"
    ],
    "objectifs": [
      "Distinguer acquisition et quantification",
      "Calculer le pas d'un convertisseur idéal",
      "Interpréter une limite de résolution"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Acquérir une grandeur analogique",
        "paragraphes": [
          "Un capteur peut produire une tension analogique variant avec la grandeur mesurée. Un convertisseur analogique-numérique attribue à la tension d'entrée un code numérique parmi un nombre fini de possibilités, ce qui permet son traitement informatique.",
          "Un convertisseur de N bits possède 2^N codes possibles. Dans un modèle idéal de quantification uniforme sur une étendue de tension V, le pas peut être défini comme V/2^N avec la convention de 2^N intervalles. Il faut respecter la convention du convertisseur étudié."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Évaluer la précision de la mesure",
        "paragraphes": [
          "Deux tensions proches peuvent conduire au même code si elles appartiennent au même intervalle de quantification. Augmenter le nombre de bits diminue le pas idéal pour une étendue inchangée, mais n'élimine ni le bruit ni les erreurs du capteur.",
          "L'échantillonnage concerne les instants de mesure tandis que la quantification concerne les valeurs possibles. Une acquisition correcte doit choisir la fréquence d'échantillonnage, l'étendue et la résolution en fonction du signal et des contraintes."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "ADC",
        "definition": "Convertisseur analogique-numérique, analog-to-digital converter."
      },
      {
        "terme": "Quantification",
        "definition": "Association d'une mesure à une valeur ou un code discret."
      },
      {
        "terme": "Résolution",
        "definition": "Capacité à distinguer des variations de la grandeur dans un modèle de mesure."
      }
    ],
    "exercices": [
      {
        "id": "sin-sti2d-t-conversion-analogique-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Combien de codes différents un convertisseur de 8 bits peut-il produire ?",
        "indice": "Chaque bit possède deux états possibles.",
        "correction": "2^8 = 256 codes, généralement numérotés de 0 à 255 pour un codage non signé."
      },
      {
        "id": "sin-sti2d-t-conversion-analogique-2",
        "partieId": "partie-1",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "calcul",
        "enonce": "Un convertisseur idéal 10 bits couvre 0 à 5 V avec 1 024 intervalles. Calcule le pas de quantification.",
        "indice": "Divise l'étendue par le nombre d'intervalles.",
        "correction": "Le pas vaut 5/1 024 ≈ 0,004883 V, soit environ 4,88 mV. Ce calcul utilise la convention explicitement donnée dans l'énoncé."
      },
      {
        "id": "sin-sti2d-t-conversion-analogique-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Pourquoi passer de 10 à 12 bits ne garantit-il pas une mesure quatre fois plus exacte dans un système réel ?",
        "indice": "Distingue le pas de quantification et les autres sources d'erreur.",
        "correction": "Le pas idéal est divisé par quatre, mais le bruit, les erreurs de calibration, la stabilité de la référence et les limitations du capteur persistent. La résolution théorique ne suffit donc pas à déterminer l'exactitude globale."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "si-t-reponse-indicielle",
      "matiere": "Sciences de l'ingénieur",
      "niveau": "terminale",
      "voie": "generale",
      "type": "technologie",
      "titre": "Réponse indicielle : régime transitoire, stabilité et temps de réponse",
      "resume": "Une réponse indicielle est la réponse d'un système à une entrée en échelon, c'est-à-dire une entrée qui change brusquement de valeur puis reste constante. Elle permet notamment d'observer le régime transitoire et la valeur atteinte en régime permanent si elle existe.",
      "source": "https://eduscol.education.gouv.fr/5832/programmes-et-ressources-en-sciences-de-l-ingenieur-voie-gt",
      "sourceTitre": "Éduscol · Sciences de l'ingénieur au lycée"
    },
    "motsCles": [
      "réponse indicielle",
      "temps de réponse à 5 %",
      "régime transitoire",
      "valeur finale",
      "dépassement"
    ],
    "objectifs": [
      "Lire une réponse à un échelon",
      "Déterminer un temps de réponse",
      "Comparer rapidité et dépassement"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Observer la réponse d'un système",
        "paragraphes": [
          "Une réponse indicielle est la réponse d'un système à une entrée en échelon, c'est-à-dire une entrée qui change brusquement de valeur puis reste constante. Elle permet notamment d'observer le régime transitoire et la valeur atteinte en régime permanent si elle existe.",
          "Le dépassement correspond à un passage au-delà de la valeur finale dans une réponse qui peut ensuite revenir vers cette valeur. Les oscillations et leur évolution donnent des informations sur le comportement dynamique ; une observation expérimentale seule ne démontre pas toujours la stabilité générale."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Mesurer les performances temporelles",
        "paragraphes": [
          "Le temps de réponse à 5 % est, pour une réponse partant de zéro avec valeur finale positive, le temps à partir duquel la sortie reste dans la bande comprise entre 95 % et 105 % de cette valeur. Il faut vérifier qu'elle n'en ressort pas ensuite.",
          "La rapidité d'un système ne se juge pas indépendamment de ses autres exigences. Une réponse rapide mais avec un dépassement important peut être inadaptée selon la précision ou les contraintes mécaniques du dispositif. Les critères sont liés au cahier des charges."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Échelon",
        "definition": "Entrée passant brusquement à une nouvelle valeur constante."
      },
      {
        "terme": "Régime transitoire",
        "definition": "Phase durant laquelle la sortie évolue vers son comportement permanent."
      },
      {
        "terme": "Dépassement",
        "definition": "Écart maximal de la sortie au-delà de la valeur finale dans le cas étudié."
      }
    ],
    "exercices": [
      {
        "id": "si-t-reponse-indicielle-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Une réponse part de zéro et atteint finalement 20 unités. Donne les limites de la bande à ±5 %.",
        "indice": "Calcule 5 % de la valeur finale puis ajoute et retranche.",
        "correction": "5 % de 20 vaut 1. La bande est donc comprise entre 19 et 21 unités, selon la convention de l'exercice."
      },
      {
        "id": "si-t-reponse-indicielle-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "La réponse entre dans la bande à ±5 % à t = 1 s, en ressort à 1,4 s, puis y reste à partir de 2 s. Quel est le temps de réponse ?",
        "indice": "Repère l'instant après lequel la sortie ne quitte plus la bande.",
        "correction": "Le temps de réponse est 2 s, car c'est à partir de cet instant que la sortie reste dans la bande. La première entrée à 1 s ne suffit pas."
      },
      {
        "id": "si-t-reponse-indicielle-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Deux commandes atteignent leur régime permanent en 1 s et 2 s, mais la première dépasse fortement la consigne. Peut-on choisir la première uniquement parce qu'elle est plus rapide ?",
        "indice": "Confronte plusieurs critères au besoin du système.",
        "correction": "Non. Il faut comparer les exigences de dépassement, de précision et de rapidité du cahier des charges. Une commande plus rapide peut être inadaptée si son dépassement enfreint une contrainte importante."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "eps-badminton-placement",
      "matiere": "EPS",
      "niveau": "tous",
      "voie": "toutes",
      "type": "methode",
      "titre": "Badminton : placement, trajectoires et choix tactiques",
      "resume": "En badminton, le placement de l'adversaire et la position du volant au moment de la frappe influencent le choix de trajectoire. Un dégagement peut envoyer le volant vers le fond du terrain, tandis qu'un amorti vise une zone proche du filet.",
      "source": "https://eduscol.education.gouv.fr/5784/programmes-et-ressources-en-education-physique-et-sportive-eps-voie-gt",
      "sourceTitre": "Éduscol · EPS au lycée"
    },
    "motsCles": [
      "badminton",
      "trajectoires du volant",
      "dégagement",
      "amorti",
      "placement badminton"
    ],
    "objectifs": [
      "Identifier les espaces libres",
      "Comparer des trajectoires selon la situation",
      "Analyser un choix tactique à partir d'observations"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Observer le placement et les trajectoires",
        "paragraphes": [
          "En badminton, le placement de l'adversaire et la position du volant au moment de la frappe influencent le choix de trajectoire. Un dégagement peut envoyer le volant vers le fond du terrain, tandis qu'un amorti vise une zone proche du filet.",
          "Il faut distinguer intention tactique et réussite technique. Choisir une zone libre peut être pertinent, mais une frappe mal réalisée peut envoyer le volant hors des limites ou offrir une situation favorable à l'adversaire."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Construire un projet de jeu observable",
        "paragraphes": [
          "Un projet tactique peut consister à déplacer l'adversaire entre plusieurs zones puis à exploiter un espace libre. Le joueur doit aussi se replacer selon sa situation et rester attentif à la trajectoire effectivement renvoyée.",
          "Pour analyser un échange, on peut noter la zone de départ, la trajectoire choisie, la position adverse et le résultat. Cette observation aide à adapter les choix sans confondre un point gagné par hasard et une stratégie régulièrement efficace."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Dégagement",
        "definition": "Trajectoire visant généralement une zone éloignée, vers le fond du terrain."
      },
      {
        "terme": "Amorti",
        "definition": "Trajectoire visant une zone proche du filet."
      },
      {
        "terme": "Projet tactique",
        "definition": "Intention d'organisation des actions pour répondre à une situation de jeu."
      }
    ],
    "exercices": [
      {
        "id": "eps-badminton-placement-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Un adversaire est très avancé près du filet. Quelle trajectoire peut exploiter l'espace libre au fond si la situation de frappe le permet ?",
        "indice": "Observe l'espace laissé libre par le placement adverse.",
        "correction": "Un dégagement vers le fond du terrain peut exploiter cet espace, à condition d'être réalisable et de rester dans les limites.",
        "choix": [
          "Un dégagement",
          "Toujours un amorti au même endroit",
          "Une frappe volontairement hors du terrain"
        ],
        "bonneReponse": 0
      },
      {
        "id": "eps-badminton-placement-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Pourquoi un bon choix tactique peut-il malgré tout conduire à perdre un échange ?",
        "indice": "Distingue l'intention et l'exécution de la frappe.",
        "correction": "La réalisation technique, la précision, la qualité de la réponse adverse et les conditions de l'échange influencent le résultat. Un choix pertinent ne garantit pas mécaniquement la réussite du point."
      },
      {
        "id": "eps-badminton-placement-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Propose trois informations à relever pendant plusieurs échanges pour évaluer un projet visant à déplacer l'adversaire.",
        "indice": "Choisis des observations qui relient placement, décision et réalisation.",
        "correction": "Relever la position adverse au moment de la frappe, la zone visée et la zone effectivement atteinte, puis le résultat de l'échange si possible. La comparaison de plusieurs situations renseigne mieux qu'un seul point."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "technologie-t-materiaux-proprietes",
      "matiere": "Technologie",
      "niveau": "tous",
      "voie": "toutes",
      "type": "technologie",
      "titre": "Choisir un matériau : masse, rigidité, résistance et usage",
      "resume": "La masse volumique indique la masse par unité de volume. La rigidité décrit la résistance à la déformation dans un contexte mécanique donné ; la résistance mécanique concerne notamment les contraintes supportables avant certaines défaillances. Ces notions ne sont pas équivalentes.",
      "source": "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d",
      "sourceTitre": "Éduscol · Technologie au lycée"
    },
    "motsCles": [
      "propriétés des matériaux",
      "masse volumique",
      "rigidité matériau",
      "résistance mécanique",
      "choix matériau"
    ],
    "objectifs": [
      "Distinguer propriétés mécaniques et physiques",
      "Calculer une masse à partir d'un volume",
      "Justifier un matériau selon le besoin"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Comparer des propriétés mesurables",
        "paragraphes": [
          "La masse volumique indique la masse par unité de volume. La rigidité décrit la résistance à la déformation dans un contexte mécanique donné ; la résistance mécanique concerne notamment les contraintes supportables avant certaines défaillances. Ces notions ne sont pas équivalentes.",
          "Une pièce peut être légère mais se déformer fortement selon sa forme et son matériau. Pour comparer des solutions, il faut identifier les propriétés mesurées ainsi que les conditions de chargement, la géométrie et les dimensions de l'objet."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Choisir en fonction de contraintes réelles",
        "paragraphes": [
          "Pour un objet destiné à être transporté, la masse peut être un critère important. Pour une pièce supportant un effort, la rigidité, la résistance et le comportement dans les conditions d'utilisation doivent également être étudiés.",
          "Le choix du matériau tient compte de la fabrication, du coût, de la durée de vie et de la fin de vie. Une propriété avantageuse ne rend pas un matériau universellement préférable : on doit définir les priorités du cahier des charges."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Masse volumique",
        "definition": "Rapport entre masse et volume."
      },
      {
        "terme": "Rigidité",
        "definition": "Aptitude d'une structure à limiter sa déformation sous chargement."
      },
      {
        "terme": "Cahier des charges",
        "definition": "Document exprimant les besoins et contraintes de la solution."
      }
    ],
    "exercices": [
      {
        "id": "technologie-t-materiaux-proprietes-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "calcul",
        "enonce": "Un matériau possède une masse volumique de 2,7 g/cm³. Calcule la masse d'une pièce pleine de volume 40 cm³.",
        "indice": "Multiplie la masse volumique par le volume.",
        "correction": "m = ρV = 2,7 × 40 = 108 g. Les unités sont cohérentes et le modèle suppose une pièce homogène et pleine."
      },
      {
        "id": "technologie-t-materiaux-proprietes-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Deux matériaux sont de même masse volumique mais un objet fabriqué avec le premier est plus rigide. Pourquoi cette situation est-elle possible ?",
        "indice": "Distingue masse, propriétés mécaniques et géométrie.",
        "correction": "La masse volumique et les propriétés mécaniques sont différentes. La rigidité dépend aussi de la géométrie, des conditions d'appui et des propriétés du matériau. Une même masse volumique ne garantit donc pas la même déformation."
      },
      {
        "id": "technologie-t-materiaux-proprietes-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Un boîtier doit être léger, résister aux chocs et être démontable. Propose une démarche de choix sans désigner un matériau par intuition.",
        "indice": "Définis des critères et des essais avant de retenir une solution.",
        "correction": "Lister les exigences mesurables, comparer les propriétés et coûts de plusieurs solutions, réaliser des essais représentatifs de chocs et vérifier le démontage. Le choix doit être justifié par des résultats, en tenant compte des compromis."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  },
  {
    "fiche": {
      "id": "philo-t-conscience-inconscient",
      "matiere": "Philosophie",
      "niveau": "terminale",
      "voie": "toutes",
      "type": "methode",
      "titre": "La conscience : connaissance de soi, limites et inconscient",
      "resume": "La conscience peut désigner la capacité de faire l'expérience de ses perceptions, pensées ou actions et, dans un autre sens, de se prendre soi-même pour objet de réflexion. Avoir conscience d'une action ne signifie pas nécessairement en connaître toutes les causes.",
      "source": "https://eduscol.education.gouv.fr/5826/programmes-et-ressources-en-philosophie-voie-gt",
      "sourceTitre": "Éduscol · Philosophie au lycée"
    },
    "motsCles": [
      "conscience et inconscient",
      "connaissance de soi",
      "introspection",
      "conscience de soi",
      "inconscient"
    ],
    "objectifs": [
      "Distinguer conscience et connaissance complète de soi",
      "Formuler une difficulté philosophique",
      "Construire une objection à la transparence à soi"
    ],
    "parties": [
      {
        "id": "partie-1",
        "titre": "Conscience et rapport à soi-même",
        "paragraphes": [
          "La conscience peut désigner la capacité de faire l'expérience de ses perceptions, pensées ou actions et, dans un autre sens, de se prendre soi-même pour objet de réflexion. Avoir conscience d'une action ne signifie pas nécessairement en connaître toutes les causes.",
          "L'introspection consiste à porter son attention sur sa propre vie mentale. Elle peut permettre de décrire des pensées ou des émotions, mais elle n'offre pas automatiquement une connaissance complète et infaillible des mécanismes qui les produisent."
        ]
      },
      {
        "id": "partie-2",
        "titre": "Interroger les limites de la connaissance de soi",
        "paragraphes": [
          "Des habitudes, des influences sociales ou des processus mentaux dont nous n'avons pas une conscience immédiate peuvent intervenir dans nos comportements. Le terme inconscient possède plusieurs usages théoriques ; il faut préciser de quel sens on parle dans une argumentation.",
          "Une dissertation peut opposer l'expérience de la conscience de soi à la difficulté de se connaître intégralement. L'enjeu n'est pas de nier toute connaissance personnelle, mais d'examiner ses conditions, ses limites et les moyens éventuels de la corriger."
        ]
      }
    ],
    "vocabulaire": [
      {
        "terme": "Introspection",
        "definition": "Examen de sa propre expérience mentale."
      },
      {
        "terme": "Conscience de soi",
        "definition": "Rapport réflexif dans lequel un sujet se prend lui-même pour objet."
      },
      {
        "terme": "Inconscient",
        "definition": "Terme désignant, selon les cadres théoriques, des processus ou contenus non immédiatement conscients."
      }
    ],
    "exercices": [
      {
        "id": "philo-t-conscience-inconscient-1",
        "partieId": "partie-1",
        "rubrique": "Découvrir",
        "niveau": "Découvrir",
        "type": "qcm",
        "enonce": "Quelle affirmation distingue correctement conscience d'une action et connaissance de toutes ses causes ?",
        "indice": "Distingue l'expérience vécue et l'explication complète.",
        "correction": "On peut savoir ce que l'on fait sans connaître entièrement les mécanismes et influences qui expliquent son comportement.",
        "choix": [
          "Toute action consciente est intégralement expliquée",
          "On peut agir consciemment sans connaître toutes ses motivations",
          "La conscience ne donne aucune connaissance"
        ],
        "bonneReponse": 1
      },
      {
        "id": "philo-t-conscience-inconscient-2",
        "partieId": "partie-2",
        "rubrique": "Appliquer",
        "niveau": "Appliquer",
        "type": "redaction",
        "enonce": "Formule une difficulté philosophique à partir de la question : sommes-nous les mieux placés pour nous connaître ?",
        "indice": "Oppose un accès privilégié à la possibilité d'une connaissance limitée.",
        "correction": "Nous avons un accès direct à une partie de notre expérience, mais des habitudes et biais peuvent limiter cette connaissance. La difficulté consiste à articuler le privilège de la première personne et la possibilité d'erreur sur soi."
      },
      {
        "id": "philo-t-conscience-inconscient-3",
        "partieId": "partie-2",
        "rubrique": "Approfondir",
        "niveau": "Approfondir",
        "type": "redaction",
        "enonce": "Présente une objection à l'idée que les limites de l'introspection rendent toute connaissance de soi impossible.",
        "indice": "Distingue l'impossibilité d'une connaissance totale et celle de toute connaissance.",
        "correction": "Le fait qu'une méthode soit imparfaite ne la rend pas inutile. La réflexion, les observations répétées, le dialogue et la confrontation à d'autres informations peuvent corriger certaines erreurs. Une connaissance partielle peut rester réelle sans être absolue."
      }
    ],
    "precisionSource": "Chapitre original AvecStudy, rattaché à une ressource de référence du lycée. Énoncés, situations et corrections rédigés pour l'entraînement ; aucune validation officielle revendiquée."
  }
] satisfies readonly NouveauChapitre[]);
