import type { ParcoursBanque } from "./banque-parcours.ts";

/** Matières spécifiques : exemples originaux, données fictives signalées, exercices contextualisés. */
export const CHAPITRES_SPECIALITES: readonly ParcoursBanque[] = [
  {
    ressourceId: "latin-cas", motsCles: ["nominatif accusatif", "declinaisons latines", "latin cas", "puella librum legit", "traduction latin"],
    objectifs: ["Repérer le verbe latin", "Identifier le sujet et l'objet par les cas", "Traduire sans calquer l'ordre des mots"],
    parties: [
      { id: "analyser", titre: "Les terminaisons donnent des indices grammaticaux", paragraphes: [
        "Dans « Puella librum legit », le verbe « legit » est à la troisième personne du singulier de l'indicatif présent du verbe legere (lire). « Puella » est un nom au nominatif singulier et joue ici le rôle de sujet. « Librum » est à l'accusatif singulier : il est complément d'objet direct.",
        "La traduction est « La jeune fille lit un livre ». En latin, la place des mots est plus souple qu'en français, car les désinences renseignent sur la fonction. Il faut néanmoins vérifier l'accord, le vocabulaire et le sens de la phrase entière.",
      ] },
      { id: "comparer", titre: "Passer d'une forme latine à une phrase française", paragraphes: [
        "Pour une phrase simple, suivre quatre étapes : repérer le verbe conjugué ; chercher son sujet au nominatif ; identifier les compléments et leurs cas ; proposer une traduction française naturelle.",
        "Comparer « Puella poetam videt » (« La jeune fille voit le poète ») et « Poeta puellam videt » (« Le poète voit la jeune fille »). Les terminaisons des deux noms changent leur fonction, même si les mêmes personnes sont présentes.",
      ] },
    ],
    vocabulaire: [{ terme: "Nominatif", definition: "Cas latin qui marque notamment le sujet d'une proposition simple." }, { terme: "Accusatif", definition: "Cas latin qui marque souvent le complément d'objet direct." }, { terme: "Désinence", definition: "Terminaison grammaticale qui renseigne sur la forme et la fonction." }],
    exercices: [
      { id: "latin-1", partieId: "analyser", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Dans « Puella librum legit », quel mot est au nominatif et sert de sujet ?", choix: ["Puella", "Librum", "Legit"], bonneReponse: 0, indice: "Cherche le nom qui désigne celle qui lit.", correction: "« Puella » est au nominatif singulier. « Librum » est à l'accusatif et « legit » est le verbe." },
      { id: "latin-2", partieId: "comparer", rubrique: "Traduire", niveau: "Appliquer", type: "redaction", enonce: "Traduis « Poeta puellam videt » en identifiant le sujet.", indice: "Poeta est au nominatif ; puellam à l'accusatif.", correction: "« Le poète voit la jeune fille. » Le sujet est « poeta » et « puellam » est l'objet de l'action." },
      { id: "latin-3", partieId: "comparer", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi « Puella poetam videt » et « Poeta puellam videt » n'ont-ils pas le même sens ?", indice: "Compare les terminaisons en -a, -am, -um.", correction: "Dans la première phrase, puella est sujet et poetam objet ; dans la seconde, poeta est sujet et puellam objet. Ce sont les fonctions indiquées par les cas qui changent l'auteur de l'action." },
    ], precisionSource: "Phrases simples de latin créées pour l'entraînement ; analyse limitée aux constructions montrées.",
  },
  {
    ressourceId: "grec-ancien-alphabet", motsCles: ["alphabet grec ancien", "grec nominatif", "logos", "λόγος", "γράφει", "grammaire grecque"],
    objectifs: ["Lire des caractères grecs fréquents", "Analyser une phrase au nominatif", "Distinguer transcription et traduction"],
    parties: [
      { id: "lettres", titre: "Reconnaître les lettres et les formes", paragraphes: [
        "En grec ancien, les lettres ne correspondent pas toutes directement à leur équivalent français. « λ » se transcrit l, « ο » o, « γ » g et « ς » est la forme finale de sigma. Le mot « λόγος » (lógos) peut désigner la parole, le discours ou la raison selon le contexte.",
        "La transcription aide à lire un mot, mais elle n'est pas une traduction. Pour comprendre un énoncé, il faut aussi observer les terminaisons et les relations entre mots ; une ressemblance avec un mot français ne suffit pas.",
      ] },
      { id: "phrase", titre: "Analyser une proposition courte", paragraphes: [
        "La phrase d'exemple « ὁ μαθητὴς γράφει » signifie « l'élève écrit ». « ὁ » est un article masculin nominatif singulier, « μαθητὴς » est un nom au nominatif et « γράφει » correspond à « il/elle écrit » à la troisième personne du singulier.",
        "On commence par identifier le verbe et le groupe nominal sujet. Une traduction correcte restitue le sens global en français ; elle ne doit pas ajouter un objet (« une lettre », « un livre ») qui n'est pas présent dans la phrase grecque.",
      ] },
    ],
    vocabulaire: [{ terme: "λόγος (lógos)", definition: "Parole, discours ou raison selon le contexte." }, { terme: "Nominatif", definition: "Cas marquant notamment le sujet du verbe." }, { terme: "Transcription", definition: "Représentation d'un mot avec un autre alphabet, différente de sa traduction." }],
    exercices: [
      { id: "grec-1", partieId: "lettres", rubrique: "Lire", niveau: "Découvrir", type: "qcm", enonce: "Quelle lettre se trouve à la fin de « λόγος » ?", choix: ["ς (sigma final)", "π (pi)", "δ (delta)"], bonneReponse: 0, indice: "C'est la forme utilisée en fin de mot.", correction: "La dernière lettre est « ς », sigma final. La forme « σ » s'emploie habituellement ailleurs dans le mot." },
      { id: "grec-2", partieId: "phrase", rubrique: "Identifier", niveau: "Appliquer", type: "redaction", enonce: "Dans « ὁ μαθητὴς γράφει », quel groupe est le sujet et quel mot est le verbe ?", indice: "L'article ὁ accompagne le nom.", correction: "Le groupe « ὁ μαθητὴς » est le sujet (« l'élève ») ; « γράφει » est le verbe (« écrit »)." },
      { id: "grec-3", partieId: "phrase", rubrique: "Traduire", niveau: "Approfondir", type: "redaction", enonce: "Justifie pourquoi traduire « ὁ μαθητὴς γράφει » par « L'élève écrit une lettre » ajoute une information non fondée.", indice: "Un complément d'objet apparaît-il ?", correction: "La phrase contient un sujet et le verbe « écrit », mais aucun objet exprimé. La traduction fidèle est « L'élève écrit », sans préciser ce qu'il écrit." },
    ], precisionSource: "Exemples linguistiques simples originaux ; les signes et formes sont présentés dans un cadre introductif, sans attribuer de citation historique.",
  },
  {
    ressourceId: "arts-composition", motsCles: ["composition artistique", "cadrage image", "point de vue arts plastiques", "premier plan", "hors champ", "contraste"],
    objectifs: ["Décrire l'image avant de l'interpréter", "Analyser cadrage et contraste", "Justifier une intention plastique"],
    parties: [
      { id: "decrire", titre: "Observer avant d'interpréter", paragraphes: [
        "Décrire une composition commence par les éléments observables : position des formes, couleurs, matériaux, directions, espaces vides et zones de contraste. « Un personnage occupe le tiers gauche » est une description ; « il se sent seul » est une interprétation qui demande des indices.",
        "Le cadrage sélectionne ce qui entre dans l'image et ce qui reste hors champ. Un gros plan attire l'attention sur un détail, tandis qu'un plan large laisse davantage de place au contexte. Aucun effet n'est universel : il dépend aussi du sujet et des autres choix plastiques.",
      ] },
      { id: "interpreter", titre: "Défendre une interprétation par des indices", paragraphes: [
        "Une hypothèse d'interprétation peut relier le contraste entre une petite silhouette et un espace vide à une impression d'isolement. Pour la défendre, citer précisément l'échelle, le placement et les couleurs, sans affirmer connaître les pensées de l'artiste.",
        "L'analyse peut se prolonger par la pratique : produire deux cadrages du même objet et noter les différences de lecture. La comparaison entre des essais permet de comprendre concrètement l'effet des choix de composition.",
      ] },
    ],
    vocabulaire: [{ terme: "Hors champ", definition: "Espace ou élément exclu de ce qui est visible dans le cadrage." }, { terme: "Contraste", definition: "Opposition perceptible entre des éléments visuels : valeurs, couleurs, tailles ou formes." }],
    exercices: [
      { id: "arts-1", partieId: "decrire", rubrique: "Distinguer", niveau: "Découvrir", type: "qcm", enonce: "Quelle phrase est une description et non une interprétation ?", choix: ["Le personnage paraît triste", "Le personnage est placé dans le coin inférieur droit", "L'artiste condamne la solitude"], bonneReponse: 1, indice: "Choisis ce qu'on pourrait vérifier visuellement.", correction: "La position dans l'image est observable. La tristesse ou l'intention de l'artiste sont des interprétations à justifier." },
      { id: "arts-2", partieId: "interpreter", rubrique: "Expérimenter", niveau: "Appliquer", type: "redaction", enonce: "Imagine deux cadrages différents d'un vélo et explique ce que chacun permet de voir.", indice: "Gros plan sur une pièce ou plan large du vélo entier.", correction: "Un gros plan sur la chaîne rend visibles ses détails ; un plan large montre le vélo dans son environnement. Les objectifs de lecture diffèrent sans qu'un cadrage soit toujours supérieur." },
      { id: "arts-3", partieId: "interpreter", rubrique: "Argumenter", niveau: "Approfondir", type: "redaction", enonce: "Comment défendre l'hypothèse qu'une composition crée une impression d'isolement ? Donne deux indices visuels possibles.", indice: "Pense taille, distance, espace vide ou contraste.", correction: "On peut citer une petite figure très éloignée des autres éléments et une grande zone vide autour d'elle. L'interprétation doit rester une hypothèse fondée sur ces éléments, non une certitude sur l'intention de l'auteur." },
    ], precisionSource: "Exemples de compositions imaginées pour l'entraînement ; aucune œuvre réelle n'est décrite ou attribuée sans reproduction.",
  },
  {
    ressourceId: "eco-gestion-stmg-marche", motsCles: ["marche offre demande", "prix cout", "economie gestion", "acteurs economiques", "prix equilibre", "elastici"],
    objectifs: ["Définir un marché concret", "Distinguer offre, demande et prix", "Raisonner sur les limites d'un modèle simple"],
    parties: [
      { id: "marche", titre: "Un marché relie des acheteurs et des vendeurs", paragraphes: [
        "Un marché désigne la rencontre entre une offre et une demande de biens ou services, dans un cadre donné. Pour étudier un marché de repas à emporter, on identifie les consommateurs, les entreprises et les règles qui s'appliquent. Un même prix peut répondre à plusieurs facteurs : coûts, qualité, concurrence et habitudes d'achat.",
        "Il faut éviter de confondre « augmentation de la demande » et « augmentation de la quantité demandée » consécutive à une baisse de prix. La première peut déplacer la demande ; la seconde décrit un mouvement le long d'une relation donnée, sous des hypothèses simplifiées.",
      ] },
      { id: "donnees", titre: "Interpréter les chiffres et les contraintes", paragraphes: [
        "Supposons un stand fictif vendant 40 repas à 8 € chacun : son chiffre d'affaires est 320 €. Cela ne correspond pas à son bénéfice, car les achats de matières premières, le personnel et les autres charges n'ont pas été soustraits.",
        "Pour comparer des décisions, préciser les données observées et les hypothèses. Une hausse de prix peut augmenter la recette par unité mais réduire le nombre d'acheteurs ; il est impossible de conclure sans informations sur les réactions de la demande.",
      ] },
    ],
    vocabulaire: [{ terme: "Offre", definition: "Quantité qu'un vendeur est disposé à proposer dans certaines conditions." }, { terme: "Demande", definition: "Quantité recherchée par les acheteurs dans certaines conditions." }, { terme: "Chiffre d'affaires", definition: "Montant total des ventes avant déduction des charges." }],
    exercices: [
      { id: "eco-1", partieId: "marche", rubrique: "Distinguer", niveau: "Découvrir", type: "qcm", enonce: "Dans un marché de sandwichs, qui représente la demande ?", choix: ["Les clients souhaitant acheter", "Les vendeurs qui produisent", "Les seuls livreurs"], bonneReponse: 0, indice: "Cherche les acheteurs potentiels.", correction: "Les clients portent la demande. Les entreprises qui proposent les sandwichs constituent l'offre." },
      { id: "eco-2", partieId: "donnees", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Un stand fictif vend 40 repas à 8 € : quel est son chiffre d'affaires ?", indice: "Multiplie quantité vendue et prix unitaire.", correction: "40 × 8 € = 320 €. Cette somme correspond aux ventes, pas au bénéfice net." },
      { id: "eco-3", partieId: "donnees", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi une augmentation du prix de 8 à 10 € ne garantit pas une augmentation du chiffre d'affaires.", indice: "Les quantités vendues peuvent changer.", correction: "Le chiffre d'affaires est prix × quantité. Si le prix augmente mais que les ventes baissent fortement, le chiffre d'affaires peut diminuer. Il faut des données sur la réaction des clients." },
    ], precisionSource: "Stand et quantités entièrement fictifs, destinés à illustrer des notions de gestion et d'économie au lycée.",
  },
  {
    ressourceId: "ac-sti2d-projet", motsCles: ["architecture et construction", "structure porteuse", "charges", "poutre appui", "materiaux construction", "cahier des charges"],
    objectifs: ["Identifier des contraintes de construction", "Lire un schéma simple de charge", "Justifier un choix de matériau"],
    parties: [
      { id: "besoin", titre: "Concevoir à partir des usages et des contraintes", paragraphes: [
        "Le projet d'une passerelle piétonne commence par les usages attendus : permettre le passage de personnes, assurer l'accessibilité et résister aux sollicitations. La largeur, la portée, les appuis et les conditions du site orientent les solutions, mais aucun de ces paramètres n'impose à lui seul un matériau.",
        "Les exigences de sécurité résultent de normes et d'études spécialisées ; un calcul scolaire simplifié ne remplace jamais le dimensionnement d'un ouvrage réel. On peut néanmoins apprendre à repérer les efforts, les appuis et les échanges entre fonction et solution.",
      ] },
      { id: "materiaux", titre: "Comparer les choix et contrôler les hypothèses", paragraphes: [
        "Dans un modèle scolaire, une force verticale de 1 000 N appliquée au centre d'une poutre symétrique reposant sur deux appuis idéaux produit deux réactions de 500 N, si aucun autre effort n'intervient. C'est l'équilibre des forces verticales, pas un dimensionnement de résistance.",
        "Le choix entre acier, bois ou autre matériau exige de comparer durabilité, masse, assemblages, environnement, entretien et disponibilité. La pertinence dépend du projet ; « le plus léger » n'est pas toujours « le plus adapté ».",
      ] },
    ],
    vocabulaire: [{ terme: "Appui", definition: "Zone ou dispositif transmettant des efforts entre une structure et son support." }, { terme: "Charge", definition: "Action mécanique exercée sur la structure." }],
    exercices: [
      { id: "ac-1", partieId: "besoin", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Quelle donnée décrit d'abord un besoin d'une passerelle piétonne ?", choix: ["Permettre une traversée accessible", "Peindre obligatoirement en vert", "Installer des poutres métalliques sans étude"], bonneReponse: 0, indice: "Distingue usage recherché et solution imposée.", correction: "La traversée accessible est un besoin. Le matériau et la couleur éventuels sont des choix ou contraintes à justifier." },
      { id: "ac-2", partieId: "materiaux", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Dans le modèle idéal décrit, une force verticale de 1 000 N est répartie symétriquement sur deux appuis. Quelle est la réaction de chaque appui ?", indice: "Somme des réactions = 1 000 N et elles sont égales.", correction: "Chaque réaction vaut 1 000 / 2 = 500 N. Ce modèle suppose symétrie et conditions idéales ; il ne valide pas une construction réelle." },
      { id: "ac-3", partieId: "materiaux", rubrique: "Comparer", niveau: "Approfondir", type: "redaction", enonce: "Cite trois critères pertinents pour comparer bois et acier dans une construction, sans décider sans données.", indice: "Mécanique, entretien, cycle de vie.", correction: "On peut comparer résistance selon les sections, durabilité et conditions d'entretien, masse, disponibilité et impacts environnementaux sur le cycle de vie. Il faut des données de projet pour conclure." },
    ], precisionSource: "Passerelle fictive et équilibre statique très simplifié, non destinés à concevoir un ouvrage porteur réel.",
  },
  {
    ressourceId: "itec-sti2d-materiaux", motsCles: ["eco conception", "analyse cycle de vie", "choix materiaux", "reparabilite", "durabilite", "impact environnemental"],
    objectifs: ["Décrire les étapes d'un cycle de vie", "Comparer deux solutions à service égal", "Éviter l'étiquette écologique sans preuve"],
    parties: [
      { id: "cycle", titre: "Comparer le cycle de vie complet", paragraphes: [
        "L'éco-conception cherche à réduire les impacts d'un produit depuis les matières premières jusqu'à sa fin de vie : extraction, fabrication, transport, usage, maintenance et traitement final. Mesurer seulement le taux de recyclage ignore l'énergie de fabrication ou la durée réelle d'utilisation.",
        "Une comparaison doit définir une unité fonctionnelle : par exemple, « éclairer un bureau pendant 10 000 heures ». Deux lampes de puissances différentes ne sont pas comparables seulement par le prix d'achat si elles ne rendent pas le même service.",
      ] },
      { id: "decision", titre: "Calculer puis argumenter un compromis", paragraphes: [
        "Pour deux appareils fictifs de même service, l'un consomme 10 W et l'autre 7 W. Sur 1 000 heures, leur consommation est respectivement 10 kWh et 7 kWh : la différence est de 3 kWh. Cette donnée renseigne la phase d'usage, pas tout le cycle de vie.",
        "La décision finale dépend aussi des matériaux, de la réparabilité, du transport et de la fin de vie. Des données absentes doivent rester des incertitudes plutôt que devenir des avantages supposés.",
      ] },
    ],
    vocabulaire: [{ terme: "Unité fonctionnelle", definition: "Service de référence servant à comparer des produits sur une base équivalente." }, { terme: "Cycle de vie", definition: "Ensemble des étapes de production, d'utilisation et de fin de vie d'un système." }],
    exercices: [
      { id: "itec-1", partieId: "cycle", rubrique: "Distinguer", niveau: "Découvrir", type: "qcm", enonce: "Quelle comparaison est la plus pertinente en éco-conception ?", choix: ["Même fonction rendue sur une durée comparable", "Même couleur d'emballage", "Même prix sans tenir compte de l'usage"], bonneReponse: 0, indice: "Les services rendus doivent être comparables.", correction: "Une unité fonctionnelle commune permet de comparer les impacts de solutions ayant le même usage de référence." },
      { id: "itec-2", partieId: "decision", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Deux appareils de 10 W et 7 W fonctionnent chacun 1 000 h. Quelle est la différence d'énergie électrique consommée en kWh ?", indice: "E (kWh) = puissance (kW) × durée (h).", correction: "(0,010 − 0,007) × 1 000 = 3 kWh économisés en phase d'utilisation pour l'appareil de 7 W, toutes choses égales par ailleurs." },
      { id: "itec-3", partieId: "decision", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi un produit qui consomme moins d'électricité ne peut-il pas être déclaré automatiquement meilleur pour l'environnement ?", indice: "Considère d'autres étapes que l'usage.", correction: "Il faut aussi évaluer fabrication, matières, durée de vie, réparabilité, transport et fin de vie. Un moindre impact pendant l'utilisation ne prouve pas à lui seul un meilleur bilan total." },
    ], precisionSource: "Exemples chiffrés fictifs et simplifiés ; ce n'est pas une analyse de cycle de vie certifiée.",
  },
  {
    ressourceId: "sin-sti2d-information", motsCles: ["chaine information", "capteur traitement transmission", "CAN", "echantillonnage", "acquisition signal", "numerique"],
    objectifs: ["Distinguer mesurer et interpréter", "Suivre une chaîne d'information", "Comprendre la précision d'une quantification"],
    parties: [
      { id: "chaine", titre: "Acquérir, traiter puis communiquer", paragraphes: [
        "Un capteur convertit une grandeur physique en un signal exploitable. L'électronique d'acquisition peut adapter et numériser ce signal ; un traitement calcule ensuite une valeur ou déclenche une décision, puis un réseau ou un affichage transmet l'information.",
        "Pour un système de mesure de température, il faut distinguer la température réelle, le signal du capteur et le nombre affiché. Une mesure peut être perturbée par le bruit, l'étalonnage ou un emplacement inadéquat ; une valeur numérique ne garantit pas une mesure exacte.",
      ] },
      { id: "quantification", titre: "La numérisation introduit des limites", paragraphes: [
        "Un convertisseur analogique-numérique codant sur 8 bits peut produire 2⁸ = 256 codes distincts. Pour une plage de 0 à 5 V divisée uniformément en 256 intervalles, le pas idéal est 5/256 ≈ 0,0195 V par intervalle. Cela ne représente pas à lui seul la précision globale du capteur.",
        "L'échantillonnage mesure le signal à des instants discrets. Pour observer une variation rapide, il faut une fréquence d'échantillonnage adaptée au phénomène et au système, ainsi qu'un traitement correct des parasites et des erreurs.",
      ] },
    ],
    vocabulaire: [{ terme: "CAN", definition: "Convertisseur analogique-numérique, transforme une grandeur analogique en code numérique." }, { terme: "Échantillonnage", definition: "Prélèvement de valeurs d'un signal à des instants successifs." }, { terme: "Quantification", definition: "Association d'une amplitude à un niveau numérique parmi un nombre fini de codes." }],
    exercices: [
      { id: "sin-1", partieId: "chaine", rubrique: "Ordonner", niveau: "Découvrir", type: "qcm", enonce: "Quel ordre décrit une chaîne d'information typique ?", choix: ["Acquisition, traitement, communication", "Communication, broyage, refroidissement", "Stockage, chauffage, propulsion"], bonneReponse: 0, indice: "Le capteur intervient d'abord.", correction: "Le signal est d'abord acquis, puis traité pour devenir exploitable, enfin communiqué à l'utilisateur ou à un autre système." },
      { id: "sin-2", partieId: "quantification", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Un CAN 8 bits possède combien de codes différents ?", indice: "Le nombre de codes vaut 2^n.", correction: "2⁸ = 256 codes possibles, généralement numérotés de 0 à 255." },
      { id: "sin-3", partieId: "quantification", rubrique: "Interpréter", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi un CAN 8 bits affichant une tension ne garantit-il pas 0,02 V de précision sur un vrai capteur ?", indice: "Distingue résolution du code et erreurs de mesure.", correction: "Le pas idéal proche de 0,0195 V décrit la quantification sur 0 à 5 V. L'erreur du capteur, le bruit, l'étalonnage et les limites électroniques peuvent dégrader la précision réelle." },
    ], precisionSource: "Modèle scolaire de CAN idéal sur une plage nominale donnée ; pas une spécification de carte électronique réelle.",
  },
  {
    ressourceId: "technologie-systemes", motsCles: ["analyse systeme technique", "technologie systemes", "entree sortie", "chaine energie", "chaine information", "fonction usage"],
    objectifs: ["Distinguer fonction d'usage et composants", "Identifier entrées et sorties", "Analyser le fonctionnement et ses limites"],
    parties: [
      { id: "fonctions", titre: "Un objet technique répond à un besoin", paragraphes: [
        "Un système technique se décrit par sa fonction d'usage, les services attendus et les contraintes. Pour une lampe de bureau, « éclairer la zone de travail » est une fonction ; une LED est un composant parmi d'autres solutions possibles.",
        "On peut décrire les entrées : énergie électrique et commande de l'utilisateur ; puis les sorties : lumière et transferts thermiques. Ce modèle fonctionnel aide à discuter des performances sans réduire le système à son apparence.",
      ] },
      { id: "tester", titre: "Mesurer et améliorer une solution", paragraphes: [
        "Une exigence comme « fonctionner pendant deux heures » se vérifie dans des conditions précisées. Une observation, par exemple une baisse d'éclairement, conduit à une hypothèse, puis à un nouveau test. Il faut distinguer le résultat mesuré d'une interprétation.",
        "Ce chapitre est transversal aux projets techniques du lycée. Il ne prétend pas constituer un programme autonome de « Technologie » au lycée, qui dépend du contexte d'enseignement et du niveau réellement proposé.",
      ] },
    ],
    vocabulaire: [{ terme: "Fonction d'usage", definition: "Service rendu à l'utilisateur par le système technique." }, { terme: "Entrée / sortie", definition: "Grandeur, énergie ou information reçue / fournie par le système." }],
    exercices: [
      { id: "tech-1", partieId: "fonctions", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Quelle est une fonction d'usage d'une lampe de bureau ?", choix: ["Éclairer un plan de travail", "Posséder une LED verte", "Avoir une coque ronde"], bonneReponse: 0, indice: "Quel service l'utilisateur attend-il ?", correction: "La fonction est d'éclairer un plan de travail. La LED et la coque sont des choix de conception, pas le besoin lui-même." },
      { id: "tech-2", partieId: "fonctions", rubrique: "Classer", niveau: "Appliquer", type: "redaction", enonce: "Nomme une entrée d'énergie, une entrée d'information et une sortie utile d'une lampe commandée par un interrupteur.", indice: "Alimentation, commande, lumière.", correction: "L'énergie électrique alimente la lampe, l'action sur l'interrupteur apporte la commande et la lumière est la sortie utile. De la chaleur est également dissipée." },
      { id: "tech-3", partieId: "tester", rubrique: "Proposer un test", niveau: "Approfondir", type: "redaction", enonce: "Comment vérifier qu'une lampe éclaire pendant deux heures sans interruption ? Décris un essai et sa limite.", indice: "Définis l'état initial, la durée et les observations.", correction: "Faire fonctionner la lampe pendant deux heures dans des conditions d'alimentation spécifiées, relever tout arrêt ou baisse de luminosité et répéter si nécessaire. Un seul essai réussi ne garantit pas la fiabilité en toutes circonstances." },
    ], precisionSource: "Chapitre transversal de méthode technologique. Il n'est pas attribué à un programme de lycée « Technologie » autonome non vérifié.",
  },
];
