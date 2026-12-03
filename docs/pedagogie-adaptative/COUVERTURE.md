# Couverture et qualité pédagogique

## Inventaire exécuté

| Mesure | Départ #102 vérifié | Après ce lot |
|---|---:|---:|
| Chapitres | 327 | 327 |
| Matières déclarables | 32 | 32 |
| Exercices | 1 347 | 1 416 |
| Chapitres à au moins dix exercices | 47 | 57 |
| Activités manquantes au seuil de dix partout | 1 923 | 1 854 |

Le bilan ancien de 1 166 exercices ne décrivait plus la tête de départ. Les dix chapitres de SVT reçoivent 69 activités rédigées séparément : observation, mesures, expériences, lecture de courbes/données fictives, raisonnement et critique de conclusions. Chaque chapitre atteint dix exercices et trois difficultés. Six recalculs indépendants sont automatisés. Les trois tests de banque contrôlent aussi parties, unicité et préservation cryptographique du socle.

[Inventaire détaillé JSON](preuves/couverture.json) · [Tableau des 32 matières](preuves/couverture-tableau.md). Les niveaux, voies, séries et références institutionnelles restent ceux des fiches préservées. Une liste de sources ne vaut pas vérification récente de tous les liens ni certification des programmes.

**270 chapitres restent sous dix exercices. La demande de dix activités variées partout n'est pas satisfaite.** Aucun ajout de variantes mécaniques n'a été utilisé pour masquer cette lacune. La conformité exhaustive par filière et la relecture indépendante des 32 matières restent ouvertes.

## Recherche : corpus avant optimisation

`tests/fixtures/pedagogie-adaptative/{recherche,refus}.tsv` contient 200 requêtes distinctes, annotées avant l'optimisation et figées dans le commit `f0d19cc`. Le test protège l'empreinte du corpus positif. Les réponses attendues utilisent des IDs réels.

| Mesure | Avant | Après |
|---|---:|---:|
| Top-1, cas répondables | 135/160 = 84,375 % | 149/160 = 93,125 % |
| Top-3, cas répondables | 136/160 = 85 % | 154/160 = 96,25 % |
| Refus attendus | 40/40 | 40/40 |
| Requêtes avec résultat hors matière | 0/200 | 0/200 |

Les cibles 90/95 sont atteintes sur ce corpus. Les formulations couvrent fautes, accents, sigles, grec/chinois, voies/niveaux incompatibles et demandes hors sujet. Les changements sont des règles lexicales générales appliquées aux documents et questions, sans liste d'IDs favorisés. Le corpus a ensuite servi à l'itération : **il ne constitue pas un test externe resté aveugle après optimisation**.

[Avant](preuves/recherche-avant.json), [intermédiaire](preuves/recherche-intermediaire.json), [après avec toutes les erreurs](preuves/recherche-apres.json). Onze cas restent incorrects en top-1, dont six hors top-3. Exemples : baisse en pourcentage, interface portuaire, inactivité en SES, comparatif italien. Les requêtes ambiguës sont conservées avec leurs annotations initiales, sans correction opportuniste du résultat attendu.

## Relecture à poursuivre

- Vérifier chaque nouvel exercice SVT avec un enseignant de la discipline ; aucune validation professorale n'est revendiquée.
- Vérifier portée des modèles : cellule sphérique, assortiment indépendant, bilan photosynthétique simplifié, proxy climatique et incertitude.
- Compléter les 1 854 activités restantes par capacités distinctes, avec énoncés, indices et corrections originaux.
- Établir une seconde évaluation de recherche indépendante après gel des règles.
- Vérifier programme, niveau et références institutionnelles par matière avant certification d'exhaustivité.

Aucune note 9/10 de richesse pédagogique n'est attribuée.
