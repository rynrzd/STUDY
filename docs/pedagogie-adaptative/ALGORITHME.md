# Algorithme déterministe

Version `adaptatif-1` dans `src/lib/revision/adaptatif.ts`. Pas de fournisseur IA, de clé supplémentaire, de note scolaire, de classement ou d'inférence sensible.

## Observations

Le moteur reçoit uniquement des tentatives enregistrées. Il déduplique les identifiants, ignore les dates futures/invalides et conserve jusqu'à huit réponses évaluées récentes par notion dans la fenêtre chargée. Une rédaction `correct = null` ne contribue ni aux erreurs ni à la maîtrise ; les abandons sans tentative n'ajoutent aucun événement.

Les métadonnées de notions, états et prérequis sont paginées par cent, côté serveur. Les activités utilisent un curseur d'identifiant stable via `pedagogie_activites` ; leur compteur et date du dernier essai sont exacts pour la version, même hors des huit observations. `pedagogie_observations` retourne séparément jusqu'à huit évaluées et huit non évaluées **par notion**, en lots d'au plus cinquante notions. Quatre appels indépendants au maximum sont parallélisés. Les réponses d'une notion rare ne disparaissent plus après des centaines d'essais ailleurs. La progression affiche cinq évaluées et au plus huit rédigées récentes, pas un total historique.

Une erreur ou la limite de protection de dix mille métadonnées renvoie un état indisponible plutôt qu'un faux catalogue complet. Aucune liste de tentatives complète n'est envoyée au navigateur. Les politiques RLS restent appliquées ; des métadonnées archivées masquées ne sont pas réexposées pour calculer un historique.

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

Au bilan, « Recommencer cette séance » crée un nouvel entraînement volontaire à partir d'une séance adaptative terminée appartenant à l'appelant. La base revalide les versions actuelles et les droits. Le geste possède une clé idempotente ; il ne remet pas les anciennes tentatives à zéro, ne falsifie pas la maîtrise et ne modifie aucun devoir officiel. La recette vérifie refus d'une source inconnue, zéro tentative créée avant réponse et conservation des deux tentatives initiales.

## Limites

Les seuils sont des paramètres produit testés, pas une validation scientifique de l'apprentissage. Les erreurs récurrentes sont comptées par notion, sans diagnostic de cause. Les catégories personnelles du carnet ne sont pas extrapolées. Le plan ne crée pas de nouveau contenu à la volée après chaque réponse ; il réutilise un réservoir publié et les mécanismes de reprise/réordonnancement existants.
