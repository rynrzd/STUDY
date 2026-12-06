/** Compléments autonomes pour les enseignements encore peu couverts. */
import { chapitresEditoriaux, type NouveauChapitre } from "./banque-enrichissement-modele.ts";

const LANGUES = "https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt";
const LCA = "https://eduscol.education.gouv.fr/5808/programmes-et-ressources-en-langues-et-cultures-de-l-antiquite-voie-gt";
const SES = "https://eduscol.education.gouv.fr/5838/programmes-et-ressources-en-sciences-economiques-et-sociales-voie-gt";
const SNT = "https://eduscol.education.gouv.fr/5841/programmes-et-ressources-en-sciences-numeriques-et-technologie-voie-gt";
const STI2D = "https://eduscol.education.gouv.fr/5856/programmes-et-ressources-en-serie-sti2d";

export const ENRICHISSEMENT_TRANSVERSAUX = chapitresEditoriaux([
  {
    fiche: { id: "grec-ancien-genitif", matiere: "Grec ancien", niveau: "premiere", voie: "generale", type: "methode", titre: "Le génitif grec : identifier un lien entre deux noms", resume: "Le génitif peut préciser le lien d'un nom à un autre. L'article et la terminaison aident à comprendre la construction sans traduire les mots dans le désordre.", source: LCA, sourceTitre: "Éduscol · Langues et cultures de l'Antiquité" },
    motsCles: ["génitif", "complément du nom", "τοῦ", "τῆς", "λόγου", "λόγος", "déclinaison"],
    objectifs: ["Reconnaître quelques formes du génitif singulier", "Relier un complément au nom qu'il précise", "Justifier la traduction en observant l'article et la terminaison"],
    parties: [
      { id: "formes", titre: "Du nominatif au génitif singulier", paragraphes: [
        "En grec ancien, les cas grammaticaux indiquent diverses fonctions dans la phrase. Pour un nom masculin courant de la deuxième déclinaison, ὁ λόγος est au nominatif singulier tandis que τοῦ λόγου correspond au génitif singulier.",
        "La terminaison et l'article donnent des indices complémentaires : τοῦ peut être l'article masculin ou neutre au génitif singulier selon le contexte. Pour un nom féminin comme ἡ χώρα, le génitif singulier s'écrit τῆς χώρας.",
      ] },
      { id: "traduire", titre: "Reconstituer le lien exprimé entre deux noms", paragraphes: [
        "Dans le groupe ὁ λόγος τοῦ διδασκάλου, le génitif τοῦ διδασκάλου précise λόγος : on peut traduire « la parole du maître ». Il faut identifier les relations grammaticales avant de choisir les mots français.",
        "Le génitif possède plusieurs emplois et ne signifie pas toujours une possession matérielle. Une traduction correcte dépend du vocabulaire et du contexte ; on évite de réduire le cas à l'unique mot français « de » sans analyse.",
      ] },
    ],
    vocabulaire: [{ terme: "Génitif", definition: "Cas grec servant notamment à préciser un rapport entre deux noms." }, { terme: "Nominatif", definition: "Cas généralement utilisé pour le sujet d'une proposition." }, { terme: "Déclinaison", definition: "Ensemble des formes prises par un nom ou article selon le cas et le nombre." }],
    exercices: [
      { id: "gen-grec-1", partieId: "formes", rubrique: "Reconnaître", niveau: "Découvrir", type: "qcm", enonce: "Quelle forme est le génitif singulier de ὁ λόγος dans les exemples du cours ?", choix: ["τοῦ λόγου", "ὁ λόγος", "τοὺς λόγους"], bonneReponse: 0, indice: "Repère à la fois l'article τοῦ et la terminaison -ου.", correction: "Τοῦ λόγου est le groupe au génitif singulier. Ὁ λόγος est au nominatif singulier ; le changement d'article accompagne le changement de cas." },
      { id: "gen-grec-2", partieId: "traduire", rubrique: "Traduire", niveau: "Appliquer", type: "redaction", enonce: "Traduis ὁ λόγος τοῦ διδασκάλου en indiquant quel groupe grec est au génitif.", indice: "Τοῦ διδασκάλου précise le nom λόγος.", correction: "On traduit « la parole du maître ». Le groupe τοῦ διδασκάλου est au génitif singulier et précise le nom ὁ λόγος." },
      { id: "gen-grec-3", partieId: "traduire", rubrique: "Nuancer", niveau: "Approfondir", type: "redaction", enonce: "Pourquoi ne suffit-il pas de traduire automatiquement tout génitif grec par une idée de possession matérielle ?", indice: "Le cas sert plus largement à exprimer des relations et dépend du contexte.", correction: "Le génitif peut exprimer plusieurs relations entre les mots. Dans « parole du maître », il n'est pas question d'un objet possédé matériellement ; la traduction doit restituer le lien de sens propre à l'expression." },
    ],
    precisionSource: "Leçon originale de morphologie et traduction du grec ancien au lycée ; exemples élémentaires et corrigés construits pour AvecStudy à partir des usages grammaticaux.",
  },
  {
    fiche: { id: "technologie-algorithme-seuil", matiere: "Technologie", niveau: "tous", voie: "toutes", type: "technologie", titre: "Algorithme de commande : conditions et seuils", resume: "Une commande automatique prend une décision à partir d'une mesure et d'une condition logique ; les seuils et les valeurs limites doivent être définis précisément.", source: STI2D, sourceTitre: "Éduscol · Ressources technologiques interdisciplinaires" },
    motsCles: ["algorithme", "si alors sinon", "seuil", "capteur", "ventilateur", "condition logique", "automatisation"],
    objectifs: ["Lire une condition if/else avec un seuil", "Tester les valeurs au-dessus, au-dessous et égales au seuil", "Expliquer les limites d'une commande sans hystérésis"],
    parties: [
      { id: "condition", titre: "Transformer une mesure en décision binaire", paragraphes: [
        "Un algorithme de commande reçoit une information, évalue une condition et choisit une action. Par exemple, si la température mesurée est supérieure ou égale à 30 °C, il ordonne la mise en marche d'un ventilateur ; sinon il l'arrête.",
        "Les symboles > et ≥ n'ont pas la même signification : avec ≥ 30, la valeur exacte 30 déclenche l'action. Tester 29, 30 et 31 permet de vérifier la frontière du fonctionnement, pas seulement un exemple évident.",
      ] },
      { id: "limites", titre: "Éviter des commutations inutiles autour d'un seuil", paragraphes: [
        "Une mesure bruitée peut osciller autour de 30 °C. Sans précaution, la commande risque d'allumer puis d'éteindre rapidement le ventilateur, ce qui peut gêner l'utilisateur et solliciter le matériel.",
        "Une solution possible consiste à utiliser deux seuils différents, un pour l'allumage et un autre pour l'arrêt : on parle d'hystérésis. Le choix des seuils dépend du besoin réel et ne peut pas être fixé au hasard.",
      ] },
    ],
    vocabulaire: [{ terme: "Condition logique", definition: "Expression évaluée comme vraie ou fausse pour choisir une action." }, { terme: "Seuil", definition: "Valeur limite qui déclenche un changement de décision." }, { terme: "Hystérésis", definition: "Usage de seuils différents selon le sens du changement pour éviter des commutations trop fréquentes." }],
    exercices: [
      { id: "seuil-tech-1", partieId: "condition", rubrique: "Tester", niveau: "Découvrir", type: "qcm", enonce: "La règle est « si température ≥ 30 °C, allumer ». Que se passe-t-il pour une mesure de 30 °C ?", choix: ["Le ventilateur s'allume", "Le ventilateur reste forcément arrêté", "La règle ne peut pas être évaluée"], bonneReponse: 0, indice: "Le symbole ≥ signifie supérieur ou égal.", correction: "À 30 °C, la condition température ≥ 30 °C est vraie. L'ordre d'allumer est donc exécuté, contrairement à une condition strictement > 30." },
      { id: "seuil-tech-2", partieId: "condition", rubrique: "Écrire", niveau: "Appliquer", type: "redaction", enonce: "Rédige un pseudo-code qui allume un ventilateur à partir de 30 °C inclus et l'arrête en dessous de 30 °C.", indice: "Utilise une structure SI température ≥ 30 ALORS ... SINON ... FIN SI.", correction: "SI température ≥ 30 ALORS allumer ventilateur ; SINON éteindre ventilateur ; FIN SI. Cette formulation couvre les valeurs 29, 30 et 31 °C sans ambiguïté." },
      { id: "seuil-tech-3", partieId: "limites", rubrique: "Améliorer", niveau: "Approfondir", type: "redaction", enonce: "Un capteur indique alternativement 29,9 °C et 30,1 °C. Pourquoi la commande à seuil unique risque-t-elle de commuter sans arrêt ? Propose un principe correctif.", indice: "La mesure traverse la même frontière à chaque variation ; imagine deux seuils séparés.", correction: "Chaque variation fait passer la condition de faux à vrai puis inversement. On peut employer une hystérésis, par exemple allumer au-dessus de 31 °C et arrêter sous 29 °C, avec un état conservé entre les deux ; les seuils restent à justifier." },
    ],
    precisionSource: "Exercice original de logique de commande technologique ; la matière Technologie est traitée ici comme transversale et non comme spécialité autonome au lycée.",
  },
  {
    fiche: { id: "ses-1-elasticite-prix", matiere: "SES", niveau: "premiere", voie: "generale", type: "methode", titre: "Élasticité-prix de la demande : lire une réaction aux prix", resume: "L'élasticité rapproche deux évolutions en pourcentage ; son signe et son ampleur aident à interpréter une réaction de la demande, sans prouver une causalité automatique.", source: SES, sourceTitre: "Éduscol · Sciences économiques et sociales" },
    motsCles: ["élasticité-prix", "demande", "prix", "quantités", "variation en pourcentage", "économie"],
    objectifs: ["Calculer une variation relative sur une base connue", "Interpréter le signe d'une élasticité-prix", "Distinguer un calcul descriptif d'une explication causale"],
    parties: [
      { id: "calcul", titre: "Comparer deux évolutions relatives", paragraphes: [
        "L'élasticité-prix de la demande mesure, dans un modèle, la variation relative de la quantité demandée rapportée à la variation relative du prix. On exprime les deux variations en pourcentage sur des bases cohérentes.",
        "Si le prix augmente de 10 % et que la quantité demandée baisse de 20 %, le quotient des variations est −20/10 = −2. Le signe négatif exprime le mouvement en sens opposé, et la valeur absolue 2 signale une forte réaction relative dans cet exemple.",
      ] },
      { id: "interpreter", titre: "Ne pas confondre relation observée et causalité prouvée", paragraphes: [
        "Une élasticité calculée à partir de deux observations dépend des périodes, des produits et des autres conditions du marché. Des changements de revenus, de goûts ou de concurrence peuvent accompagner une modification de prix.",
        "Interpréter correctement le résultat suppose de préciser la période étudiée et de ne pas affirmer que le prix est l'unique cause d'une variation de demande. Dans les données réelles, une relation observée peut comporter plusieurs explications.",
      ] },
    ],
    vocabulaire: [{ terme: "Variation relative", definition: "Écart entre deux valeurs rapporté à la valeur de départ." }, { terme: "Élasticité-prix", definition: "Rapport de la variation relative de la quantité demandée à celle du prix." }, { terme: "Demande", definition: "Quantité de biens ou services que les acheteurs souhaitent acquérir selon différents facteurs." }],
    exercices: [
      { id: "elasticite-ses-1", partieId: "calcul", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Le prix augmente et la quantité demandée diminue. Quel signe a le quotient de leurs variations relatives ?", choix: ["Négatif", "Positif", "Toujours nul"], bonneReponse: 0, indice: "Une variation positive divisée par une variation négative, ou l'inverse, donne un signe négatif.", correction: "Une quantité demandée qui baisse quand le prix augmente conduit ici à un quotient négatif. Ce signe indique des évolutions en sens opposé." },
      { id: "elasticite-ses-2", partieId: "calcul", rubrique: "Calculer", niveau: "Appliquer", type: "calcul", enonce: "Le prix d'un bien augmente de 5 % et sa demande diminue de 15 %. Calcule l'élasticité-prix selon le quotient des variations en pourcentage.", indice: "Divise −15 % par +5 % et conserve le signe du résultat.", correction: "L'élasticité-prix calculée vaut −15/5 = −3. Cela signifie que, dans cet exemple, la baisse relative de quantité est trois fois la hausse relative de prix." },
      { id: "elasticite-ses-3", partieId: "interpreter", rubrique: "Discuter", niveau: "Approfondir", type: "redaction", enonce: "Une enquête observe une baisse des achats après une hausse des prix. Pourquoi ne peut-on pas attribuer toute la baisse au prix sans autre étude ?", indice: "D'autres facteurs peuvent varier en même temps que les prix.", correction: "Les achats dépendent aussi des revenus, des préférences, de la saison et des biens concurrents. Une seule comparaison avant-après ne permet pas d'isoler la part causée par le prix ; il faut discuter les autres facteurs et les limites des données." },
    ],
    precisionSource: "Introduction originale au calcul d'élasticité et à ses limites d'interprétation, en lien avec l'étude des marchés en SES ; chiffres hypothétiques explicitement construits.",
  },
  {
    fiche: { id: "snt-2-cookies-sessions", matiere: "SNT", niveau: "seconde", voie: "toutes", type: "technologie", titre: "Cookies, sessions et traces sur le Web", resume: "Un navigateur peut conserver des informations de session et d'autres traces de navigation. Comprendre leur rôle aide à lire les choix proposés par un service.", source: SNT, sourceTitre: "Éduscol · Sciences numériques et technologie, seconde" },
    motsCles: ["cookie", "session", "trace numérique", "navigateur", "Web", "vie privée", "consentement"],
    objectifs: ["Identifier une fonction courante de cookie de session", "Distinguer fonction technique et suivi publicitaire", "Raisonner sur les limites du stockage et les risques de confidentialité"],
    parties: [
      { id: "fonction", titre: "Comprendre pourquoi le navigateur conserve une information", paragraphes: [
        "Le protocole HTTP est sans état par nature : un serveur a besoin d'un mécanisme supplémentaire pour relier plusieurs requêtes à une même session. Un cookie peut transporter un identifiant de session que le navigateur renvoie au site concerné.",
        "Tous les cookies ne servent pas au même objectif. Certains maintiennent une connexion ou un choix d'interface, tandis que d'autres peuvent servir à mesurer l'audience ou à suivre des comportements selon les systèmes utilisés.",
      ] },
      { id: "proteger", titre: "Identifier les risques et faire des choix éclairés", paragraphes: [
        "Un identifiant de session doit être protégé : si une personne malveillante le récupère, elle pourrait tenter de se faire passer pour l'utilisateur selon les protections du service. La connexion sécurisée et la limitation de la portée des cookies réduisent certains risques.",
        "Effacer des cookies peut déconnecter d'un site, mais ne supprime pas automatiquement toutes les données déjà conservées par celui-ci. Il faut distinguer les fichiers du navigateur et les informations stockées sur le serveur.",
      ] },
    ],
    vocabulaire: [{ terme: "Cookie", definition: "Petite donnée que le navigateur peut conserver et renvoyer selon la portée définie." }, { terme: "Session", definition: "Suite d'interactions associées à un même contexte de connexion au service." }, { terme: "Trace numérique", definition: "Information issue d'une utilisation d'un système numérique et susceptible d'être conservée." }],
    exercices: [
      { id: "cookies-snt-1", partieId: "fonction", rubrique: "Identifier", niveau: "Découvrir", type: "qcm", enonce: "Pourquoi un site peut-il utiliser un cookie de session après une connexion ?", choix: ["Pour relier des requêtes à la session", "Pour remplacer complètement le serveur", "Pour augmenter la vitesse du processeur du téléphone"], bonneReponse: 0, indice: "HTTP ne mémorise pas seul une identité entre les requêtes.", correction: "Un cookie de session peut transmettre au serveur un identifiant lui permettant de reconnaître le contexte d'une session entre plusieurs requêtes." },
      { id: "cookies-snt-2", partieId: "proteger", rubrique: "Distinguer", niveau: "Appliquer", type: "redaction", enonce: "Pourquoi supprimer les cookies de ton navigateur ne supprime-t-il pas nécessairement toutes tes données du serveur d'un site ?", indice: "Le navigateur et le serveur conservent des données à des endroits différents.", correction: "Les cookies sont conservés par le navigateur, alors que le service peut garder d'autres informations dans ses bases de données. Effacer les premiers ne commande pas automatiquement la suppression des secondes." },
      { id: "cookies-snt-3", partieId: "proteger", rubrique: "Expliquer", niveau: "Approfondir", type: "redaction", enonce: "Explique un risque lié au vol d'un identifiant de session et une protection possible sans prétendre qu'elle élimine tous les risques.", indice: "Pense à l'usurpation d'une session et à la protection du transport.", correction: "Un identifiant volé peut parfois permettre de reprendre une session selon les contrôles en place. HTTPS protège le transport contre certaines interceptions, et des cookies correctement configurés et des contrôles de session limitent encore le risque sans le rendre nul." },
    ],
    precisionSource: "Leçon originale de SNT sur le Web et les traces numériques, centrée sur les mécanismes et non sur des conseils juridiques ou de sécurité absolus.",
  },
  {
    fiche: { id: "allemand-1-weil-dass", matiere: "Allemand", niveau: "premiere", voie: "toutes", type: "methode", titre: "Weil et dass : organiser une subordonnée allemande", resume: "Dans une subordonnée introduite par weil ou dass, le verbe conjugué se place généralement à la fin : cette règle structure l'argumentation écrite.", source: LANGUES, sourceTitre: "Éduscol · Langues vivantes au lycée" },
    motsCles: ["weil", "dass", "Nebensatz", "subordonnée allemande", "verbe final", "argumenter"],
    objectifs: ["Reconnaître une subordonnée introduite par weil ou dass", "Placer le verbe conjugué à la fin de la subordonnée", "Distinguer raison exprimée et contenu rapporté"],
    parties: [
      { id: "weil", titre: "Expliquer une cause avec weil", paragraphes: [
        "Weil introduit souvent une cause et signifie « parce que ». Dans la phrase Ich bleibe zu Hause, weil ich krank bin, le verbe conjugué bin se place à la fin de la subordonnée introduite par weil.",
        "On identifie d'abord la proposition principale, puis la cause. Une erreur fréquente consiste à conserver l'ordre de la principale après weil ; dans la norme écrite travaillée ici, la subordonnée place le verbe conjugué en position finale.",
      ] },
      { id: "dass", titre: "Rapporter une idée avec dass", paragraphes: [
        "Dass introduit une proposition complétive et signifie généralement « que ». Dans Ich denke, dass der Test wichtig ist, la subordonnée rapporte le contenu de la pensée, et ist est placé à la fin.",
        "Weil et dass ne remplissent pas la même fonction : l'un annonce une raison, l'autre le contenu d'une idée ou d'un propos. La forme de la subordonnée peut être similaire, mais le lien logique avec la principale change.",
      ] },
    ],
    vocabulaire: [{ terme: "Weil", definition: "Conjonction allemande introduisant une cause, souvent traduite par « parce que »." }, { terme: "Dass", definition: "Conjonction introduisant une proposition complétive, souvent traduite par « que »." }, { terme: "Nebensatz", definition: "Proposition subordonnée allemande, notamment avec verbe conjugué final dans les constructions étudiées." }],
    exercices: [
      { id: "weil-de-1", partieId: "weil", rubrique: "Repérer", niveau: "Découvrir", type: "qcm", enonce: "Quelle phrase allemande respecte l'ordre écrit usuel avec weil ?", choix: ["Ich bleibe zu Hause, weil ich krank bin.", "Ich bleibe zu Hause, weil ich bin krank.", "Ich bleibe zu Hause, weil bin ich krank."], bonneReponse: 0, indice: "Le verbe conjugué de la subordonnée doit se trouver à la fin.", correction: "Weil ich krank bin est la structure attendue : le verbe conjugué bin se place après les autres éléments de la subordonnée." },
      { id: "weil-de-2", partieId: "dass", rubrique: "Compléter", niveau: "Appliquer", type: "redaction", enonce: "Complète correctement la phrase Ich denke, dass der Test wichtig ... avec ist et explique sa place.", indice: "La complétive introduite par dass place le verbe conjugué en fin de proposition.", correction: "Ich denke, dass der Test wichtig ist. Le verbe ist termine la subordonnée introduite par dass selon l'ordre grammatical étudié." },
      { id: "weil-de-3", partieId: "dass", rubrique: "Comparer", niveau: "Approfondir", type: "redaction", enonce: "Explique la différence de sens entre weil et dass en donnant un exemple correct pour chacun.", indice: "L'un justifie une cause, l'autre introduit un contenu pensé ou rapporté.", correction: "Weil exprime une cause, par exemple Ich lerne, weil ich morgen einen Test habe. Dass introduit un contenu, par exemple Ich weiß, dass der Test morgen ist. Dans les deux subordonnées, le verbe conjugué est final." },
    ],
    precisionSource: "Exercices originaux de langue allemande autour de subordonnées explicatives et complétives ; exemples écrits pour le lycée et corrigés grammaticalement.",
  },
] satisfies readonly NouveauChapitre[]);
