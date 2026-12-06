# Couverture et qualité pédagogique

## Inventaire exécuté

| Mesure | Socle #102 (`1d950ec`) | Première livraison (`f93df1e`) | Livraison complète |
|---|---:|---:|---:|
| Chapitres | 327 | 327 | 327 |
| Matières déclarables | 32 | 32 | 32 |
| Exercices corrigés | 1 347 | 1 416 | 3 270 |
| Chapitres à dix exercices | 47 | 57 | 327 |
| Activités manquantes | 1 923 | 1 854 | 0 |

Le bilan ancien de 1 166 exercices ne décrivait plus le socle réel. La livraison ajoute 69 activités SVT puis 1 854 activités aux 270 chapitres encore incomplets. Les textes sont saisis explicitement dans les lots `banque-complements-*.ts` : consigne, corrigé, indice et type. Le modèle commun ajoute les métadonnées et sélectionne uniquement le nombre manquant ; il ne fabrique aucune question depuis des mots-clés et ne duplique pas un exercice pour atteindre dix.

Les activités couvrent repérage, production, comparaison, calcul, protocole, diagnostic d'erreur, interprétation et critique des limites. Les trois niveaux sont présents dans chaque chapitre. Les données nécessaires sont dans chaque énoncé ; les situations et microtextes originaux ne sont pas attribués à des œuvres réelles. Les exercices rédigés ne deviennent pas des notes automatiques.

Les tests exigent dix activités par chapitre, trois niveaux, des liens vers les parties existantes, des énoncés/indices/corrigés substantiels et aucun énoncé ajouté identique à un autre. Vingt recalculs indépendants complètent les six de SVT. Les empreintes SHA-256 protègent intégralement les 327 fiches, 327 leçons et 1 347 exercices historiques. Deux anciens tests d'identité d'objet ont été adaptés à l'enrichissement : ils vérifient désormais le contenu historique complet, son préfixe exact et les dix activités finales ; leurs assertions de niveaux et de richesse restent actives.

[Inventaire JSON](preuves/couverture.json) · [Tableau des 32 matières](preuves/couverture-tableau.md).

## Recherche sur le corpus gelé

Les 200 requêtes de `tests/fixtures/pedagogie-adaptative/{recherche,refus}.tsv` ont été annotées avant optimisation et figées dans `f0d19cc`. Les IDs attendus et les annotations n'ont pas été changés pour améliorer les scores.

| Mesure | Avant | Livraison complète |
|---|---:|---:|
| Top-1 répondable | 135/160 = 84,375 % | 151/160 = 94,375 % |
| Top-3 répondable | 136/160 = 85 % | 156/160 = 97,5 % |
| Refus corrects | 40/40 | 40/40 |
| Résultats hors matière | 0/200 | 0/200 |

Les cibles 90/95 sont atteintes. [Avant](preuves/recherche-avant.json) · [Première livraison](preuves/recherche-apres.json) · [Final, erreurs incluses](preuves/recherche-final.json). Neuf erreurs top-1 restent publiées, dont quatre hors top-3. Le corpus contient synonymes, fautes, accents, niveaux/voies incompatibles, grec/chinois et sujets absents. Les règles sont générales, sans IDs favorisés. Ce corpus a servi à l'itération ; ce n'est pas une évaluation externe demeurée aveugle.

## Portée de la réception

Le seuil de richesse demandé est satisfait et vérifié par exécution. Les références, niveaux, voies et séries du socle sont conservés. Une référence institutionnelle ne constitue ni une validation officielle des corrigés ni une certification d'exhaustivité de chaque programme. Une relecture par des enseignants et des mesures d'usage réelles restent souhaitables ; elles ne sont pas inventées pour attribuer une note 9/10.
