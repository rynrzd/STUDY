# AvecStudy pour ChatGPT · #103

Serveur MCP de révision en français. Le mode invité ne lit aucun compte et n'enregistre rien. Le mode compte (recette uniquement) utilise la connexion existante AvecStudy, le consentement, OAuth authorization code + PKCE S256 et des jetons opaques à portée limitée.

## Banque pédagogique

Depuis la racine du dépôt, Node 24 :

```sh
npm ci
cd integrations/chatgpt
npm ci
npm run build
npm test
npm start
```

L'export est généré à partir des sources éditoriales de la branche, jamais de Supabase ou des cours privés. Les identifiants sont conservés. Le fichier banque.generated.json est ignoré par Git. La banque réelle est maintenant le mode par défaut et son export est obligatoire. La démonstration historique n’est disponible que sous AVECSTUDY_DEMO=1 pour les tests de compatibilité ; elle ne constitue pas le plugin publié. Les exercices rédactionnels ou les calculs éditoriaux sans réponse structurée ne reçoivent pas de note automatique. Ne pas intégrer une branche #102 non validée.

## Recette connectée (non activée en production)

Utiliser exclusivement un site et une base de recette avec comptes et données **fictifs**. Faire vérifier le rôle SQL dédié avant utilisation. Le fichier schema-recette.sql est un fixture de recette, pas une migration de production. Il crée le schéma isolé study_plugin et un rôle sans accès direct aux tables scolaires ; provisionner séparément son login de recette avec un secret aléatoire et vérifier l'absence de droits hérités. Ne jamais utiliser un compte postgres ou une service_role pour cette connexion. Les données scolaires restent derrière les fonctions AvecStudy existantes, sous le jeton du compte scolaire et les politiques RLS.

Variables serveur du site, uniquement en recette :

- APP_ENV=recette ; APP_ORIGIN=https://<site-recette>
- AVECSTUDY_CHATGPT_OAUTH=1
- CHATGPT_OAUTH_RESOURCE=https://<mcp-recette>/mcp
- CHATGPT_OAUTH_CLIENT_ID : identifiant du client public préenregistré
- CHATGPT_OAUTH_REDIRECT_URI : callback exact fourni par ChatGPT, HTTPS sur chatgpt.com
- CHATGPT_OAUTH_SIGNING_KEY : 32 octets aléatoires encodés en base64, secret serveur
- CHATGPT_OAUTH_DATABASE_URL : connexion PostgreSQL restreinte de recette

Variables du projet MCP séparé :

- AVECSTUDY_BANQUE=1 (générer le fichier depuis le checkout complet avant de préparer le sous-dossier à déployer)
- AVECSTUDY_ENV=recette ; AVECSTUDY_COMPTE_ACTIVE=1
- AVECSTUDY_OAUTH_RESOURCE=https://<mcp-recette>/mcp
- AVECSTUDY_OAUTH_ISSUER=https://<site-recette>

Aucune clé Supabase, aucun mot de passe, aucune clé de signature du site dans le serveur MCP. Découverte OAuth : /.well-known/oauth-protected-resource côté MCP ; /.well-known/oauth-authorization-server côté site. Le client OAuth public est configuré explicitement ; pas de registration dynamique ni de refresh token dans ce lot. Jeton limité à une heure et à la durée de la session site. La déconnexion du site rend son accès inutilisable. Les droits des professeurs ne permettent pas d'enregistrer au nom d'un élève. Les élèves peuvent enregistrer une tentative seulement après consentement et validation explicite.

## Test automatisé

```sh
# racine
node --conditions=react-server --test tests/unite/chatgpt-oauth.test.ts
npm run typecheck
# sous-dossier integrations/chatgpt
npm test
node --test test-compte.mjs
AVECSTUDY_BANQUE=1 node --test test-banque.mjs
```

Le test du transport MCP connecté utilise une API scolaire fictive. Le test OAuth utilise PGlite isolé. Ces tests ne remplacent pas le parcours réel dans ChatGPT et Supabase.

## Critères de recette avant publication

1. Installer le MCP sur un projet séparé, jamais sur le domaine production. Dans ChatGPT, configurer OAuth avec l'identifiant et le callback exacts du client de recette. Vérifier la connexion navigateur, le retour au plugin, le rôle et la reprise de la requête.
2. Tester invité, élève, professeur, compte suspendu, session expirée, consentement refusé, rôle admin et appareil partagé. Vérifier l'absence de données d'une autre classe. Essayer de rejouer le code et de changer le redirect URI.
3. Soumettre une réponse réelle à un exercice scolaire fictif : confirmer l'apparition de la tentative dans la progression habituelle. Rejouer le même client_id : aucune tentative supplémentaire. Vérifier l'échec réseau et les erreurs d'autorisation.
4. Soumettre un exercice éditorial fictif : retrouver le résultat dans /app/integrations/chatgpt depuis Réviser, puis tester effacement et révocation. Aucun enregistrement en invité. Ne pas transmettre de données nominatives.
5. Contrôler le widget natif mobile/PC, la navigation clavier, le thème sombre et la correction seulement sur demande. Vérifier les conditions OpenAI de publication et la confidentialité / protection des mineurs avec le responsable de traitement, puis obtenir la validation explicite avant une quelconque ouverture aux comptes réels.

Ne pas fusionner, déployer, appliquer une migration de production ou déclarer #103 terminé sans ces preuves. Le mode connecté est verrouillé au seul environnement de recette.

## Reprise UX et package 0.2.0

Voir [la réception détaillée](../../docs/chatgpt-plugin/REPRISE-UX.md) et [l’installation du package](../../docs/chatgpt-plugin/INSTALLATION-RECETTE.md). Le manifeste officiel référence les skills accueil et révision. L’accueil reste public même lorsque OAuth est configuré. Le package complet est généré après vérification du déploiement exact par `npm run package` avec `AVECSTUDY_PACKAGE_MCP_URL`. Une simple connexion MCP ne remplace pas l’installation des skills.
