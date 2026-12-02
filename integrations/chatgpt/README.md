# AvecStudy pour ChatGPT · prototype MCP

Chercher un exercice dans la démonstration publique d’AvecStudy, puis demander un indice ou un corrigé. Le résultat de recherche ne révèle pas la réponse. Une notion absente retourne zéro résultat.

Aucun compte, aucune classe, aucune base Supabase, aucun secret. Le serveur ne fait aucune requête vers le site : il lit une copie du catalogue public de la page d’accueil. Les exercices de l’espace connecté et la banque pédagogique privée sont exclus. Le prototype n’est pas une extension de connexion et ne donne pas accès aux copies ou aux devoirs.

## Vérification locale
Avec Node 24, depuis le dépôt :

```sh
cd integrations/chatgpt
npm ci
npm run catalogue:sync  # seulement pour actualiser la copie publique
npm test
npm start                        # http://127.0.0.1:3101/mcp
```

## Test dans ChatGPT
Déployer **uniquement ce sous-dossier** dans un projet Vercel séparé (aucune variable privée et aucun domaine de production), ou utiliser un tunnel de développement pris en charge. Ne pas modifier le projet Vercel du site. L’URL doit être joignable par ChatGPT et supporter le protocole MCP via HTTPS. Une page de connexion Vercel sur cette URL empêche le test anonyme : ne pas désactiver la protection du site principal.

Sur ChatGPT web, si le compte affiche **Plugins → + → Add custom MCP server**, renseigner « AvecStudy », l’URL HTTPS terminée par `/mcp` et « No authentication ». Installer le plugin personnel, ouvrir Work et le sélectionner avec `@`. L’ajout n’est pas pris en charge sur mobile ; l’accès à l’ajout personnalisé dépend du compte. Ne pas transmettre le code d’accès d’une classe, la clé d’une base ou un secret dans le chat.

Essais : « AvecStudy, donne-moi un exercice sur la trigonométrie sans la réponse », « Donne-moi un indice », puis « Montre-moi le corrigé ». Vérifier aussi une notion absente comme « Rotterdam ». La publication publique dans le répertoire est une étape distincte.

[Guide OpenAI : connecter et tester un plugin](https://developers.openai.com/plugins/deploy/connect-chatgpt)
