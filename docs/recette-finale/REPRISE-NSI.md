# Enrichissement NSI — mission #102

Le module `src/lib/banque-exercices-nsi.ts` ajoute **66 problèmes originaux** aux dix chapitres existants, qui proposent désormais chacun dix exercices et trois difficultés. Les anciens textes, identifiants, QCM et corrigés restent inchangés. L'assemblage est effectué dans `PARCOURS_BANQUE` ; tous les consommateurs de cette source lisent le même contenu.

| Chapitre | Ajouts | Capacités distinctes mobilisées |
|---|---:|---|
| Algorithmique | 7 | affectations, branches indépendantes, échange, maximum négatif, première occurrence, invariant, spécification des valeurs distinctes |
| Structures | 7 | mutation, clés, alias/copie, histogramme, compréhension filtrée, fusion additive, conception d'identifiants |
| Boucles et tests | 7 | pas de range, boucle vide, filtre avec zéro, seuil, neutre multiplicatif, coût de boucles imbriquées, contrat et cas limites |
| SQL et relations | 7 | clé étrangère, projection/filtre, jointure exacte, distinct, agrégation/HAVING, atomicité, absence et NULL |
| Graphes | 4 | orientation, composantes, reconstruction par parents BFS, matrice et comptage d'arêtes |
| Récursivité | 6 | pile des appels, cas de base, somme de liste, variant d'Euclide, appels redondants, terminaison de dichotomie |
| Tri | 7 | comparaison sélection/insertion, stabilité, comparaisons, décalage, clé, contre-exemple à un passage unique, coût de préparation |
| Représentation | 7 | capacité, poids et décalage, codage négatif, extension du signe, retenue, dépassement signé, asymétrie de plage |
| Arbres | 7 | taille/feuilles/hauteur, chaîne, parcours suffixe, recherche ABR, expression parenthésée, formule de taille, borne de remplissage |
| Processus | 7 | états, tourniquet, mise à jour perdue, libération après exception, attente circulaire, famine, parallélisme et goulot d'étranglement |

Ces activités demandent des traces, du code, des justifications, des constructions et des contre-exemples. Aucun énoncé n'est fabriqué en remplaçant seulement des nombres ou le titre du chapitre. Les données sont fictives ; il n'est pas demandé de saisir des informations scolaires personnelles.

## Vérification

Le test de profondeur a d'abord échoué sur `nsi-algorithmique : 3/10` ([trace rouge](preuves/reprise/nsi-avant.txt)), puis réussi après l'ajout ([trace verte](preuves/reprise/nsi-apres.txt)). Les douze tests ciblés de profondeur, cycle terminal, recherche, niveaux et accès sont réussis ([rapport](preuves/reprise/nsi-regressions.txt)). Les anciennes assertions d'identité mémoire du lot brut sont remplacées par une égalité de **tous les champs de leçon et de chaque ancien exercice dans son ordre**, avec un seuil renforcé à dix sur les chapitres enrichis. La fixture générale `banque-90b5947.json` continue à protéger l'intégralité des contenus initiaux.

`scripts/recette-finale/algorithmes-nsi.py` exécute des exemples en **Python réel**, ainsi que des requêtes et une contrainte de clé étrangère dans SQLite. Son lanceur Node lui transmet les exercices du catalogue courant ; chaque contrôle relie le résultat calculé à un identifiant et à un fragment de sa correction. Il éprouve aussi BFS, arbres et ordonnancement. Le workflow publie les résultats bruts. **La présence du script n'est pas une preuve de réussite : le rapport de CI et le code de sortie doivent être relus.** SQL standard sur SQLite ne certifie pas les politiques PostgreSQL d'AvecStudy.

Le jeu historique de recherche rejoué sur le catalogue à 1 347 exercices conserve 20/20 top-1, 20/20 top-3 et 10/10 refus ; aucun réglage du moteur n'est modifié dans ce lot. Ce petit corpus ne valide pas toutes les formulations possibles.

## Programmes et limites

La [page institutionnelle Éduscol NSI](https://eduscol.education.gouv.fr/5823/programmes-et-ressources-en-numerique-et-sciences-informatiques-voie-g), consultée le 3 décembre 2026, distingue les programmes de première et terminale générales et renvoie notamment aux données, algorithmes, arbres, graphes, récursivité et systèmes. Cette référence ne constitue pas une homologation des activités rédigées.

Le lot approfondit les chapitres existants ; il ne prétend pas ajouter tous les thèmes manquants de NSI, ni un programme de seconde ou une spécialité technologique. La difficulté et la qualité des raisonnements nécessitent encore une relecture disciplinaire indépendante. Le seuil de dix et les tests automatisés ne suffisent pas à certifier 9/10 en pédagogie ou l'ensemble des filières du lycée.
