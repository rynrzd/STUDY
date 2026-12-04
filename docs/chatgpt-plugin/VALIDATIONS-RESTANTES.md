# Recette complémentaire #103 — 4 décembre 2026

Branche conservée : `codex/avecstudy-chatgpt-plugin`, PR #104 en brouillon. Aucune refonte supplémentaire, aucune fusion dans `main`, aucune migration distante ni mise en production.

## Résultats réellement observés

La recette utilise PostgreSQL 17, GoTrue, Kong et PostgREST locaux, les 97 migrations du site, ses vraies fonctions d’authentification, les routes Next compilées et le transport HTTP MCP officiel. Trois identités fictives Supabase Auth : un élève, un élève d’une autre classe et un professeur. Les mots de passe et jetons restent dans les fichiers ignorés de `tests/.tmp/` et en mémoire.

**20 contrôles réussis** : [rapport détaillé](preuves/recette-connectee/rapport.json) et [lignes persistées sans doublon](preuves/recette-connectee/persistance-sql.json). Consentement refusé, consentement accepté, PKCE S256, mauvais verifier et rejeu refusés ; profil minimal ; professeur en lecture seule ; invité indépendant ; tentative éditoriale concurrente donnant une seule ligne SQL ; tentative scolaire réellement publiée par le professeur, corrigée par RPC et rejouée sans doublon ; interdiction des lectures/écritures interclasses ; portée lecture sans écriture ; suspension et révocation immédiatement prises en compte.

Le consentement est parcouru dans Chromium aux tailles [390 × 844](preuves/recette-connectee/consentement-390.png) et [1366 × 900](preuves/recette-connectee/consentement-1366.png). Les cartes pédagogiques et leurs thèmes disposent déjà des captures et tests de la [recette précédente](REPRISE-UX.md) ; leur refonte n’a pas été répétée.

La recette a découvert un vrai défaut : Chromium interdit le retour après le formulaire OAuth avec `form-action 'self'`. Le correctif `9c9b434` autorise exclusivement l’origine HTTPS `chatgpt.com`, sur la seule route de consentement avec les indicateurs de recette activés. Les autres formulaires et les protections CSRF conservent leurs restrictions. Quatre tests OAuth/frontière passent, ainsi que le build Next et ESLint ciblé.

**Limites de la preuve :** connexion Auth par mot de passe via SDK puis création de la session avec les fonctions du site ; le formulaire de connexion et la MFA ne sont pas réceptionnés ici. TLS autosigné local, vérifié par Node et accepté explicitement par le navigateur de recette. Le client et le callback sont des paramètres fictifs de recette, pas un enregistrement ChatGPT attesté. La réponse 303 du POST de consentement est capturée avant de suivre sa destination externe. Cela prouve les échanges OAuth du serveur et les écritures autorisées, pas l’installation native ni un aller-retour OAuth depuis ChatGPT.

## Préparation de #105, #106 et #102

Références et résultats figés dans [compatibilite.json](preuves/recette-connectee/compatibilite.json). #105 et #106 sont des missions avec leurs branches dédiées, pas des PR de mêmes numéros.

Fusion virtuelle des trois branches sans conflit, dans un worktree détaché. TypeScript passe. Le build du plugin exporte **327 chapitres, 1 416 exercices et 32 matières** depuis les sources partagées combinées ; les cinq tests banque/révision MCP passent. Ce catalogue enrichi reste dans le worktree de validation : la branche active n’en reçoit aucune copie manuelle.

Les deux migrations additives de #105/#106 ont ensuite été appliquées uniquement à la base fictive locale. Les 20 contrôles connectés passent à nouveau, dont la tentative scolaire via la nouvelle `revision_tenter` et son idempotence.

Contrats à conserver lors de l’intégration finale :

- Exporter le catalogue depuis `banque-informations` et `banque-parcours`, garder les identifiants ; ne jamais maintenir une seconde banque éditoriale à la main. Les nouvelles propriétés optionnelles de #105 n’exigent pas de duplication côté MCP.
- Garder la signature à cinq paramètres de `study.revision_tenter`, les valeurs par défaut, le résultat et les contrôles RLS. L’écriture éditoriale `study_plugin` et la révision scolaire restent identifiables par leur origine.
- Conserver dans `proxy.ts` les contrôles d’indexation/HTTPS de #106 **et** les exceptions étroites de #103 pour les échanges OAuth serveur et le retour de consentement. La fusion virtuelle conserve les deux.
- Attendre la validation éditoriale de #102 avant l’intégration effective. Les tests de compatibilité technique ne valident pas la qualité ou la couverture pédagogique de toute sa banque.

## Docker

[Inventaire et opérations](preuves/recette-connectee/docker.json). Aucun Docker existant au début de cette reprise. Le stockage `vfs` rendait les 28 couches PostgreSQL coûteuses ; un export OCI aplati conserve le rootfs et la configuration d’exécution, avec une couche locale de recette. Aucun registre ni daemon modifié. La sonde BusyBox GoTrue ignore `no_proxy` dans cet environnement : un wrapper local limite la désactivation du proxy aux sondes loopback, sans changer GoTrue ni ignorer les healthchecks.

Nettoyage effectué : seule sonde #103 arrêtée, image Realtime inutilisée (~378 Mo), deux archives intermédiaires (2 358 996 992 octets). Aucun volume supprimé. Restent quatre services de recette, cinq images (1,379 Go, couches partagées), un volume contenant les données fictives (~82 Mo), zéro cache de build. Les secrets, certificats et logs bruts ne sont pas versionnés.

## Vercel : quota et déploiements

L’historique a refusé des créations avec `api-deployments-free-per-day` : **100 créations par fenêtre de 86 400 secondes** pour le compte concerné. Le quota ne se réinitialise donc pas nécessairement à minuit. L’échantillon consulté de 20 déploiements sur les dernières 24 heures contient dix entrées `study` et dix `avecstudy-chatgpt-preview`, dont des branches étrangères au plugin et des répétitions de SHA. Cet échantillon ne constitue pas un compteur de consommation global ; l’API accessible ne fournit pas le solde exact.

Le projet plugin reste séparé (`prj_6OlrBcf8pEZUsmupsgJFcIFTZSLj`, Node 24). Son dernier déploiement observé est en erreur ; aucune nouvelle création n’a été lancée pour cette recette. La dernière archive vérifiée reste liée au commit `5380e6b` et à son endpoint immuable : elle ne doit pas être présentée comme une validation native du dernier code.

`integrations/chatgpt/vercel.json` filtre désormais Git sur la branche dédiée. Le `vercel.json` racine désactive seulement la preview du site principal pour cette branche du plugin ; les autres branches gardent leur comportement par défaut. **Limite :** ces règles n’empêchent pas rétroactivement les builds de branches ne contenant pas ces fichiers ; un filtre au niveau du projet serait nécessaire pour celles-ci. Aucun réglage inconnu du projet n’a été écrasé. Regrouper les changements pour une seule prévisualisation finale, puis vérifier l’égalité exacte UI/serveur/package avant installation. Ne pas relancer en boucle après un refus.

Références officielles consultées : [limites](https://vercel.com/docs/limits), [filtrage Git](https://vercel.com/docs/project-configuration/git-configuration), [plugins OpenAI](https://developers.openai.com/plugins).

## Ce qui reste ouvert

Installation native du **package complet** (manifeste, skills, MCP et UI), onboarding réellement lancé par Configurer, parcours conversationnels et carte dans ChatGPT sur ordinateur/mobile ; enregistrement du vrai client OAuth de recette et consentement depuis ChatGPT. La session du navigateur Cloud était déconnectée ; l’utilisateur a indiqué qu’il allait s’y connecter. Ne pas inspecter sa saisie ni déclarer cette étape réussie avant reprise et observation.

La découverte de plugins n’a retourné aucun AvecStudy et l’outil d’inventaire des plugins personnels n’est pas exposé dans cette session. Il faut identifier le plugin existant dans la session native avant de créer un doublon. La sauvegarde d’un package privé ne suffirait pas à prouver son comportement.

La mission reste ouverte tant que ces preuves natives et la prévisualisation finale cohérente ne sont pas disponibles. Aucun feu vert de production.
