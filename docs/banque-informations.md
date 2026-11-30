# Banque d'informations — parcours pédagogiques

## Objectif

Une banque est associée à un **enseignement**, jamais à un simple compte « professeur » :

`matière` + `classe` → `voie / série` + `niveau` → ressources correspondantes.

Exemple : **Histoire-géographie + Première STI2D** consulte les ressources **d'histoire-géographie de première technologique**. Elle n'ouvre pas le français, même si d'autres professeurs enseignent le français dans la même classe.

## Priorités de données

1. **Cours réellement attribués**, renvoyés par `mes_cours` sous le jeton connecté : seuls `enseigne=true` sont retenus pour un professeur.
2. **Souhaits indiqués à l'inscription** : préparent l'interface tant qu'une classe n'a pas été créée, à condition que la matière figure parmi les déclarations vérifiées en base.
3. **Matières déclarées sans classe** : affichent les ressources publiques de la discipline avec leur niveau et leur voie explicites ; le site ne devine jamais le niveau d'enseignement.

Les souhaits d'inscription ne donnent aucun accès aux documents, aux élèves ni aux cours privés. Les documents du professeur proviennent de requêtes déjà soumises à RLS et sont filtrés selon le cours réellement attribué. L'identifiant `selection` dans l'URL est comparé aux seuls enseignements calculés côté serveur : il ne permet pas de choisir librement une matière non enseignée.

Une classe nommée `STI2D2` ne suffit pas à déduire « seconde », « première » ou « terminale ». La banque permet alors de distinguer les fiches **Première technologique** et **Terminale technologique** dans la même vue. Les libellés `1STI2D2` et `TSTI2D2` permettent en revanche de filtrer par niveau.

## Écrans

- **Professeur** : `/app/prof/banque`. Sélectionner un enseignement, rechercher une notion (par exemple « port Rotterdam »), consulter une leçon et ses exercices, retrouver ses séances publiées, préparer un nouveau devoir.
- **Élève** : `/app/banque`. Lecture des chapitres liés exclusivement à ses cours, onglets « La leçon » et « Exercices », indices et corrections détaillées. La saisie dans la banque reste locale, sans fausse note enregistrée.
- **Chapitre détaillé** : `/app/banque/chapitres/[id]` (élève) et `/app/prof/banque/chapitres/[id]` (professeur). L'autorisation est revérifiée côté serveur : il ne suffit pas de deviner l'identifiant d'une fiche pour y accéder dans une autre matière.
- **Séance publiée par le professeur** : lorsqu'un titre, un chapitre ou une notion correspond à un chapitre éditorial de la même matière et du même niveau, des liens vers la leçon et les exercices complémentaires sont proposés automatiquement dans les onglets cours et exercices. L'absence d'exercice du professeur ne mène plus à une impasse.
- **Création de devoir** : depuis un chapitre détaillé, le professeur peut ouvrir « Préparer un devoir sur ce chapitre ». Son cours est présélectionné, le titre et la consigne sont proposés (mais modifiables) et le chapitre reste associé au devoir en base, dans `assignments.instructions.banque_id`. Le professeur peut également choisir un chapitre dans son formulaire de devoir habituel.
- **Devoir vu par l'élève** : une fois publié, le devoir affiche « Pour réussir ce devoir », avec accès direct à la leçon et aux exercices corrigés du chapitre choisi. Les réponses d'entraînement dans la banque ne sont pas assimilées à une copie rendue.
- **Inscription** : aperçu de la future banque à partir de la matière et de la classe saisies.
- **Mes classes** : raccourci direct vers la banque de chaque enseignement.

Les anciens ateliers sont conservés à leurs adresses ; aucun contenu existant n'est supprimé.

## Référentiel et cohérence leçon ↔ exercices

Le référentiel `src/lib/banque-informations.ts` définit l'index disciplinaire, le programme, le niveau et les références. `src/lib/banque-parcours.ts` ajoute des **chapitres éditoriaux structurés**. Un chapitre contient : objectifs, parties de cours, lexique, mots-clés indexés et exercices classés (découverte, application, approfondissement). Chaque exercice porte un `partieId` vers la partie précise à relire ainsi qu'un indice et une correction. Le chapitre Rotterdam comporte **quatre parties et six exercices**. Des parcours complets existent aussi pour la Révolution française en première technologique, la métropolisation, les totalitarismes et la Seconde Guerre mondiale, l'intégration inégale des territoires à la mondialisation, le PWM, le rendement et les pourcentages.

La recherche indexe aussi les définitions, paragraphes, objectifs et énoncés : « hinterland port » retrouve Rotterdam, pas une fiche d'une autre discipline. Les résultats correspondant au titre sont prioritaires. Les autres fiches du référentiel restent honnêtement présentées comme **fiches de repères avec une question corrigée**, sans fausse promesse de chapitre complet.

Les leçons et exercices éditoriaux sont des contenus **AvecStudy**, qui renvoient à des programmes officiels de référence ; ils ne sont ni extraits verbatim des manuels ni rédigés par les professeurs. Les exercices des séances et devoirs restent des publications de l'enseignant et sont visuellement séparés des compléments de la banque.

## Parcours vérifiable : Rotterdam

1. Une personne enregistrée comme **professeur d'histoire-géographie** ouvre la banque de la classe **1STI2D2**. Elle n'a pas accès à une banque de français inventée par URL.
2. Recherche « Rotterdam » → chapitre **Rotterdam : un grand port au cœur de la mondialisation**.
3. Consultation des quatre parties de leçon et des six exercices corrigés, eux-mêmes reliés à leur passage de leçon.
4. Clic sur **Préparer un devoir sur ce chapitre** → formulaire réel de publication. Les informations du chapitre sont suggérées, la remise est par défaut « rien à rendre » pour un entraînement autocorrigé ; le professeur reste libre de modifier la remise ou de demander une copie.
5. Publication du devoir dans ce cours → le chapitre associé est enregistré dans les instructions du devoir, sous une clé `banque_id`. Le serveur refuse le même identifiant de chapitre pour un professeur de maths ou de terminale STI2D.
6. Dans **À faire**, les élèves de ce cours voient la consigne réelle et un encadré « Pour réussir ce devoir » avec deux actions : **Lire la leçon** puis **Faire les exercices**. Les réponses dans la banque sont locales et les exercices du professeur restent distincts.
7. Pendant un exercice, l'élève peut demander un indice, comparer à la correction, puis revenir à la partie de leçon correspondante. Une remise papier ou fichier, si demandée par le professeur, continue d'utiliser le système de devoirs existant.

L'ensemble repose sur les affectations vérifiées et les règles RLS déjà présentes ; aucune migration de base de données n'est nécessaire pour stocker l'identifiant de la fiche dans le JSON d'instructions existant.

Ce changement **ne crée pas encore automatiquement des exercices inédits dans la base à chaque nouveau devoir**. Il suggère un parcours complet existant quand une correspondance fiable est trouvée, sans toucher aux devoirs ni publier à la place du professeur. Pour une couverture vraiment exhaustive, il reste à prévoir :

1. Référentiel versionné et relu pour chaque programme/niveau/matière, et import structuré des ressources libres de droits.
2. Rattacher en plus les exercices de la banque aux notions privées du cours et au suivi enseignant ; l'association persistée au chapitre éditorial est maintenant possible, même sans séance préalable.
3. Génération d'exercices de types variés ; vérification déterministe des calculs et barèmes explicites des réponses rédigées.
4. Prévisualisation et validation par le professeur avant publication au groupe ; suivi des versions et des sources.
5. Recherche unifiée entre les fiches de référence, les cours autorisés et les devoirs de l'élève.

Le routage personnalisé, des chapitres complets pilotes et les liens pédagogiques bidirectionnels sont implémentés. La banque **exhaustive** et la **génération automatique contrôlée** restent des développements distincts.

## Tests

`tests/unite/banque-informations.test.ts` vérifie les cas histoire/STI2D, niveaux 1re/terminale, classe `STI2D2` ambiguë, professeur multimatères, cours non attribué, recherche, Rotterdam et le rattachement séance ↔ chapitre avec isolement disciplinaire.
