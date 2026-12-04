/** Des situations vérifiables pour les séries technologiques et les métiers. */
import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

const STI2D = "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d";
const STMG = "https://eduscol.education.gouv.fr/5862/programmes-et-ressources-en-serie-stmg";
const ETLV = "https://eduscol.education.gouv.fr/5868/ressources-en-enseignement-technologique-en-langue-vivante-etlv-au-cycle-terminal-de-la-voie-technologique";

export const ENRICHISSEMENT_TECHNOLOGIES = chapitresEditoriaux([
  {
    fiche: { id: "management-t-diagnostic-swot", matiere: "Management", niveau: "terminale", voie: "technologique", serie: "STMG", type: "methode", titre: "Diagnostic SWOT : relier l'organisation à son environnement", resume: "Forces et faiblesses décrivent l'interne ; opportunités et menaces concernent l'environnement. Les confondre conduit à de mauvaises décisions.", source: STMG, sourceTitre: "Éduscol · Management et sciences de gestion STMG" },
    motsCles: ["SWOT", "diagnostic stratégique", "forces", "faiblesses", "opportunités", "menaces", "organisation"],
    objectifs: ["Distinguer diagnostic interne et externe", "Classer un fait vérifiable dans la bonne catégorie SWOT", "Proposer une décision cohérente avec les informations recueillies"],
    parties: [
      { id: "diagnostic", titre: "Identifier l'origine interne ou externe des facteurs", paragraphes: [
        "Le diagnostic SWOT répartit des éléments entre forces, faiblesses, opportunités et menaces. Les forces et faiblesses concernent les ressources et les capacités de l'organisation ; les opportunités et menaces viennent de son environnement.",
        "Une équipe de techniciens qualifiés peut être une force interne. L'arrivée d'un concurrent agressif est une menace externe. Une subvention publique accessible au secteur constitue une opportunité, même si l'organisation doit encore décider d'y répondre.",
      ] },
      { id: "decision", titre: "Passer du tableau à une décision argumentée", paragraphes: [
        "Le diagnostic n'est pas une liste décorative : chaque élément doit être relié à une observation ou à une donnée. Une faiblesse de trésorerie et un projet d'investissement important peuvent conduire à examiner plusieurs modes de financement.",
        "Une décision stratégique cherche une cohérence entre objectifs, ressources et risques. Évite de transformer un souhait interne en opportunité externe : il faut expliquer quel changement observable dans l'environnement rend une action possible.",
      ] },
    ],
    vocabulaire: [{ terme: "Diagnostic interne", definition: "Analyse des ressources et capacités de l'organisation, classées en forces et faiblesses." }, { terme: "Diagnostic externe", definition: "Analyse des évolutions de l'environnement, classées en opportunités et menaces." }, { terme: "SWOT", definition: "Outil de synthèse croisant Strengths, Weaknesses, Opportunities et Threats." }],
    exercices: [
      { id: "swot-mgmt-1", partieId: "diagnostic", rubrique: "Classer", niveau: "Découvrir", type: "qcm", enonce: "Une entreprise possède un atelier moderne et bien équipé. Dans quel volet du SWOT classer cet atout ?", choix: ["Force interne", "Menace externe", "Opportunité externe"], bonneReponse: 0, indice: "L'équipement appartient-il à l'entreprise ou à son environnement ?", correction: "Un atelier moderne appartient aux ressources contrôlées par l'entreprise : c'est donc une force interne, et non une opportunité externe." },
      { id: "swot-mgmt-2", partieId: "diagnostic", rubrique: "Distinguer", niveau: "Appliquer", type: "redaction", enonce: "Classe « arrivée d'un concurrent » et « formation insuffisante des salariés » dans le SWOT en justifiant chaque choix.", indice: "Le concurrent vient de l'extérieur ; la formation dépend des ressources internes.", correction: "L'arrivée d'un concurrent constitue une menace externe. Une formation insuffisante est une faiblesse interne, car elle décrit les compétences disponibles dans l'organisation." },
      { id: "swot-mgmt-3", partieId: "decision", rubrique: "Décider", niveau: "Approfondir", type: "redaction", enonce: "Une petite entreprise dispose d'un savoir-faire solide, mais manque de trésorerie. Une aide à l'investissement vient d'être annoncée. Propose une décision prudente et argumentée.", indice: "Relie une force, une faiblesse et l'opportunité à une condition de faisabilité.", correction: "L'entreprise peut étudier une demande d'aide pour un investissement ciblé utilisant son savoir-faire, mais doit vérifier son éligibilité, le reste à financer et l'effet sur sa trésorerie. L'aide annoncée ne suffit pas à elle seule à justifier la dépense." },
    ],
    precisionSource: "Cas d'organisation inventés pour travailler la méthode de diagnostic stratégique en terminale STMG ; lien aux programmes Éduscol de la série.",
  },
  {
    fiche: { id: "eco-gestion-1-marge", matiere: "Économie-gestion", niveau: "premiere", voie: "technologique", serie: "STMG", type: "methode", titre: "Marge commerciale, taux de marge et taux de marque", resume: "La marge compare vente et achat ; deux pourcentages usuels emploient ensuite des dénominateurs différents et ne doivent pas être confondus.", source: STMG, sourceTitre: "Éduscol · Économie, gestion et management STMG" },
    motsCles: ["marge commerciale", "taux de marge", "taux de marque", "prix d'achat", "prix de vente", "HT"],
    objectifs: ["Calculer une marge commerciale unitaire", "Distinguer les deux bases de calcul en pourcentage", "Interpréter un résultat sans le confondre avec un bénéfice net"],
    parties: [
      { id: "marge", titre: "Calculer le gain brut lié à une vente", paragraphes: [
        "Dans un cas simplifié sans variation de stock ni autres frais, la marge commerciale unitaire est le prix de vente hors taxes moins le coût d'achat hors taxes. Les deux montants doivent être comparés sur la même base et pour la même unité vendue.",
        "Un objet acheté 80 € HT et vendu 100 € HT procure une marge commerciale unitaire de 20 €. Ce montant n'est pas le bénéfice net de l'entreprise : il reste à prendre en compte d'autres dépenses et charges liées à l'activité.",
      ] },
      { id: "taux", titre: "Choisir le bon dénominateur", paragraphes: [
        "Le taux de marge se calcule par marge commerciale / coût d'achat HT × 100. Dans l'exemple, 20/80 × 100 = 25 %. Le taux de marque utilise le prix de vente HT : 20/100 × 100 = 20 %.",
        "Les deux taux ne coïncident donc généralement pas. Avant de répondre, souligne les mots « marge » ou « marque » dans la consigne puis indique clairement le dénominateur utilisé pour rendre ton calcul vérifiable.",
      ] },
    ],
    vocabulaire: [{ terme: "Marge commerciale", definition: "Différence entre le prix de vente HT et le coût d'achat HT sur une vente, dans le modèle simplifié étudié." }, { terme: "Taux de marge", definition: "Marge rapportée au coût d'achat HT, exprimée en pourcentage." }, { terme: "Taux de marque", definition: "Marge rapportée au prix de vente HT, exprimée en pourcentage." }],
    exercices: [
      { id: "marge-eco-1", partieId: "marge", rubrique: "Calculer", niveau: "Découvrir", type: "qcm", enonce: "Un article est acheté 60 € HT et revendu 90 € HT. Quelle est sa marge commerciale unitaire ?", choix: ["30 €", "50 €", "150 €"], bonneReponse: 0, indice: "Soustrais le coût d'achat du prix de vente, tous deux hors taxes.", correction: "La marge unitaire vaut 90 − 60 = 30 € HT. Il s'agit d'une marge sur cette vente, pas du résultat net de l'entreprise." },
      { id: "marge-eco-2", partieId: "taux", rubrique: "Appliquer", niveau: "Appliquer", type: "calcul", enonce: "Un produit coûte 80 € HT à l'achat et se vend 100 € HT. Quel est son taux de marge en pourcentage ?", indice: "Utilise la marge de 20 € rapportée au coût d'achat de 80 €.", correction: "Taux de marge = (100 − 80)/80 × 100 = 20/80 × 100 = 25 %. Le dénominateur est le prix d'achat HT." },
      { id: "marge-eco-3", partieId: "taux", rubrique: "Corriger", niveau: "Approfondir", type: "redaction", enonce: "Pour un achat de 80 € HT et une vente à 100 € HT, un élève dit : « taux de marque = 25 % ». Explique son erreur et donne les deux taux corrects.", indice: "Le taux de marque a pour base le prix de vente et non le coût d'achat.", correction: "L'élève a calculé le taux de marge : 20/80 = 25 %. Le taux de marque est 20/100 = 20 %. Les résultats diffèrent car le dénominateur n'est pas le même." },
    ],
    precisionSource: "Exemples chiffrés originaux de calcul commercial, adaptés à une introduction en gestion STMG ; les résultats sont contrôlés et les montants sont hors taxes.",
  },
  {
    fiche: { id: "ac-sti2d-efforts-structures", matiere: "Architecture et construction", niveau: "terminale", voie: "technologique", serie: "STI2D", type: "technologie", titre: "Flexion d'une poutre : charges, appuis et déformation", resume: "Comprendre la flexion d'une poutre chargée permet d'expliquer pourquoi une pièce doit être dimensionnée et assemblée pour résister aux efforts.", source: STI2D, sourceTitre: "Éduscol · Série STI2D, architecture et construction" },
    motsCles: ["flexion d'une poutre", "charge transversale", "appui", "déformation", "dimensionnement"],
    objectifs: ["Distinguer étirement, écrasement et courbure", "Associer une sollicitation au rôle d'une pièce", "Justifier la nécessité d'un dimensionnement sans calcul de résistance non fourni"],
    parties: [
      { id: "efforts", titre: "Identifier comment une charge agit sur une pièce", paragraphes: [
        "Une pièce est en traction lorsque des efforts opposés tendent à l'allonger, et en compression lorsqu'ils tendent à la raccourcir. Ces sollicitations n'impliquent pas automatiquement une rupture, mais elles créent des contraintes internes.",
        "Une poutre horizontale chargée transversalement peut travailler en flexion : elle se courbe, avec des zones localement tendues et comprimées. La nature des appuis et le placement des charges influencent sa déformation.",
      ] },
      { id: "dimensionner", titre: "Relier observation, matériau et sécurité", paragraphes: [
        "Pour concevoir une structure, on étudie les charges d'utilisation, les matériaux, les dimensions et les assemblages. Une même forme de pièce ne réagit pas de la même façon en fonction de l'orientation des efforts et de sa section.",
        "Un croquis d'efforts indique d'abord où les charges s'appliquent et comment elles sont transmises jusqu'aux appuis. Sans données de résistance du matériau ou de dimensions, on ne peut pas affirmer numériquement qu'une poutre est assez solide.",
      ] },
    ],
    vocabulaire: [{ terme: "Traction", definition: "Sollicitation qui tend à étirer un élément." }, { terme: "Compression", definition: "Sollicitation qui tend à raccourcir un élément." }, { terme: "Flexion", definition: "Sollicitation provoquant une courbure sous l'action de charges." }],
    exercices: [
      { id: "efforts-ac-1", partieId: "efforts", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Deux forces opposées tirent sur les extrémités d'une barre. Quelle sollicitation principale cela décrit-il ?", choix: ["Traction", "Compression", "Cisaillement par définition"], bonneReponse: 0, indice: "La barre tend à s'allonger sous l'action de forces qui l'éloignent.", correction: "La traction correspond à une sollicitation qui tend à étirer la barre. La compression ferait au contraire tendre à la raccourcir." },
      { id: "efforts-ac-2", partieId: "efforts", rubrique: "Expliquer", niveau: "Appliquer", type: "redaction", enonce: "Une poutre horizontale soutient une charge au milieu de sa portée. Explique pourquoi on parle généralement de flexion.", indice: "La charge transversale tend à courber la poutre entre ses appuis.", correction: "La charge applique un effort transversal qui tend à courber la poutre. La sollicitation principale est la flexion, avec des zones soumises à traction et compression suivant la géométrie et les appuis." },
      { id: "efforts-ac-3", partieId: "dimensionner", rubrique: "Justifier", niveau: "Approfondir", type: "redaction", enonce: "Un camarade affirme qu'un matériau est « assez solide » sans connaître l'épaisseur ni la charge. Pourquoi cette conclusion n'est-elle pas vérifiable ?", indice: "Une résistance dépend à la fois du matériau, de la géométrie et des efforts.", correction: "La tenue mécanique dépend de la nature et de l'intensité des charges, des dimensions de la pièce, du matériau, des appuis et des assemblages. Sans ces données, aucune conclusion de sécurité quantitative n'est fondée." },
    ],
    precisionSource: "Parcours original d'identification des sollicitations de structures pour la série STI2D ; il ne remplace pas un dimensionnement réglementaire en génie civil.",
  },
  {
    fiche: { id: "ee-sti2d-solaire-energie", matiere: "Énergies et environnement", niveau: "terminale", voie: "technologique", serie: "STI2D", type: "technologie", titre: "Photovoltaïque : puissance, durée et énergie produite", resume: "Une installation solaire ne produit pas une énergie constante : distinguer puissance nominale, durée d'ensoleillement et pertes évite les bilans trompeurs.", source: STI2D, sourceTitre: "Éduscol · Série STI2D, énergies et environnement" },
    motsCles: ["photovoltaïque", "panneau solaire", "watt", "kilowattheure", "énergie", "durée", "puissance"],
    objectifs: ["Distinguer une puissance instantanée d'une énergie", "Calculer E = P × t en Wh pour une situation simplifiée", "Identifier les écarts possibles entre calcul idéal et production réelle"],
    parties: [
      { id: "bilan", titre: "Distinguer la puissance électrique de l'énergie", paragraphes: [
        "La puissance électrique est un débit de transfert d'énergie : elle s'exprime en watts (W). L'énergie produite pendant une durée dépend de la puissance au cours du temps ; si celle-ci est constante, E = P × t avec E en Wh lorsque P est en W et t en heures.",
        "Pour un panneau produisant 300 W de façon constante pendant 4 h, le calcul idéal donne 300 × 4 = 1 200 Wh, soit 1,2 kWh. Un watt n'est pas un wattheure : oublier la durée revient à confondre débit et quantité d'énergie.",
      ] },
      { id: "reel", titre: "Prendre en compte les limites d'un modèle idéal", paragraphes: [
        "La puissance nominale d'un module solaire est mesurée dans des conditions de référence. Sur un toit, l'ensoleillement, la température, l'orientation, les ombres et l'électronique font varier la puissance réellement disponible.",
        "Pour comparer deux solutions, il faut utiliser des durées et hypothèses homogènes. Dire qu'un panneau de 300 W fournit 300 W pendant toutes les heures de la journée serait généralement faux ; une production réelle s'évalue sur une courbe ou des mesures.",
      ] },
    ],
    vocabulaire: [{ terme: "Puissance", definition: "Quantité d'énergie transférée par unité de temps, exprimée en watts." }, { terme: "Énergie électrique", definition: "Quantité transférée sur une durée, exprimée par exemple en Wh ou en kWh." }, { terme: "Puissance nominale", definition: "Puissance annoncée pour des conditions de référence précisément définies." }],
    exercices: [
      { id: "solaire-ee-1", partieId: "bilan", rubrique: "Distinguer", niveau: "Découvrir", type: "qcm", enonce: "Quelle grandeur est exprimée par l'unité kWh sur un relevé d'installation solaire ?", choix: ["L'énergie", "La puissance instantanée", "L'intensité électrique"], bonneReponse: 0, indice: "L'heure dans kWh signifie qu'une durée intervient.", correction: "Le kilowattheure est une unité d'énergie. Le kilowatt est une unité de puissance ; les deux grandeurs ne se substituent pas l'une à l'autre." },
      { id: "solaire-ee-2", partieId: "bilan", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Un panneau fournit 250 W constants durant 4 h. Calcule l'énergie produite en kWh dans ce modèle idéal.", indice: "E = P × t, puis convertis 1 000 Wh en 1 kWh.", correction: "E = 250 × 4 = 1 000 Wh, soit exactement 1 kWh. Cette valeur suppose une puissance constante pendant quatre heures." },
      { id: "solaire-ee-3", partieId: "reel", rubrique: "Critiquer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi est-il impossible de déduire la production annuelle exacte d'un panneau avec sa seule puissance nominale en watts ?", indice: "La puissance nominale n'est pas la puissance mesurée à chaque heure de l'année.", correction: "La production annuelle dépend de l'évolution de l'ensoleillement, des températures, des pertes, de l'orientation et des arrêts éventuels. La seule puissance nominale ne fournit ni les durées équivalentes de production ni les pertes réelles." },
    ],
    precisionSource: "Exercices originaux d'énergie solaire STI2D avec hypothèses explicites, adaptés aux notions de bilan de puissance et d'énergie de la série.",
  },
  {
    fiche: { id: "sin-sti2d-reseau-securise", matiere: "Systèmes d'information et numérique", niveau: "terminale", voie: "technologique", serie: "STI2D", type: "technologie", titre: "Transmettre une mesure : protocole, JSON et sécurité", resume: "Un capteur connecté transmet des données structurées ; le choix du protocole et la protection du transport participent à la fiabilité et à la confidentialité.", source: STI2D, sourceTitre: "Éduscol · Série STI2D, systèmes d'information et numérique" },
    motsCles: ["JSON", "HTTP", "HTTPS", "capteur", "réseau", "TLS", "donnée structurée", "mesure"],
    objectifs: ["Représenter correctement une mesure avec son unité", "Identifier le rôle du réseau et du serveur", "Distinguer chiffrement du transport, authentification et validité d'une mesure"],
    parties: [
      { id: "donnees", titre: "Encoder et acheminer une information de capteur", paragraphes: [
        "Un système connecté peut envoyer une mesure à un serveur sous forme de données structurées. Dans un objet JSON tel que {\"temperature\":24,\"unite\":\"C\"}, le nom de chaque champ indique le sens de la valeur ; les guillemets autour des clés sont nécessaires.",
        "Un protocole de communication définit des règles d'échange entre équipements. Par exemple, HTTP permet une requête d'un client vers un serveur, tandis qu'une réponse indique le résultat. Une transmission réussie ne prouve pas à elle seule que la mesure est physiquement juste.",
      ] },
      { id: "proteger", titre: "Protéger le transport et contrôler la source", paragraphes: [
        "HTTPS utilise TLS pour sécuriser la communication entre le client et le serveur auquel il est connecté. Cette protection aide à empêcher la lecture ou la modification du trafic en transit, mais ne corrige pas les erreurs du capteur ou du programme.",
        "Une bonne architecture vérifie aussi l'identité et les droits des émetteurs, le format des champs et la plage plausible des valeurs. Il faut distinguer confidentialité, intégrité du transport et qualité scientifique d'une mesure.",
      ] },
    ],
    vocabulaire: [{ terme: "JSON", definition: "Format textuel structuré employant notamment des objets avec des paires clé-valeur." }, { terme: "HTTPS", definition: "Utilisation de HTTP sur une connexion sécurisée par TLS." }, { terme: "Validation", definition: "Contrôle de la structure et de la plausibilité des données reçues avant leur exploitation." }],
    exercices: [
      { id: "secure-sin-1", partieId: "donnees", rubrique: "Lire", niveau: "Découvrir", type: "qcm", enonce: "Dans {\"temperature\":24,\"unite\":\"C\"}, quelle valeur représente la température mesurée ?", choix: ["24", "C", "temperature"], bonneReponse: 0, indice: "Repère la valeur associée à la clé temperature.", correction: "La clé temperature porte la valeur numérique 24. La clé unite indique C, c'est-à-dire l'unité de la mesure dans cet exemple." },
      { id: "secure-sin-2", partieId: "proteger", rubrique: "Distinguer", niveau: "Appliquer", type: "redaction", enonce: "Explique pourquoi utiliser HTTPS ne garantit pas qu'un capteur indique la vraie température.", indice: "Le transport sécurisé ne vérifie pas l'étalonnage physique du capteur.", correction: "HTTPS protège la communication en transit, mais un capteur mal réglé peut envoyer une valeur fausse dans un échange parfaitement chiffré. La validation et l'étalonnage doivent être traités séparément." },
      { id: "secure-sin-3", partieId: "proteger", rubrique: "Concevoir", niveau: "Approfondir", type: "redaction", enonce: "Un serveur reçoit une mesure de 999 °C provenant d'une salle de classe. Propose trois contrôles utiles avant de l'enregistrer comme fiable.", indice: "Pense à l'émetteur, au format et à la plausibilité du contexte.", correction: "Le serveur peut vérifier l'authentification et les droits de l'émetteur, valider le type numérique et l'unité des champs, puis appliquer une borne plausible pour l'usage prévu. Une valeur suspecte doit être signalée plutôt qu'acceptée aveuglément." },
    ],
    precisionSource: "Parcours original sur la transmission de mesures de systèmes connectés STI2D, avec exemples fictifs et distinction explicite entre sécurité du transport et vérité des données.",
  },
  {
    fiche: { id: "itec-sti2d-cycle-vie", matiere: "Innovation technologique et éco-conception", niveau: "terminale", voie: "technologique", serie: "STI2D", type: "technologie", titre: "Analyse du cycle de vie : comparer des choix de conception", resume: "Un produit a des impacts pendant l'extraction des matières, la fabrication, le transport, l'usage et la fin de vie ; une seule étape ne suffit pas à trancher.", source: STI2D, sourceTitre: "Éduscol · Série STI2D, innovation technologique et éco-conception" },
    motsCles: ["analyse du cycle de vie", "ACV", "cycle de vie", "écoconception", "recyclage", "usage", "fin de vie"],
    objectifs: ["Identifier les étapes du cycle de vie d'un produit", "Comprendre la nécessité d'une unité fonctionnelle commune", "Nuancer un jugement environnemental fondé sur un seul indicateur"],
    parties: [
      { id: "etapes", titre: "Étudier le produit de l'extraction à la fin de vie", paragraphes: [
        "Une analyse du cycle de vie examine les étapes liées à un produit ou un service : extraction des matières, fabrication, distribution, utilisation et traitement en fin de vie. Les impacts peuvent être très différents suivant les étapes et les ressources mobilisées.",
        "Pour comparer des solutions, on définit une unité fonctionnelle qui décrit le service réellement rendu. Comparer une bouteille jetable à une gourde réutilisable sans indiquer le nombre d'utilisations ne permet pas une conclusion rigoureuse.",
      ] },
      { id: "comparer", titre: "Éviter les conclusions fondées sur un seul critère", paragraphes: [
        "Un objet recyclable n'est pas automatiquement celui qui présente le plus faible impact global. Le transport, la durée de vie, la masse de matériau et les possibilités réelles de collecte influencent le bilan environnemental.",
        "Une décision d'éco-conception utilise plusieurs indicateurs et mentionne ses hypothèses. Une réparation qui prolonge la durée d'usage peut être intéressante, mais son bénéfice dépend également des pièces remplacées et des consommations évitées.",
      ] },
    ],
    vocabulaire: [{ terme: "Cycle de vie", definition: "Ensemble des étapes d'un produit, des matières premières jusqu'à sa fin de vie." }, { terme: "Unité fonctionnelle", definition: "Service de référence commun permettant de comparer plusieurs solutions." }, { terme: "Éco-conception", definition: "Démarche visant à réduire les impacts environnementaux en intégrant le cycle de vie à la conception." }],
    exercices: [
      { id: "acv-itec-1", partieId: "etapes", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Quelle étape doit figurer dans une analyse du cycle de vie complète d'un produit ?", choix: ["L'usage et la fin de vie", "La fabrication uniquement", "Le prix de vente uniquement"], bonneReponse: 0, indice: "Le cycle de vie commence avant la fabrication et se poursuit après la vente.", correction: "L'analyse doit considérer l'ensemble des étapes pertinentes, notamment l'usage et la fin de vie, pas seulement la fabrication ou le prix." },
      { id: "acv-itec-2", partieId: "etapes", rubrique: "Comparer", niveau: "Appliquer", type: "redaction", enonce: "Pourquoi faut-il fixer un nombre d'utilisations avant de comparer une gourde durable et des bouteilles jetables ?", indice: "Le service comparé est de transporter un volume total d'eau donné.", correction: "Il faut une unité fonctionnelle commune, par exemple transporter une certaine quantité d'eau sur un nombre défini d'utilisations. Sans elle, la comparaison de matériaux et d'impacts n'a pas de référence équitable." },
      { id: "acv-itec-3", partieId: "comparer", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Un vendeur affirme qu'un objet est forcément écologique puisqu'il est recyclable. Identifie deux données qui manquent pour vérifier l'affirmation.", indice: "Pense au recyclage réellement effectué et aux impacts d'autres étapes.", correction: "La recyclabilité théorique ne prouve ni l'existence d'une filière réelle de collecte ni un impact total faible. Il faut notamment des données sur l'extraction et la fabrication, la durée de vie et la fin de vie effective du produit." },
    ],
    precisionSource: "Parcours éditorial original de comparaison de cycles de vie en ITEC ; aucune performance environnementale n'est attribuée sans données mesurées.",
  },
  {
    fiche: { id: "etlv-1-measurements-comparison", matiere: "ETLV", niveau: "premiere", voie: "technologique", serie: "STI2D", type: "methode", titre: "Comparing measurements and explaining a test in English", resume: "Une présentation technique claire cite les unités, le protocole et la différence entre variation absolue et pourcentage d'évolution.", source: ETLV, sourceTitre: "Éduscol · Enseignement technologique en langue vivante (ETLV)" },
    motsCles: ["measurements", "increase", "decrease", "sensor test", "units", "percentage", "temperature"],
    objectifs: ["Describe two measured values with their units", "Distinguish an absolute difference from a percentage change", "Present a limitation or uncertainty instead of overstating the result"],
    parties: [
      { id: "describe", titre: "Giving precise figures and units", paragraphes: [
        "A useful technical report describes the device, the condition of the test and the quantity measured. Instead of saying 'the number goes up', state 'the temperature increased from 20 °C to 24 °C during the test'.",
        "The absolute change in this example is 4 °C, while the relative change compared with the initial value is 4/20 × 100 = 20%. A change of four degrees is not the same expression as an increase of four percent.",
      ] },
      { id: "limits", titre: "Explaining what the experiment really shows", paragraphes: [
        "Measurements depend on the test conditions, sensor accuracy and procedure. A clear presentation says when the measurements were taken, which unit is used and whether the same conditions were maintained between readings.",
        "Useful English expressions include 'according to our measurements', 'under these conditions' and 'this result suggests'. They allow a student to report evidence accurately without claiming that one test proves a universal rule.",
      ] },
    ],
    vocabulaire: [{ terme: "Absolute change", definition: "Difference between the final and initial values, in the original unit." }, { terme: "Relative change", definition: "Difference divided by the initial value, often expressed as a percentage." }, { terme: "Measurement uncertainty", definition: "Limited precision or variability affecting a reported measured value." }],
    exercices: [
      { id: "measure-etlv-1", partieId: "describe", rubrique: "Calculate", niveau: "Découvrir", type: "qcm", enonce: "A temperature changes from 20 °C to 24 °C. What is the absolute change?", choix: ["4 °C", "4%", "20 °C"], bonneReponse: 0, indice: "Subtract the initial temperature from the final temperature.", correction: "The absolute change is 24 − 20 = 4 °C. Percentages are relative changes and require an additional division." },
      { id: "measure-etlv-2", partieId: "describe", rubrique: "Explain", niveau: "Appliquer", type: "redaction", enonce: "Write one English sentence reporting a temperature rise from 20 °C to 24 °C and its percentage increase.", indice: "The relative increase is (24 − 20)/20 × 100.", correction: "A correct sentence is: 'The temperature increased from 20 °C to 24 °C, which represents a 20% increase compared with the initial value.'" },
      { id: "measure-etlv-3", partieId: "limits", rubrique: "Evaluate", niveau: "Approfondir", type: "redaction", enonce: "A student claims 'this sensor is always accurate' after one successful test. Write two English sentences explaining why this conclusion is too strong.", indice: "Mention test conditions and the need for repeated measurements or calibration.", correction: "One successful test shows that the sensor performed correctly under those conditions. More tests, calibration and uncertainty estimates are needed before making a broader claim about accuracy." },
    ],
    precisionSource: "Leçon originale ETLV avec anglais technique contextualisé aux mesures STI2D, calculs vérifiés et formulation prudente des résultats.",
  },
] satisfies readonly NouveauChapitre[]);
