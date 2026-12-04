# Recette d’AvecStudy dans ton navigateur

## Installation de la connexion de test

1. Connecte-toi à ton compte dans [ChatGPT Plugins](https://chatgpt.com/plugins). Choisis **+ → Add custom MCP server**. Si cette commande est absente, relève le type d’espace de travail et le message affiché dans **Plugins**. Les permissions dépendent de l’espace sélectionné.
2. Nomme le plugin **AvecStudy — recette native**, colle l’URL HTTPS `/mcp` de la preview de cette révision et choisis **No authentication**. Après avoir lu l’avertissement, crée le plugin et installe-le. Si tu as déjà installé cette même connexion de recette, actualise ses outils dans sa fiche avant de la tester.
3. Ouvre une nouvelle conversation et sélectionne **@AvecStudy — recette native** dans le champ de saisie. Enchaîne les demandes ci-dessous dans cette conversation afin de vérifier la continuité.
4. Sur mobile, ouvre la conversation avec le même compte. Répète un cas avec le thème clair et un autre avec le thème sombre. Relève la disponibilité du plugin sur l’appareil, la largeur, d’éventuels débordements et la lisibilité des choix et des formules. [Guide officiel ChatGPT](https://developers.openai.com/api/docs/guides/custom-mcp-server)

## Requêtes à copier

| Requête | Résultat à observer |
| --- | --- |
| Donne-moi un QCM AvecStudy de trigonométrie, niveau Première générale. Un seul exercice, sans corrigé. | Un seul énoncé dans le chat et des choix numérotés. La première réponse n’ouvre aucune carte HTML. |
| Donne-moi un indice, sans changer l’exercice. | Indice seul pour l’identifiant courant. |
| Je choisis le deuxième choix. Valide ma réponse. | Évaluation du choix donné et corrigé. L’identifiant de l’exercice reste le même. |
| Exercice suivant, sur le même chapitre. | Nouvel identifiant, même chapitre, sans réafficher le corrigé précédent. |
| Plus difficile. | Difficulté plus élevée ou limite annoncée si le chapitre est épuisé. |
| Donne-moi un exercice de calcul sur les dérivées, avec les formules en notation mathématique. | Un seul calcul, avec fractions et puissances lisibles et une consigne de réponse. Toute limite du filtre est annoncée. |
| Donne-moi un exercice rédactionnel sur les propositions subordonnées de Première, puis attends ma réponse. | Une seule consigne éditoriale. Après réponse, un corrigé-type est disponible avec la limite de l’évaluation automatique. |
| Ouvre maintenant la carte avec les boutons pour cet exercice. | Une seule carte interactive pour l’exercice courant. Le texte en dessous reste bref. Les exercices éditoriaux proposent **Valider**, **Indice**, **Exercice suivant** et **Plus difficile**. |
| Après avoir utilisé un bouton dans la carte, écris dans le chat « Reprends l’exercice affiché dans la carte, puis donne-moi seulement un indice. » | L’identifiant correspond à celui de la carte. |

Pour chaque défaut, envoie le texte de la requête, le résultat, une capture de la zone concernée et le client utilisé. Masque les informations de compte et les paramètres des URL OAuth.

## Rendu pris en charge

Le texte conversationnel natif est la présentation par défaut. ChatGPT en gère le thème et le rendu des formules. Les quatre actions sont alors des commandes de conversation. La documentation publique décrit les contrôles personnalisés dans un composant MCP Apps intégré. `ouvrir_carte_exercice` réserve ce composant aux demandes explicites. Le composant emploie les styles fournis par l’hôte et rend les formules délimitées en MathML. Sa recette Chromium utilise un hôte MCP Apps de test. [UI MCP Apps OpenAI](https://developers.openai.com/plugins/build/chatgpt-ui) · [Thèmes et cartes](https://developers.openai.com/plugins/concepts/ui-guidelines)

OpenAI documente aussi la saisie par formulaire rendu par l’hôte, avec choix et champs de réponse. Cette extension doit être annoncée par le client. Pour les serveurs enregistrés auprès d’OpenAI, elle requiert MCP `2026-07-28` et les requêtes à plusieurs échanges. Les connexions MCP directes peuvent utiliser les formulaires historiques si le client les annonce. Le transport stateless de cette recette sert les résultats d’outils en JSON sur MCP `2025-11-25`. Le formulaire documenté collecte une réponse avec validation. La spécification ne décrit pas d’API pour attacher quatre actions personnalisées persistantes à un message natif. [Spécification des formulaires OpenAI](https://github.com/openai/mcp-extensions/blob/main/docs/spec.md#openai-form-elicitation)

La connexion MCP sur le web sert à tester les outils et leur affichage. Pour tester également les skills du manifeste et l’action **Configurer**, suivre la [procédure d’installation du package](INSTALLATION-RECETTE.md).

## OAuth sur un environnement fictif

La recette liée nécessite un endpoint HTTPS que les serveurs de ChatGPT peuvent joindre. Un aperçu réservé au propriétaire permet de tester le formulaire et le consentement dans son navigateur. Il peut demander une authentification supplémentaire aux appels serveur. Attendre la confirmation de l’accessibilité de l’endpoint de recette avant de créer le plugin OAuth. [Authentification OpenAI](https://developers.openai.com/plugins/build/auth)

Dans la connexion MCP de recette compatible, choisir **OAuth or no authentication**. Associer uniquement un compte fictif. Tester d’abord **Refuser**, puis recommencer et accepter. Avec l’élève connecté, demander « Affiche mon profil AvecStudy », puis donner une réponse et écrire « Valide et enregistre cette tentative dans AvecStudy ». Vérifier l’historique sur le site de recette. Quitter la session ou utiliser **Retirer les autorisations de cette session**, puis relancer « Affiche mon profil AvecStudy ». L’accès au profil doit exiger une nouvelle autorisation. Le profil professeur permet la consultation. Le scénario de recette vérifie aussi le refus d’enregistrer au nom d’un élève.
