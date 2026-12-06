/** Chapitres originaux, corrigés explicitement et relus par famille de notion. */
import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

const MATHS = "https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt";
const PHYSIQUE = "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d";
const NSI = "https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g";
const SVT = "https://eduscol.education.gouv.fr/5835/programmes-et-ressources-en-sciences-de-la-vie-et-de-la-terre-voie-gt";
const SCIENCES = "https://eduscol.education.gouv.fr/5790/programmes-et-ressources-en-enseignement-scientifique-voie-g";

export const ENRICHISSEMENT_SCIENCES = chapitresEditoriaux([
  {
    fiche: { id: "pc-tech-1-loi-noeuds", matiere: "Physique-chimie", niveau: "premiere", voie: "technologique", type: "physique", titre: "Loi des nœuds : raisonner sur les courants électriques", resume: "À une dérivation, les intensités entrantes et sortantes se compensent ; apprendre à poser le bilan évite les additions incohérentes.", source: PHYSIQUE, sourceTitre: "Éduscol · Physique-chimie et mathématiques STI2D" },
    motsCles: ["loi des nœuds", "Kirchhoff", "intensité", "dérivation", "courant", "ampère"],
    objectifs: ["Identifier un nœud et les sens des courants", "Écrire l'égalité des intensités entrantes et sortantes", "Résoudre une intensité inconnue et contrôler le résultat"],
    parties: [
      { id: "bilan", titre: "Observer les branches et établir le bilan", paragraphes: [
        "Un nœud est un point de connexion où plusieurs branches d'un circuit se rencontrent. En régime où les charges ne s'accumulent pas au nœud, la somme des intensités des courants entrants est égale à celle des courants sortants.",
        "Sur un schéma, trace des flèches de référence avant d'écrire une égalité. Si I arrive et que I1 et I2 repartent, la loi s'écrit I = I1 + I2. Une intensité se mesure en ampères, symbole A.",
      ] },
      { id: "resoudre", titre: "Isoler l'inconnue et vérifier les unités", paragraphes: [
        "Si un courant de 0,80 A arrive et qu'une branche emporte 0,35 A, l'autre branche emporte 0,80 − 0,35 = 0,45 A. La somme 0,35 + 0,45 doit redonner 0,80 A : c'est le contrôle le plus simple.",
        "Le signe d'une intensité dépend du sens de référence choisi sur le schéma. Un résultat négatif ne signifie pas que le calcul est forcément faux : il indique que le courant réel circule en sens opposé à la flèche choisie.",
      ] },
    ],
    vocabulaire: [{ terme: "Nœud électrique", definition: "Connexion de plusieurs branches où s'applique la conservation du courant." }, { terme: "Intensité", definition: "Débit de charge électrique, exprimé en ampères." }, { terme: "Sens de référence", definition: "Flèche choisie pour définir positivement une intensité dans un schéma." }],
    exercices: [
      { id: "noeuds-pc-1", partieId: "bilan", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Au nœud d'un circuit, 0,7 A arrivent et deux courants en repartent. Quelle égalité convient ?", choix: ["0,7 = I1 + I2", "I1 = 0,7 + I2", "0,7 = I1 × I2"], bonneReponse: 0, indice: "Compare la somme des intensités entrantes à celle des sortantes.", correction: "La conservation du courant impose 0,7 A = I1 + I2. On additionne les intensités sortantes, on ne les multiplie pas." },
      { id: "noeuds-pc-2", partieId: "resoudre", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Un courant de 1,20 A se partage en deux branches. La première reçoit 0,45 A. Calcule l'intensité de la seconde branche.", indice: "I2 = I − I1, en conservant la même unité.", correction: "Au nœud, I = I1 + I2. Donc I2 = 1,20 − 0,45 = 0,75 A. Vérification : 0,45 + 0,75 = 1,20 A." },
      { id: "noeuds-pc-3", partieId: "resoudre", rubrique: "Diagnostiquer", niveau: "Approfondir", type: "redaction", enonce: "Un élève trouve −0,20 A pour une branche dont il a choisi la flèche. Explique ce que signifie ce signe et comment vérifier le bilan.", indice: "Un signe négatif compare le sens réel au sens de référence, pas la présence de courant.", correction: "Le courant circule avec une intensité de 0,20 A dans le sens opposé à la flèche choisie. Il faut conserver les signes dans le bilan algébrique des courants et vérifier que la somme algébrique au nœud est nulle." },
    ],
    precisionSource: "Leçon originale sur la conservation du courant, en lien avec les circuits étudiés en physique-chimie STI2D ; les situations et corrections sont construites pour AvecStudy.",
  },
  {
    fiche: { id: "pc-tech-1-tension-sinusoidale", matiere: "Physique-chimie", niveau: "premiere", voie: "technologique", type: "physique", titre: "Tension sinusoïdale : période, fréquence et valeur efficace", resume: "Lire une tension alternative exige de distinguer la durée d'un cycle, le nombre de cycles par seconde et les amplitudes mesurées.", source: PHYSIQUE, sourceTitre: "Éduscol · Physique-chimie et mathématiques STI2D" },
    motsCles: ["tension alternative", "sinusoïdale", "Ueff", "Umax", "valeur efficace", "fréquence", "période"],
    objectifs: ["Lire une période sur un signal et obtenir sa fréquence", "Distinguer valeur maximale et valeur efficace", "Appliquer Ueff = Umax / √2 uniquement à une sinusoïde"],
    parties: [
      { id: "temps", titre: "Relier une oscillation à sa fréquence", paragraphes: [
        "Un signal périodique reproduit le même motif à intervalles réguliers. Sa période T est la durée d'un cycle, en secondes. Sa fréquence f est le nombre de cycles par seconde, en hertz : f = 1/T lorsque T est en secondes.",
        "Pour une fréquence de 50 Hz, la période vaut 1/50 = 0,020 s, soit 20 ms. À l'oscilloscope, il faut lire la distance horizontale entre deux maxima successifs et tenir compte de l'échelle de temps.",
      ] },
      { id: "amplitude", titre: "Ne pas confondre maximum et valeur efficace", paragraphes: [
        "Une tension sinusoïdale centrée sur zéro atteint une valeur maximale positive Umax et une valeur minimale opposée. Sa valeur efficace Ueff est une grandeur positive liée à l'effet énergétique de la tension sur une résistance.",
        "Pour une sinusoïde pure, Ueff = Umax / √2 et Umax = Ueff × √2. Une sinusoïde de 12 V efficaces a une amplitude d'environ 16,97 V. Cette relation ne s'applique pas telle quelle à un signal carré ou triangulaire.",
      ] },
    ],
    vocabulaire: [{ terme: "Période", definition: "Durée d'un motif qui se répète dans un signal périodique." }, { terme: "Fréquence", definition: "Nombre de périodes par seconde, mesuré en hertz." }, { terme: "Valeur efficace", definition: "Valeur associée à l'effet énergétique d'une tension alternative ; pour une sinusoïde, Umax/√2." }],
    exercices: [
      { id: "sinus-pc-1", partieId: "temps", rubrique: "Convertir", niveau: "Découvrir", type: "qcm", enonce: "Une tension sinusoïdale a une fréquence de 50 Hz. Quelle est sa période ?", choix: ["20 ms", "50 ms", "500 ms"], bonneReponse: 0, indice: "Calcule T = 1/50 seconde puis convertis en millisecondes.", correction: "T = 1/f = 1/50 s = 0,02 s = 20 ms. Une fréquence s'exprime en hertz, une période en secondes." },
      { id: "sinus-pc-2", partieId: "amplitude", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Pour une tension sinusoïdale de valeur maximale Umax = 14,14 V, détermine Ueff au centième de volt.", indice: "Divise Umax par √2 ≈ 1,414, pas par 2.", correction: "Pour une sinusoïde, Ueff = 14,14/√2 ≈ 10,00 V. La division par 2 donnerait une valeur incorrecte." },
      { id: "sinus-pc-3", partieId: "amplitude", rubrique: "Justifier", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi est-il incorrect de calculer la valeur efficace d'un signal carré avec Umax/√2 sans autre justification ?", indice: "La formule fournie est démontrée pour une forme d'onde particulière.", correction: "Le facteur 1/√2 concerne une sinusoïde pure. La valeur efficace dépend de la forme temporelle du signal ; pour un carré symétrique entre ±Umax, elle vaut Umax et non Umax/√2." },
    ],
    precisionSource: "Exercices originaux de lecture et calcul de signaux, liés aux notions électriques de la série STI2D ; la condition sinusoïdale est explicitée pour éviter une fausse généralisation.",
  },
  {
    fiche: { id: "nsi-t-sql-relations", matiere: "NSI", niveau: "terminale", voie: "generale", type: "technologie", titre: "Bases de données relationnelles : clés et requêtes SQL", resume: "Une base relationnelle structure l'information en tables liées ; le langage SQL permet de filtrer, projeter et rapprocher les données.", source: NSI, sourceTitre: "Éduscol · Numérique et sciences informatiques" },
    motsCles: ["SQL", "SELECT", "FROM", "WHERE", "jointure", "clé primaire", "clé étrangère", "base relationnelle"],
    objectifs: ["Identifier les champs et les clés d'une relation", "Écrire une requête SELECT avec WHERE", "Comprendre l'intérêt d'une jointure et éviter les associations sans condition"],
    parties: [
      { id: "structure", titre: "Des tables cohérentes grâce aux identifiants", paragraphes: [
        "Une table relationnelle regroupe des lignes décrivant des objets de même nature et des colonnes dont le sens est défini. Une clé primaire identifie chaque ligne de façon unique, même si plusieurs personnes ont le même nom.",
        "Une clé étrangère stocke une référence vers une ligne d'une autre table. Par exemple, la colonne classe_id de la table Eleves peut désigner la clé id de Classes : cette structure évite de recopier le nom complet de la classe partout.",
      ] },
      { id: "requete", titre: "Sélectionner, filtrer et relier sans se tromper", paragraphes: [
        "La requête SELECT nom FROM Eleves WHERE classe_id = 2; extrait les noms des élèves dont la colonne classe_id vaut 2. SELECT choisit les colonnes, FROM indique la table et WHERE filtre les lignes selon une condition.",
        "Pour récupérer aussi le libellé de classe, une jointure explicite relie Eleves.classe_id à Classes.id. Sans condition de jointure, un produit cartésien combine les lignes de toutes les tables et peut créer des résultats trompeurs.",
      ] },
    ],
    vocabulaire: [{ terme: "Clé primaire", definition: "Colonne ou ensemble de colonnes identifiant une ligne de manière unique." }, { terme: "Clé étrangère", definition: "Colonne faisant référence à la clé d'une autre relation." }, { terme: "Jointure", definition: "Opération associant des lignes de plusieurs tables selon une condition de correspondance." }],
    exercices: [
      { id: "sql-nsi-1", partieId: "structure", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Deux élèves ont le même prénom. Quel champ est le meilleur choix pour les distinguer dans une table Eleves ?", choix: ["Un identifiant unique id", "Le prénom seul", "Le nom de la matière"], bonneReponse: 0, indice: "La clé doit rester unique même en présence d'homonymes.", correction: "Un identifiant unique id convient comme clé primaire. Le prénom n'est pas unique et ne peut pas identifier chaque élève de manière fiable." },
      { id: "sql-nsi-2", partieId: "requete", rubrique: "Écrire", niveau: "Appliquer", type: "redaction", enonce: "Écris une requête SQL qui extrait la colonne nom de la table Eleves pour les lignes où classe_id vaut 3.", indice: "Utilise SELECT pour la colonne et WHERE pour la valeur 3.", correction: "SELECT nom FROM Eleves WHERE classe_id = 3; sélectionne la colonne nom et ne conserve que les lignes de classe_id égal à 3." },
      { id: "sql-nsi-3", partieId: "requete", rubrique: "Comprendre", niveau: "Approfondir", type: "redaction", enonce: "Explique pourquoi SELECT * FROM Eleves, Classes; ne donne pas automatiquement la classe correcte de chaque élève.", indice: "Le fait de nommer deux tables n'indique pas quelles lignes correspondent.", correction: "Sans condition, cette requête forme le produit cartésien : chaque élève est associé à toutes les classes. Il faut relier Eleves.classe_id = Classes.id dans une jointure pour obtenir les correspondances réelles." },
    ],
    precisionSource: "Leçon originale de terminale NSI sur les modèles relationnels et les requêtes SQL, conforme aux thèmes du programme Éduscol ; schéma fictif sans données personnelles.",
  },
  {
    fiche: { id: "svt-1-mitose-replication", matiere: "SVT", niveau: "premiere", voie: "generale", type: "methode", titre: "Réplication de l'ADN et mitose : transmettre l'information", resume: "Avant la mitose, l'ADN est répliqué ; les chromosomes sont ensuite répartis entre deux cellules filles, ce qui conserve en général l'information génétique.", source: SVT, sourceTitre: "Éduscol · SVT, spécialité première générale" },
    motsCles: ["mitose", "réplication", "chromosome", "chromatides", "cycle cellulaire", "ADN"],
    objectifs: ["Situer la réplication avant la division cellulaire", "Distinguer chromosome dupliqué et chromosome non dupliqué", "Expliquer comment les cellules filles reçoivent une information génétique comparable"],
    parties: [
      { id: "dupliquer", titre: "Préparer la division en copiant l'ADN", paragraphes: [
        "Dans le cycle cellulaire, la réplication de l'ADN précède normalement la mitose. Elle produit deux copies de chaque molécule d'ADN d'un chromosome ; un chromosome dupliqué possède alors deux chromatides sœurs reliées au centromère.",
        "La duplication de la quantité d'ADN ne double pas le nombre de chromosomes comptés par leurs centromères. Cette distinction évite d'affirmer à tort que la cellule a changé de patrimoine génétique simplement parce que son ADN a été copié.",
      ] },
      { id: "repartir", titre: "Séparer les chromatides et former deux cellules", paragraphes: [
        "Pendant la mitose, les chromatides sœurs se séparent et migrent vers des pôles opposés. Leur répartition permet en général aux deux noyaux formés de recevoir des ensembles comparables de chromosomes et d'informations génétiques.",
        "La cytodiérèse sépare ensuite le cytoplasme pour former deux cellules filles. Ce mécanisme participe à la croissance et au renouvellement des tissus ; des erreurs de réplication ou de répartition restent possibles et peuvent modifier le résultat.",
      ] },
    ],
    vocabulaire: [{ terme: "Réplication", definition: "Copie de l'ADN précédant généralement une division cellulaire." }, { terme: "Chromatide sœur", definition: "L'une des deux copies d'un chromosome après réplication de son ADN." }, { terme: "Cytodiérèse", definition: "Séparation du cytoplasme donnant deux cellules après division nucléaire." }],
    exercices: [
      { id: "mitose-svt-1", partieId: "dupliquer", rubrique: "Ordonner", niveau: "Découvrir", type: "qcm", enonce: "Dans le cycle cellulaire habituel, quelle étape précède la séparation des chromatides lors de la mitose ?", choix: ["La réplication de l'ADN", "La formation de nouveaux tissus", "La fécondation"], bonneReponse: 0, indice: "La cellule doit disposer de copies de l'information avant de les répartir.", correction: "La réplication de l'ADN a lieu avant la mitose. Les chromatides sœurs sont ainsi disponibles pour être réparties entre les deux cellules filles." },
      { id: "mitose-svt-2", partieId: "dupliquer", rubrique: "Distinguer", niveau: "Appliquer", type: "redaction", enonce: "Un chromosome possède deux chromatides avant la mitose. Explique pourquoi on ne compte pas deux chromosomes à cet instant.", indice: "Le dénombrement repose sur le nombre de centromères, pas sur les copies d'ADN.", correction: "Un chromosome dupliqué contient deux chromatides sœurs liées au niveau d'un même centromère. Avant leur séparation, il reste compté comme un chromosome malgré le doublement de la quantité d'ADN." },
      { id: "mitose-svt-3", partieId: "repartir", rubrique: "Raisonner", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi dit-on que la mitose conserve en général l'information génétique, et quelle limite faut-il ajouter à cette affirmation ?", indice: "Compare la copie préalable, la répartition des chromatides et l'éventualité d'erreurs.", correction: "L'ADN est copié puis les chromatides sœurs sont réparties entre les cellules filles, ce qui transmet en principe une information comparable. Des mutations ou erreurs de répartition peuvent toutefois se produire ; la conservation n'est donc pas absolue." },
    ],
    precisionSource: "Synthèse originale des mécanismes de réplication et division cellulaire du programme de spécialité SVT ; les limites de fidélité génétique sont explicitées.",
  },
  {
    fiche: { id: "maths-1-probas-conditionnelles", matiere: "Mathématiques", niveau: "premiere", voie: "toutes", type: "mathematiques", titre: "Probabilités conditionnelles : lire un arbre et raisonner", resume: "Une probabilité conditionnelle mesure la chance d'un événement à l'intérieur d'un groupe connu ; la confusion avec la probabilité globale est fréquente.", source: MATHS, sourceTitre: "Éduscol · Mathématiques au lycée" },
    motsCles: ["probabilité conditionnelle", "arbre pondéré", "intersection", "P(A sachant B)", "événement"],
    objectifs: ["Choisir correctement l'ensemble de référence", "Calculer P(A∩B) en multipliant les probabilités d'une branche", "Éviter de confondre conditionnelle et proportion totale"],
    parties: [
      { id: "condition", titre: "Changer le groupe de référence", paragraphes: [
        "Lorsque l'on sait que l'événement A est réalisé, la probabilité de B sachant A, notée P_A(B), se calcule par P(A∩B)/P(A), à condition que P(A) ne soit pas nulle. On raisonne uniquement parmi les cas de A.",
        "Dans une classe de 30 élèves, 18 suivent une option et 12 de ces 18 élèves sont des filles. La proportion de filles parmi les inscrits à l'option est 12/18 = 2/3, alors que leur proportion dans toute la classe est 12/30.",
      ] },
      { id: "arbre", titre: "Construire un arbre et vérifier le total", paragraphes: [
        "Sur un arbre pondéré, la probabilité d'un chemin est le produit des probabilités figurant sur ses branches. Ainsi P(A∩B) = P(A) × P_A(B). Les branches issues d'un même nœud doivent avoir une somme égale à 1.",
        "Si P(A) = 0,6 et P_A(B) = 2/3, alors P(A∩B) = 0,6 × 2/3 = 0,4. Il faut distinguer ce résultat global de P_A(B), qui est une probabilité conditionnée à la réalisation de A.",
      ] },
    ],
    vocabulaire: [{ terme: "Probabilité conditionnelle", definition: "Probabilité d'un événement en sachant qu'un autre est réalisé." }, { terme: "Intersection", definition: "Événement dans lequel deux événements se produisent ensemble." }, { terme: "Arbre pondéré", definition: "Représentation où les branches portent les probabilités de choix successifs." }],
    exercices: [
      { id: "proba-cond-1", partieId: "condition", rubrique: "Interpréter", niveau: "Découvrir", type: "qcm", enonce: "Sur 20 élèves pratiquant un sport, 5 jouent aussi d'un instrument. Quelle est la proportion d'instrumentistes parmi les sportifs ?", choix: ["25 %", "5 %", "75 %"], bonneReponse: 0, indice: "Le groupe de référence contient 20 sportifs, pas toute la population du lycée.", correction: "On calcule 5/20 = 0,25, soit 25 %. La proportion concerne uniquement les élèves qui pratiquent un sport." },
      { id: "proba-cond-2", partieId: "arbre", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "On sait que P(A) = 0,4 et P_A(B) = 0,3. Calcule P(A∩B).", indice: "Sur une même branche, multiplie P(A) par P_A(B).", correction: "P(A∩B) = P(A) × P_A(B) = 0,4 × 0,3 = 0,12. La probabilité cherchée vaut 12 %." },
      { id: "proba-cond-3", partieId: "condition", rubrique: "Corriger", niveau: "Approfondir", type: "redaction", enonce: "Dans une classe de 30 élèves, 18 suivent une option et 12 d'entre eux sont des filles. Un élève répond 12/30 à « fille sachant option ». Corrige son raisonnement.", indice: "Quel est l'effectif du groupe dans lequel on sait que l'élève se trouve ?", correction: "La condition « sachant option » réduit le groupe de référence aux 18 élèves de l'option. La probabilité demandée vaut donc 12/18 = 2/3, et non 12/30, qui concerne la classe entière." },
    ],
    precisionSource: "Parcours original d'introduction aux probabilités conditionnelles et aux arbres, construit avec des effectifs contrôlables et les programmes de mathématiques du lycée.",
  },
  {
    fiche: { id: "ens-scient-1-cristaux", matiere: "Enseignement scientifique", niveau: "premiere", voie: "generale", type: "methode", titre: "Cristaux : relier structure microscopique et propriétés", resume: "Les cristaux présentent une organisation régulière à l'échelle microscopique ; leur aspect visible ne suffit pas à déduire tous les détails de leur structure.", source: SCIENCES, sourceTitre: "Éduscol · Enseignement scientifique, première" },
    motsCles: ["cristal", "maille", "réseau", "structure cristalline", "amorphe", "solide"],
    objectifs: ["Distinguer ordre cristallin et organisation amorphe", "Relier répétition d'une maille à l'organisation d'un cristal", "Justifier une affirmation avec une observation et ses limites"],
    parties: [
      { id: "structure", titre: "Une organisation régulière répétée dans l'espace", paragraphes: [
        "Dans un cristal, les entités constituantes se rangent selon une organisation ordonnée qui se répète dans les trois dimensions. La maille décrit un motif élémentaire de cette organisation ; sa répétition permet de modéliser la structure du solide.",
        "Le sel de cuisine, constitué de chlorure de sodium, fournit un exemple classique de solide cristallin. Les ions y sont ordonnés à une échelle invisible à l'œil nu, même si la forme d'un grain peut donner des indices macroscopiques.",
      ] },
      { id: "comparaison", titre: "Distinguer un cristal d'un solide amorphe", paragraphes: [
        "Dans un solide amorphe comme de nombreux verres, l'organisation des constituants ne présente pas le même ordre périodique à grande distance que dans un cristal. Il ne faut pas en déduire que le verre ne possède aucune structure locale.",
        "La forme externe d'un morceau de matière ne prouve pas à elle seule sa structure microscopique. Pour la caractériser, on s'appuie sur des méthodes et des observations adaptées ; l'explication doit séparer ce qui est vu de ce qui est déduit.",
      ] },
    ],
    vocabulaire: [{ terme: "Maille", definition: "Motif élémentaire dont la répétition décrit la structure d'un cristal." }, { terme: "Cristallin", definition: "Qui possède une organisation régulière et périodique des constituants." }, { terme: "Amorphe", definition: "Solide dépourvu d'ordre périodique à grande distance comparable à celui d'un cristal." }],
    exercices: [
      { id: "cristaux-scient-1", partieId: "structure", rubrique: "Définir", niveau: "Découvrir", type: "qcm", enonce: "Quel mot désigne le motif élémentaire répété pour décrire une structure cristalline ?", choix: ["La maille", "La période temporelle", "La molécule d'eau uniquement"], bonneReponse: 0, indice: "Cherche le nom de l'unité géométrique répétée dans l'espace.", correction: "La maille est le motif élémentaire dont la répétition dans les trois dimensions permet de décrire un réseau cristallin." },
      { id: "cristaux-scient-2", partieId: "comparaison", rubrique: "Comparer", niveau: "Appliquer", type: "redaction", enonce: "Compare l'organisation d'un cristal et d'un verre amorphe sans dire que le verre est totalement désordonné à toute échelle.", indice: "La différence porte sur la répétition régulière à grande distance.", correction: "Un cristal présente un ordre périodique à grande distance. Un verre amorphe ne possède pas cet ordre périodique, mais il peut conserver des organisations locales ; l'opposition n'est donc pas « structure contre absence totale de structure »." },
      { id: "cristaux-scient-3", partieId: "comparaison", rubrique: "Évaluer une preuve", niveau: "Approfondir", type: "redaction", enonce: "Un échantillon possède des faces plates. Peut-on affirmer qu'il est cristallin uniquement grâce à cette observation ? Justifie.", indice: "Distingue une forme externe observable d'une organisation interne non visible directement.", correction: "Non. Des faces plates ne suffisent pas à prouver l'organisation atomique ou ionique périodique d'un solide. Il faut des données adaptées à l'échelle microscopique pour établir sa structure cristalline." },
    ],
    precisionSource: "Leçon originale reliée au thème « Une longue histoire de la matière » du programme d'enseignement scientifique de première générale publié sur Éduscol.",
  },
] satisfies readonly NouveauChapitre[]);
