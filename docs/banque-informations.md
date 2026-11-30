# Banque d'informations — première version

## Objectif

Une banque est associée à un **enseignement**, jamais à un simple compte « professeur » :

`matière` + `classe` → `voie / série` + `niveau` → ressources correspondantes.

Exemple : **Histoire-géographie + Première STI2D** consulte les ressources **d'histoire-géographie de première technologique**. Elle n'ouvre pas le français, même si d'autres professeurs enseignent le français dans la même classe.

## Priorités de données

1. **Cours réellement attribués**, renvoyés par `mes_cours` sous le jeton connecté : seuls `enseigne=true` sont retenus pour un professeur.
2. **Souhaits indiqués à l'inscription** : préparent l'interface tant qu'une classe n'a pas été créée, à condition que la matière figure parmi les déclarations vérifiées en base.
3. **Matières déclarées sans classe** : orientent vers le choix d'une classe. Le site ne devine jamais la voie ou le niveau.

Les souhaits d'inscription ne donnent aucun accès aux documents, aux élèves ni aux cours privés. Les documents du professeur proviennent de requêtes déjà soumises à RLS et sont filtrés selon le cours réellement attribué. L'identifiant `selection` dans l'URL est comparé aux seuls enseignements calculés côté serveur : il ne permet pas de choisir librement une matière non enseignée.

Une classe nommée `STI2D2` ne suffit pas à déduire « seconde », « première » ou « terminale ». La banque permet alors de distinguer les fiches **Première technologique** et **Terminale technologique** dans la même vue. Les libellés `1STI2D2` et `TSTI2D2` permettent en revanche de filtrer par niveau.

## Écrans

- **Professeur** : `/app/prof/banque` (à la place de l'entrée « Ateliers » du menu). Sélectionner une classe, chercher une notion, consulter les repères/sources, retrouver ses séances publiées, préparer une nouvelle séance ou un devoir.
- **Élève** : `/app/banque` (à la place de l'onglet « Ateliers » dans « Cours »). Lecture des notions liées exclusivement à ses cours, et petites questions avec correction à déplier.
- **Inscription** : aperçu de la future banque à partir de la matière et de la classe saisies.
- **Mes classes** : raccourci direct vers la banque de chaque enseignement.

Les anciens ateliers sont conservés à leurs adresses ; aucun contenu existant n'est supprimé.

## Référentiel initial et limites

Les premières fiches sont de courts **repères éditoriaux originaux**, avec exercices d'amorçage et liens vers les pages de programmes et ressources officielles Éduscol. Elles ne constituent **pas** encore une base exhaustive et ne remplacent pas le cours du professeur.

Ce changement **ne génère pas automatiquement une leçon complète et des exercices à chaque nouveau devoir**. Il pose le rattachement fiable des enseignements à une banque, préalable à ce moteur. Pour la suite :

1. Référentiel versionné et relu pour chaque programme/niveau/matière, et import structuré des ressources libres de droits.
2. Liaison d'un devoir à ses notions et à des supports de classe, même lorsqu'aucune séance préalable n'a été créée.
3. Génération d'exercices de types variés ; vérification déterministe des calculs et barèmes explicites des réponses rédigées.
4. Prévisualisation et validation par le professeur avant publication au groupe ; suivi des versions et des sources.
5. Recherche unifiée entre les fiches de référence, les cours autorisés et les devoirs de l'élève.

Ce document évite de confondre le **routage pédagogique désormais implémenté** avec la **banque complète et le moteur de génération encore à produire**.

## Tests

`tests/unite/banque-informations.test.ts` vérifie les cas histoire/STI2D, niveaux 1re/terminale, classe `STI2D2` ambiguë, professeur multimatères, cours non attribué, recherche et autres matières.
