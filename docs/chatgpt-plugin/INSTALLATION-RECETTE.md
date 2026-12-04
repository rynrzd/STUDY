# Installer et réceptionner la version privée

État complémentaire du 4 décembre : les parcours connectés ont passé une recette Supabase locale réelle avec comptes fictifs, puis avec les migrations #105/#106. Voir [preuves, limites et validation native encore ouverte](VALIDATIONS-RESTANTES.md). Cela ne remplace pas l’installation finale dans ChatGPT décrite ci-dessous.

## Construire les sources

Depuis `integrations/chatgpt`, Node 24 :

```sh
npm ci --ignore-scripts
npm run build
npm test
npm run test:ui
npm start
```

La compilation exporte le catalogue du checkout, puis embarque le SDK officiel dans la carte. Le build contenu résout ses dépendances depuis le module isolé ; une installation des dépendances du site n’est pas nécessaire au serveur déployé. Playwright de la racine est nécessaire pour `test:ui`, avec Chromium dans `/usr/bin/chromium` ou `CHROMIUM_PATH`.

## Déployer séparément

Utiliser le projet existant `avecstudy-chatgpt-preview`, racine `integrations/chatgpt`, avec accès aux sources du dépôt hors de cette racine pour le build. Commandes dans `vercel.json`. Ne pas déployer sur `study`, changer DNS, activer les comptes réels ni appliquer `schema-recette.sql` en production. Une seule tentative après les tests ; si le quota journalier Vercel refuse, attendre sa disponibilité au lieu d’enchaîner les requêtes.

## Produire le package vérifiable

```sh
AVECSTUDY_PACKAGE_MCP_URL=https://<deployment-plugin-verifie>/mcp npm run package
```

Cette commande vérifie par MCP le déploiement, les outils de révision, le texte d’accueil et l’égalité exacte de la carte compilée avec le build local. Elle refuse un ancien déploiement ou une URL non HTTPS et produit `dist/avecstudy-0.2.0.zip` : manifeste, `mcp.json`, skills, logo, serveur, banque générée et composant. Aucun secret ni `node_modules`. Le package invité indique `auth: none` ; il n’annonce pas un OAuth activé. Pour la recette OAuth, utiliser une configuration distincte `mixed`, le client public préenregistré réel et la procédure du README ; ne pas inventer d’identifiant client ou de callback.

Installer le package dans un client compatible Agent Plugins, ou l’exposer dans un marketplace local ChatGPT Desktop. La création d’un MCP personnalisé seul ne charge pas les skills. Dans ChatGPT, installer l’ensemble puis choisir Configurer pour l’accueil officiel. Les disponibilités des marketplaces et de l’import varient selon le client ; vérifier ce qui est proposé dans la session réelle.

## Recette native finale à réaliser sur compte de test

| Parcours | Attendu observable |
| --- | --- |
| Installation puis Configurer | Skill accueil, question matière, connexion facultative |
| `AvecStudy`, puis niveau/filière | Une seule demande des champs inconnus ; propositions compatibles |
| `AvecStudy maths` | Un exercice réel, sans questionnaire déjà rempli |
| `AvecStudy trigonométrie` | Un exercice réel pertinent immédiatement |
| `Explique-moi la dérivation` | Recherche du chapitre puis fiche de cours réelle |
| `Plus difficile` / `Un indice` / `Exercice suivant` | Même chapitre, difficulté supérieure ; indice seul ; identifiant différent |
| Recherche absente ou filière sans contenu | Limite explicite, aucun faux exercice |
| Élève connecté | Matières autorisées ; validation explicite enregistrée et retrouvée dans AvecStudy |
| Réessai réseau même tentative | Même UUID et payload ; une seule ligne réelle en base |
| Professeur / compte suspendu / autre classe | Lecture autorisée seulement ; écriture et accès croisés refusés |
| Déconnexion / révocation | Plus d’accès privé ; invité toujours utilisable |
| Mobile et PC natifs | Même tâche, clavier/focus, thèmes, aucune perte de réponse ni débordement |

Relever les appels réellement effectués, l’état en base avant/après et les captures anonymisées. Tant que les lignes connectées ne sont pas réceptionnées, ne pas annoncer un produit terminé ni ouvrir le mode compte en production. Ne pas utiliser de données scolaires réelles pour la recette.
