# Algorithme déterministe

Version `adaptatif-1` dans `src/lib/revision/adaptatif.ts`. Pas de fournisseur IA, de clé supplémentaire, de note scolaire, de classement ou d'inférence sensible.

## Observations

Le moteur reçoit uniquement des tentatives enregistrées. Il déduplique les identifiants, ignore les dates futures/invalides et conserve jusqu'à huit réponses évaluées récentes par notion dans la fenêtre chargée. Une rédaction `correct = null` ne contribue ni aux erreurs ni à la maîtrise ; les abandons sans tentative n'ajoutent aucun événement.

La lecture de suggestions est bornée à 200 notions, 400 exercices et 400 tentatives récentes, côté serveur. La progression lit au maximum 500 tentatives et affiche cinq évaluées récentes par notion. Ces repères sont donc des **fenêtres récentes**, pas une certification exhaustive de l'historique. Une pagination par notion sera nécessaire pour les historiques très volumineux ; aucune absence ancienne n'est présentée comme un échec.

Les observations d'une ancienne version publiée ne pilotent pas le conseil de la nouvelle version. Une consolidation héritée n'empêche pas de découvrir un contenu modifié sans preuve récente. Les tentatives historiques restent conservées.

## Difficulté, récence et incertitude

Chaque observation reçoit un poids `2^(-âge_en_jours/30)`. Réussite sans aide : 1 ; avec aide : 0,5 ; erreur : 0. Le rapport pondéré est un repère interne, jamais une note affichée.

- Aucune réponse évaluée : découverte, incertitude « pas évalué ».
- Moins de quatre évaluées, un seul exercice ou dernière évaluation de plus de 30 jours : incertitude forte.
- Sinon : repère encore à confirmer, sans prétendre à une mesure scientifique validée.
- Dernière réponse incorrecte : difficulté inférieure, plancher 1, explication et exemple accessibles.
- Deux dernières évaluées réussies sans aide : difficulté supérieure à leur difficulté commune minimale, plafond 3.

Les activités sont ordonnées par écart à la difficulté conseillée, nombre d'essais et ID stable. Un exercice ne revient qu'une fois dans un plan ; une pause de 30 minutes évite sa répétition immédiate. Les notions sont entrelacées. Si le réservoir est épuisé, le plan raccourcit ; aucun exercice n'est inventé.

Les prérequis ayant au moins deux erreurs récentes sont nommés dans l'explication, sans interdire à l'élève de choisir une autre notion. Il s'agit de liens déclarés par le professeur, sans diagnostic automatique ni inférence psychologique.

## Échéances et priorité

Le calendrier de la base est conservé : réussite sans aide aux stades successifs, +1/+3/+7/+14/+30 jours ; erreur, retour au premier stade et +1 jour ; aide, maintien du stade et +1 jour. Les dates civiles utilisent Europe/Paris. Une notion consolidée revient lorsque son échéance est atteinte ; les rappels désactivés restent respectés.

La priorité V6 existante garde ses coefficients : urgence 0,40, fragilité récente 0,35, retard 0,15, objectif 0,10. Les raisons montrent les faits. L'élève choisit son objectif, peut arrêter/reprendre et couper les suggestions ; l'entraînement libre reste disponible. Les devoirs officiels restent séparés.

## Limites

Les seuils sont des paramètres produit testés, pas une validation scientifique de l'apprentissage. Les erreurs récurrentes sont comptées par notion, sans diagnostic de cause. Les catégories personnelles du carnet ne sont pas extrapolées. Le plan ne crée pas de nouveau contenu à la volée après chaque réponse ; il réutilise un réservoir publié et les mécanismes de reprise/réordonnancement existants.
