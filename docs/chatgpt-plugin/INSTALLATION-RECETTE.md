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

Cette commande vérifie par MCP le déploiement, les outils de révision, le texte d’accueil, la carte compilée et l’empreinte SHA‑256 de la banque générée. Exécuter la commande depuis le commit vérifié avec un arbre de sources propre. Elle produit `dist/avecstudy-0.2.0.zip` avec le manifeste, `mcp.json`, les skills, les logos, le serveur, la banque générée et le composant. Le package invité indique `auth: none`. Pour la recette OAuth, utiliser une configuration distincte `mixed` et le client public préenregistré dans la session de test. Le callback local des fixtures est réservé au harnais.

## Installer dans ChatGPT

1. Sur ChatGPT Work web, ouvrir **Plugins → + → Add custom MCP server**. Utiliser l’URL HTTPS `/mcp` de la preview dédiée et le mode invité pour vérifier les outils et la carte. Vérifier si AvecStudy existe déjà et réutiliser sa connexion de recette. [Connexion d’un serveur MCP](https://developers.openai.com/api/docs/guides/custom-mcp-server)
2. Sur ChatGPT Desktop, décompresser l’archive dans un dossier de recette, par exemple `plugins/avecstudy/` sous la racine d’un dépôt de recette. Créer `.agents/plugins/marketplace.json` à la racine de ce dépôt avec l’entrée ci-dessous. Ouvrir ce dépôt dans ChatGPT Desktop, installer AvecStudy depuis **Plugins**, démarrer une conversation et choisir **Configurer** pour tester l’accueil et les deux skills. La disponibilité dépend du client et des permissions du compte. [Marketplace local](https://developers.openai.com/plugins/build/plugins#marketplace-metadata)
3. Vérifier le commit source dans `CONTENU.json`, puis enregistrer les résultats des parcours ci-dessous. Tester depuis ChatGPT sur un téléphone si le plugin de recette est visible sur le même compte. [Recette officielle](https://developers.openai.com/plugins/deploy/connect-chatgpt)

```json
{
  "name": "avecstudy-recette-locale",
  "interface": { "displayName": "AvecStudy recette locale" },
  "plugins": [{
    "name": "avecstudy",
    "source": { "source": "local", "path": "./plugins/avecstudy" },
    "policy": { "installation": "AVAILABLE", "authentication": "ON_INSTALL" },
    "category": "Education & Research"
  }]
}
```

## Lier les comptes fictifs après autorisation

Utiliser une instance AvecStudy de recette et une base contenant uniquement des données fictives. Relever dans ChatGPT le `client_id`, le mode d’enregistrement proposé et le callback exact avant de préparer la configuration. Le fournisseur AvecStudy actuel utilise un client préenregistré, PKCE `S256` et un échange de jeton public (`none`). Il annonce et renvoie `iss` conformément à RFC 9207. La documentation OpenAI indique le callback stable `https://chatgpt.com/connector_platform_oauth_redirect` pour les serveurs et clients éligibles, et un callback propre à la connexion dans les autres cas. La valeur réellement observée dans la session fait foi. `resource` doit correspondre exactement à l’URL MCP installée, alias inclus. Vérifier le consentement, le refus, la durée de vie du jeton et la révocation avant toute demande d’ouverture. [OAuth OpenAI](https://developers.openai.com/plugins/build/auth)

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
