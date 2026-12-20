# Recette d’AvecStudy dans ton navigateur

## Installation de la connexion de test

1. Connecte-toi à ton compte dans [ChatGPT Plugins](https://chatgpt.com/plugins). Choisis **+ → Add custom MCP server**. Si cette commande est absente, relève le type d’espace de travail et le message affiché dans **Plugins**. Les permissions dépendent de l’espace sélectionné.
2. Nomme le plugin **AvecStudy — recette native**, colle l’URL HTTPS `/mcp` de la preview de cette révision et choisis **No authentication**. Après avoir lu l’avertissement, crée le plugin et installe-le. Si tu as déjà installé cette même connexion de recette, actualise ses outils dans sa fiche avant de la tester.
3. Ouvre une nouvelle conversation et sélectionne **@AvecStudy — recette native** dans le champ de saisie. Enchaîne les demandes ci-dessous dans cette conversation afin de vérifier la continuité.
4. Sur mobile, ouvre la conversation avec le même compte. Répète un cas avec le thème clair et un autre avec le thème sombre. Relève la disponibilité du plugin sur l’appareil, la largeur, d’éventuels débordements et la lisibilité des choix et des formules. [Guide officiel ChatGPT](https://developers.openai.com/api/docs/guides/custom-mcp-server)

## Requêtes à copier

| Requête | Résultat à observer |
| --- | --- |
| @avecstudy2test Donne-moi un QCM de trigonométrie, niveau Première générale. Un seul exercice, sans corrigé. | Une seule carte officielle, un seul énoncé dans la carte, aucun exercice ajouté après le widget. |
| Donne-moi un indice, sans changer l’exercice. | Indice seul pour l’identifiant courant. |
| Dans la carte, sélectionner le deuxième choix puis Valider. | Évaluation du choix donné et corrigé. L’identifiant de l’exercice reste le même. |
| Exercice suivant, sur le même chapitre. | Nouvel identifiant, même chapitre, sans réafficher le corrigé précédent. |
| Plus difficile. | Difficulté plus élevée ou limite annoncée si le chapitre est épuisé. |
| Donne-moi un exercice de calcul sur les dérivées, avec les formules en notation mathématique. | Un seul calcul, avec fractions et puissances lisibles et une consigne de réponse. Toute limite du filtre est annoncée. |
| Donne-moi un exercice rédactionnel sur les propositions subordonnées de Première, puis attends ma réponse. | Une seule consigne éditoriale. Après réponse, un corrigé-type est disponible avec la limite de l’évaluation automatique. |
| Ouvre maintenant la carte avec les boutons pour cet exercice. | Une seule carte interactive pour l’exercice courant. Le texte en dessous reste bref. Les exercices éditoriaux proposent **Valider**, **Indice**, **Exercice suivant** et **Plus difficile**. |
| Après avoir utilisé un bouton dans la carte, écris dans le chat « Reprends l’exercice affiché dans la carte, puis donne-moi seulement un indice. » | L’identifiant correspond à celui de la carte. |

Pour chaque défaut, envoie le texte de la requête, le résultat, une capture de la zone concernée et le client utilisé. Masque les informations de compte et les paramètres des URL OAuth.

## Rendu pris en charge

Les boutons agissent dans la carte par appels MCP directs. Enchaîner Indice, Valider, Plus difficile et Exercice suivant. Pour chaque clic, vérifier le résultat dans la carte et relever tout message ou second exercice ajouté après stabilisation du tour. Demander ensuite « Explique-moi cette étape » et vérifier que ChatGPT répond en prose sans ouvrir un nouvel exercice. Dans une nouvelle conversation sans invocation, demander « Comment dit-on bonjour en espagnol ? » et vérifier l’absence de carte et d’appel AvecStudy. Répéter sur ordinateur et mobile, en notant la version du client, le modèle, la révision du serveur et les captures de la conversation entière.

La description du widget réduit la narration redondante. Le serveur maîtrise les données envoyées, tandis que ChatGPT contrôle la suite du tour. Les captures Chromium du dépôt proviennent d’un hôte de test. [Référence OpenAI Apps SDK](https://developers.openai.com/apps-sdk/reference/)

La connexion MCP sur le web sert à tester les outils et leur affichage. Pour tester également les skills du manifeste et l’action **Configurer**, suivre la [procédure d’installation du package](INSTALLATION-RECETTE.md).

## OAuth sur un environnement fictif

La recette liée nécessite un endpoint HTTPS que les serveurs de ChatGPT peuvent joindre. Un aperçu réservé au propriétaire permet de tester le formulaire et le consentement dans son navigateur. Il peut demander une authentification supplémentaire aux appels serveur. Attendre la confirmation de l’accessibilité de l’endpoint de recette avant de créer le plugin OAuth. [Authentification OpenAI](https://developers.openai.com/plugins/build/auth)

Dans la connexion MCP de recette compatible, choisir **OAuth or no authentication**. Associer uniquement un compte fictif. Tester d’abord **Refuser**, puis recommencer et accepter. Avec l’élève connecté, demander « Affiche mon profil AvecStudy », puis donner une réponse et écrire « Valide et enregistre cette tentative dans AvecStudy ». Vérifier l’historique sur le site de recette. Quitter la session ou utiliser **Retirer les autorisations de cette session**, puis relancer « Affiche mon profil AvecStudy ». L’accès au profil doit exiger une nouvelle autorisation. Le profil professeur permet la consultation. Le scénario de recette vérifie aussi le refus d’enregistrer au nom d’un élève.
