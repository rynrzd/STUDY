# Reprise pédagogique du 3 décembre 2026 — mission #102

## Actualisation du 4 décembre — philosophie

Les **69 activités originales de philosophie** portent le catalogue à **1 689 exercices, 97 chapitres à dix, 230 sous dix et 1 581 activités manquantes**. Les dix chapitres existants atteignent dix activités chacun : dissertation, liberté, vérité/preuve, justice/équité, conscience/inconscient, devoir, bonheur, art, technique et science/raison.

Les exercices demandent analyse de notions, distinction de critères, contre-exemple, lecture de situations, objection et réponse, progression d'un plan et délimitation d'une thèse. Les corrigés exposent des raisonnements possibles avec leurs conditions ; ils ne sont pas des doctrines imposées ni des citations d'auteurs. Les textes brefs sont originaux. La séquence d'enrichissement est désormais une liste ordonnée de fonctions plutôt qu'une expression imbriquée ; mêmes exports, types et identifiants. Le test cryptographique vérifie toujours les 327 leçons et 1 028 activités d'origine.

Après [l'échec initial](preuves/pedagogie-philosophie-avant.txt), **111/111 tests de banque passent** ([sortie complète](preuves/pedagogie-philosophie-apres.txt)). Cela vérifie les contraintes de structure, les filtres, les recherches et les liens ; la qualité philosophique ne se déduit pas de ces compteurs.

Les [programmes en vigueur](https://eduscol.education.gouv.fr/5826/programmes-et-ressources-en-philosophie-voie-gt), consultés le 4 décembre, distinguent 17 notions en générale et 7 en technologique, à articuler entre elles et avec l'étude de textes. **Ce lot ne constitue pas un parcours complet de ces programmes** : nature, religion, État, langage, temps et travail ne disposent pas tous d'un chapitre propre dans ce catalogue, et l'étude suivie d'œuvres n'est pas ajoutée ici. Une méthode transversale ou un approfondissement ne vaut pas déclaration qu'une notion est obligatoire dans les deux voies. Les écarts de couverture restent à résoudre, sans notes artificiellement portées à 9/10.

## Actualisation du 4 décembre — SES

Après intégration, la [suite ciblant tous les fichiers de tests de banque](preuves/pedagogie-banques-ses-complet.txt) termine avec **110/110 réussites**, sans exclusion ni échec. La CI code/compilation précédente sur `5857192` a aussi exécuté 12 310 tests unitaires avec zéro échec ; ce résultat antérieur ne certifie pas à lui seul le nouveau lot SES.

Le catalogue atteint **1 620 exercices, 87 chapitres à dix, 240 sous dix et 1 650 activités encore nécessaires**. Les **66 ajouts SES** complètent les dix chapitres : marché, socialisation, financement, élasticité, chômage, croissance/productivité, défaillances, monnaie, commerce et mobilité sociale.

Les activités distinguent observation et causalité, stocks et flux, quantités et variations relatives, modèles et situations réelles, tendances statistiques et parcours individuels. Elles comprennent construction de protocoles, critique d'indicateurs, lecture de bilans, tableaux de mobilité, calculs et explications argumentées. Les montants et tableaux sont fictifs et ne sont pas présentés comme des séries empiriques ni comme des recommandations financières.

Le [test initial en échec](preuves/pedagogie-ses-avant.txt) précède [26 contrôles ciblés réussis](preuves/pedagogie-ses-apres.txt), dont préservation historique et filtres disciplinaires. Les [17 recalculs exécutés](preuves/calculs-ses.json) vérifient les données numériques du corpus : équilibres, besoins de financement, dilution, élasticité, chiffre d'affaires, valeur ajoutée, croissance composée, taux, pouvoir d'achat, échanges et mobilité. Le typecheck complet et le lint ciblé terminent sans erreur.

La [référence Éduscol SES](https://eduscol.education.gouv.fr/5838/programmes-et-ressources-en-sciences-economiques-et-sociales-voie-gt), consultée le 4 décembre, est un repère de programme, pas une validation des énoncés. La banque ne couvre pas encore intégralement tous les thèmes, notamment de science politique ; ces dix chapitres et leurs exercices ne justifient pas un score global de 9/10.

## Actualisation du 4 décembre — SVT et compatibilité

Le bilan courant est de **1 554 exercices, 77 chapitres à dix, 250 sous dix et 1 716 activités manquantes**. Les **69 ajouts SVT** complètent les dix chapitres : cellules, biodiversité, ADN, climats passés, réplication/mitose, immunité adaptative, enzymes, photosynthèse, méiose et évolution. Les activités mobilisent mesures, schémas décrits, contrôles expérimentaux, modèles, interprétation de données et limites de conclusion. Toutes les valeurs de simulation sont annoncées comme telles ; aucune série fictive n'est attribuée à une étude réelle.

Les [échecs initiaux](preuves/pedagogie-svt-avant.txt) puis [le complément encore insuffisant](preuves/pedagogie-svt-complement-avant.txt) précèdent les [neuf tests ciblés réussis](preuves/pedagogie-svt-complet-apres.txt). Les [onze recalculs exécutés](preuves/calculs-svt.json) vérifient notamment échelle microscopique, rapport surface/volume, capture-recapture, complémentarité orientée de l'ADN, datation, cinétique, flux nets, probabilités de fécondation et fréquences alléliques. Cela ne certifie pas tous les raisonnements ni la qualité en classe.

La [référence Éduscol SVT GT](https://eduscol.education.gouv.fr/5835/programmes-et-ressources-en-sciences-de-la-vie-et-de-la-terre-voie-gt), consultée le 4 décembre, distingue la seconde GT de la spécialité de première/terminale générale. Ce lot approfondit les chapitres existants ; il ne revendique ni la couverture intégrale du programme, notamment géologique, ni son extension automatique à toutes les séries technologiques.

La CI sur `2b2085c` a exécuté **12 309 tests unitaires, dont deux échecs** dus à l'identité mémoire exigée par les anciens tests anglais. Ces deux assertions comparent maintenant **la leçon entière et chaque exercice d'origine dans son ordre**, comme les autres lots enrichis ; elles ne réduisent aucun seuil. Les [six contrôles de compatibilité rejoués](preuves/pedagogie-anglais-compatibilite.txt) passent, ainsi que l'empreinte globale des contenus historiques. La suite complète doit être confirmée sur le prochain SHA.

## Actualisation du 4 décembre — anglais

Après le français, **69 activités originales d'anglais** portent le catalogue à **1 485 exercices, 67 chapitres à dix, 260 sous dix et 1 785 activités encore manquantes**. Les dix chapitres d'anglais atteignent chacun dix activités : compréhension, présentation technique, argumentation, passif, discours indirect, present perfect, conditionnels, modaux, relatives et synthèse/reformulation.

Les mini-documents et situations sont originaux. Les activités comprennent lecture critique de notices, inférences, analyse de données de test, rédaction, changement de point de vue, diagnostics d'erreur, choix de registre et comparaison de sens. Les corrections distinguent règles usuelles et choix contextuels ; les réponses ouvertes sont des exemples recevables, pas des formulations uniques imposées.

Le [test avant](preuves/pedagogie-anglais-avant.txt) constate le manque ; [25 tests ciblés après](preuves/pedagogie-anglais-apres.txt) vérifient le seuil, les trois difficultés, les familles d'activités, les liens aux leçons, les QCM et la préservation des contenus historiques, ainsi que les filtres par voie et matière. Typecheck complet et lint ciblé réussissent. Aucune modification du schéma public ni des identifiants historiques.

La [référence Éduscol langues GT](https://eduscol.education.gouv.fr/5811/programmes-et-ressources-en-langues-vivantes-voie-gt), consultée le 4 décembre, distingue des objectifs linguistiques et culturels, avec des programmes étrangers applicables à tous les niveaux du lycée à la rentrée 2026-2027. Ce lot renforce l'entraînement linguistique en contexte ; **il ne constitue pas un parcours complet des axes culturels, de compréhension orale ou d'interaction**, ni une certification de niveau CECRL. Ces lacunes restent ouvertes.

## Actualisation du 4 décembre — français

Le catalogue actuel compte **327 chapitres, 1 416 exercices, 57 chapitres à dix activités**. Il reste **270 chapitres sous dix et 1 854 activités manquantes**. Ce bilan remplace les compteurs historiques ci-dessous ; il inclut les 181 activités d'histoire, géographie et NSI déjà présentes à la reprise `1d950ec` et les **69 nouvelles activités de français**.

Les dix chapitres de français proposent désormais dix activités chacun : argumentation, commentaire, roman, poésie, figures de style, théâtre, dissertation, explication orale, presse et subordination. Les activités couvrent notamment vérification des preuves, réécriture, analyse de perspectives narratives, choix de mise en scène, interprétations concurrentes, construction d'un raisonnement et analyse grammaticale. Elles ne sont pas obtenues par variation d'un gabarit. Les courts textes sont originaux ; aucune citation d'auteur n'est inventée. Les corrigés de rédaction proposent des exemples motivés et acceptent plusieurs lectures quand le texte le permet.

La dissertation de première est désormais réservée à la voie générale, conformément à la distinction des épreuves sur [Éduscol français GT](https://eduscol.education.gouv.fr/5793/programmes-et-ressources-en-francais-voie-gt), consulté le 4 décembre. Ce changement de métadonnée ne modifie ni son identifiant ni sa leçon. Il ne prétend pas ajouter un parcours complet de contraction/essai technologique, qui reste à développer.

La régression commence par deux échecs réels : seuil insuffisant et dissertation attribuée à toutes les voies ([avant](preuves/pedagogie-francais-avant.txt)). Après correction, les six tests ciblés passent, dont les empreintes des **327 leçons et 1 028 exercices historiques** ([après](preuves/pedagogie-francais-apres.txt)). Les activités nouvelles ont des identifiants stables, une partie existante, au moins quatre familles d'activités par chapitre, les trois difficultés, un indice et un corrigé. Typecheck complet et lint ciblé terminent avec code 0. Ces vérifications ne remplacent pas une relecture disciplinaire indépendante et ne démontrent pas un niveau global de 9/10.

## État quantifié et décision

Le catalogue conserve les **327 chapitres et les 1 028 exercices** du SHA `90b59473b2c1e2ff9cf36b28369d241b1d19eae9`. Le lot ajoute **138 activités originales**, soit **1 166 exercices**. Les dix chapitres de mathématiques et les dix de physique-chimie proposent désormais chacun dix exercices. Chaque chapitre du catalogue possède les trois difficultés.

**L'objectif global n'est pas atteint : 307 chapitres restent sous dix exercices, et 2 104 activités manquent encore au seuil quantitatif.** Ces manques ne sont pas comblés par des variantes numériques ou par des questions génériques appliquées au titre. La différence pédagogique et l'exhaustivité ne se déduisent pas d'un compteur. Une validation par des enseignants de chaque discipline reste nécessaire.

La mesure provient de `node --conditions=react-server scripts/recette-finale/objectif-exercices.mjs` : [rapport détaillé](preuves/objectif-exercices.json), [table par matière](preuves/objectif-exercices.md). Le rapport donne, pour chaque chapitre, le nombre d'activités, les trois difficultés, les liens vers les parties et les activités manquantes.

## Activités effectivement ajoutées

Les textes sont saisis dans `src/lib/banque-exercices-maths.ts` et `src/lib/banque-exercices-physique.ts`. Chaque activité possède un énoncé autonome, un indice et un corrigé rédigé pour le problème. L'assemblage ne dérive que son identifiant et sa rubrique ; il ne génère ni question, ni calcul, ni corrigé.

| Chapitre | Exercices avant → après | Capacités ajoutées, au-delà d'une substitution de nombres |
|---|---:|---|
| Proportions | 3 → 10 | ensemble de référence, diagramme circulaire, retrouver le total, pondération de groupes, proportion de proportion, points de pourcentage, représentativité |
| Trigonométrie | 3 → 10 | croquis et changement d'angle, fonction réciproque, retrouver l'hypoténuse, pente en pourcentage, modélisation d'une échelle, cohérence des mesures |
| Second degré | 3 → 10 | signe du sommet, symétrie, compléter le carré, racines, domaine restreint, optimisation d'aire, inéquation |
| Suites | 3 → 10 | raisons et signes, modélisation additive, décroissance multiplicative, comparaison des modèles, récurrence, limite d'extrapolation |
| Fonctions affines | 3 → 10 | axes et antécédents, proportionnalité, deux points non nuls, tracé, comparaison de tarifs, impossibilité d'une droite verticale comme graphe |
| Statistiques | 3 → 10 | tri, dispersion, moyenne pondérée, médiane paire avec convention explicite, réunion de groupes, sensibilité aux valeurs extrêmes, construction de contre-exemples |
| Suites arithmétiques | 3 → 10 | raison négative, rang initial, déduire une raison, seuil entier, trace de boucle, cumul et fin de validité d'un stock |
| Dérivation | 3 → 10 | unités, lecture graphique, limite d'un taux, tangente, cas affine, moyenne et instantanée, erreur d'approximation locale |
| Probabilités conditionnelles | 3 → 10 | condition de définition, complément, chemins et probabilité totale, inversion du conditionnement, indépendance, taux de défaut et tirage sans remise |
| Exponentielle | 4 → 10 | positivité, contre-exemple à une fausse identité, quotient, monotonie d'une composée, seuil continu/discret et décroissance continue |
| Loi d'Ohm | 3 → 10 | conversions, caractéristique graphique, résistance ou courant inconnu, proportionnalité, domaine de validité, signes algébriques |
| Puissance et énergie | 3 → 10 | dimensions, joule/kWh, durée, régimes successifs, coût explicitement fictif, veille, encadrement pour puissance variable |
| Période et fréquence | 3 → 10 | intervalles entre sommets, tours/minute, divisions temporelles, nombre de périodes, amplitude/efficace, répétition non établie, comparaison de fréquences |
| Quantité de matière et dilution | 3 → 10 | volumes et unités, masse molaire, prélèvement, facteurs successifs, mélange pondéré, conservation de la quantité transférée |
| Loi des nœuds | 3 → 10 | charge conservée, convention de signe, plusieurs entrées, unités mixtes, deux nœuds, tolérances, problème sous-déterminé |
| Tension sinusoïdale | 3 → 10 | crête à crête, demi-période, expression temporelle, oscillogramme, moyenne/efficace, décalage continu et effet thermique |
| Titrage | 4 → 10 | quantités/concentrations, différence de lectures de burette, stœchiométrie, dilution avant dosage, dépassement et sensibilité à une mesure |
| Ondes | 3 → 10 | matière/perturbation, directions, retard, changement de milieu, aller-retour d'un écho, phase et encadrement de célérité |
| Optique | 3 → 10 | rayons et construction, image réelle/virtuelle, conjugaison orientée, grandissement, objet au foyer, loupe et contrôle du signe |
| Acide-base | 3 → 10 | couples à un proton, charges, rapport des concentrations, pH non entier, dilution sous hypothèses, température et mélange de solutions |

Les nouveaux exercices incluent du calcul, de la rédaction, des constructions graphiques demandées dans l'énoncé, des diagnostics d'erreur, des contre-exemples et de la modélisation. Ils ne constituent pas une validation du niveau de difficulté par un enseignant. Les anciens QCM sont conservés sans changement.

## Préservation, tests et compatibilité

`tests/fixtures/banque-90b5947.json` a été extrait du catalogue initial avant l'enrichissement. Il contient les identifiants historiques et des empreintes SHA-256, sans recopier les cours ni les corrigés. Le test vérifie les **327 leçons intégrales hors liste d'exercices** et le contenu complet de chaque activité historique : aucun ancien identifiant, énoncé, indice, choix, réponse ou corrigé ne peut disparaître ou changer silencieusement.

Les tests de profondeur commencent par constater le manque : mathématiques `maths-proportion : 3/10`, puis physique-chimie `pc-puissance : 3/10` ([échec physique conservé](preuves/pedagogie-pc-avant.txt)). Après enrichissement, ils vérifient le seuil de dix, les trois difficultés, l'unicité textuelle, le rattachement à une vraie partie, les indices et les corrections ; les QCM historiques gardent leurs contraintes.

Les anciens lots éditoriaux restent inchangés. Quatre tests qui exigeaient l'identité mémoire entre un lot brut et la vue enrichie comparent désormais **la leçon entière et toutes les activités initiales dans leur ordre exact**. Aucun seuil de qualité, nombre historique ni contrôle d'accès n'est diminué. La préservation cryptographique complète est vérifiée en plus.

Les consommateurs utilisent toujours `PARCOURS_BANQUE`, `parcoursPourRessource` et les mêmes types TypeScript. Le plugin #103 peut lire directement les nouvelles activités par cette couche commune ; aucune copie du catalogue, nouvelle base ou modification de sa branche n'est introduite. Le branchement effectif et la recette du plugin restent du ressort de #103.

Les résultats effectivement exécutés sont conservés dans [tests mathématiques ciblés](preuves/pedagogie-maths-apres.txt), [tests catalogue et recherche](preuves/pedagogie-catalogue-apres.txt) et [lot final](preuves/pedagogie-enrichissement-final.txt). Leur portée est automatisée et locale ; ils ne constituent pas une validation disciplinaire indépendante.

Le lot final de sept fichiers a terminé avec **51 tests réussis, zéro échec, zéro ignoré**. Le contrôle complémentaire `node --conditions=react-server scripts/recette-finale/calculs-editoriaux.mjs` a effectué **19 recalculs indépendants** sur les nouvelles corrections : trigonométrie inverse, pondération, récurrence additive, conditionnement, exponentielle, unités électriques, énergie, dilution, valeur efficace décalée, stœchiométrie, écho, conjugaison et pH. Le script contrôle aussi les données numériques présentes dans les énoncés ; [les entrées, calculs et valeurs vérifiées sont conservés](preuves/calculs-editoriaux.json). Cet échantillon ne certifie pas tous les raisonnements.

Le jeu de recherche historique a été rejoué après les 138 ajouts : **20/20 top-1, 20/20 top-3 et 10/10 refus**, avec zéro objectif trop court ([rapport régénéré](preuves/banque.json)). Aucun mot-clé ni réglage du moteur n'a été changé dans ce lot. Ce jeu restreint ne représente pas les formulations de tous les utilisateurs.

## Programmes : références consultées et lacunes

Consultation des sources primaires le **3 décembre 2026** :

- [Éduscol — mathématiques GT](https://eduscol.education.gouv.fr/5817/programmes-et-ressources-en-mathematiques-voie-gt) : entrée progressive des nouveaux programmes en seconde/première en 2026-2027, puis en terminale en 2027-2028. Le lot travaille des notions identifiées ; il ne certifie pas l'alignement intégral de chaque fiche avec chaque programme nouvellement applicable.
- [Éduscol — physique-chimie GT](https://eduscol.education.gouv.fr/5829/programmes-et-ressources-en-physique-chimie-voie-gt) : les programmes de seconde GT et de spécialité générale sont distincts des spécialités technologiques. La page renvoie aux séries concernées ; la présence d'électricité ne suffit pas à certifier leur couverture.
- [Ministère — voie technologique](https://www.education.gouv.fr/reussir-au-lycee/la-voie-technologique-au-lycee-7574) : les huit séries doivent être distinguées. STHR a une seconde spécifique ; STAV relève de l'enseignement agricole. Une étiquette générique « technologique » ne signifie pas que les enseignements spécifiques de toutes les séries sont couverts.

Le détail historique des 32 matières et des niveaux reste dans [la matrice pédagogique](MATRICE-PEDAGOGIQUE.md). Les lacunes de seconde, les contenus transversaux et les séries insuffisamment représentées y restent ouverts. **La voie professionnelle n'a pas de corpus spécifique validé dans ce catalogue**, et les spécialités propres à STD2A, STL, ST2S, S2TMD, STHR et STAV ne sont pas couvertes par un parcours complet. L'ensemble des filières du lycée n'est donc pas couvert. Les tentatives d'ouverture des URL Éduscol consacrées à la voie professionnelle n'ont pas fourni de contenu dans l'outil ; aucune vérification de leur programme n'est revendiquée.

La note de richesse pédagogique ne peut pas atteindre 9/10 tant que ces lacunes et le manque de profondeur des 307 chapitres restent ouverts. Une grille prudente donne **4/10** : préservation et accessibilité des contenus 2/2 ; profondeur de toutes les disciplines 0,5/3 ; variété et correction contrôlée localement 1/2 ; couverture par filière et niveau 0,5/2 ; relecture indépendante 0/1. Cette note explicite les preuves et limites, sans attribuer une validation professorale inexistante.

## Travail encore essentiel

Rédiger et relire les activités manquantes chapitre par chapitre ; compléter les programmes par niveau et filière ; vérifier les langues et les raisonnements avec des spécialistes ; éprouver les corrections et les niveaux en classe. La simple absence de doublons textuels ne suffit pas à établir que deux exercices mobilisent des compétences différentes. La clôture de #102 reste conditionnée à ces éléments ainsi qu'à la recette connectée conduite séparément.
