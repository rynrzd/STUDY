# Reprise #102 — sécurité et recette Auth/Storage

## Annulation du flux après navigation — reproduction et correctif

Le [run `2361ff1`, job 144934633203](https://github.com/rynrzd/STUDY/actions/runs/47301718989/job/144934633203) montre un transport POST terminé en 110 ms et marqué en échec, alors que le navigateur est sur `/activation`, avec une session active de portée activation et le message « Choisissez votre mot de passe ». Le blocage ne prouve donc pas un refus d'authentification : `Response.finished()` reste en attente après une annulation de transport. Les titres, états et comptes de facteurs sont enregistrés sans secret.

Le [test avant](preuves/attente-navigation-avant.txt) rejoue exactement cette situation avec un serveur et un navigateur locaux : un AbortController coupe le flux après réception des en-têtes puis ouvre une page d'arrivée. Il est exécuté sur une copie du harnais commité `2361ff1`, sans réinitialiser les fichiers de travail. [Après correction](preuves/attente-navigation-apres.txt), **huit cas réussissent**. Le harnais suit `requestfinished` et `requestfailed` depuis le contexte, armés avant le clic et retirés dans finally. Il accepte `net::ERR_ABORTED` uniquement si un autre chemin a réellement chargé sans écran d'erreur. Une réponse coupée sur place et une réponse infinie restent rejetées. Les contrôles de contenu, d'état SQL et de droits des scénarios ne sont pas modifiés.

Un premier prototype de test changeait de page sans interrompre explicitement le flux ; ses diagnostics indiquaient un transport toujours ouvert. Ce cas ne reproduisait pas la trace de CI et a été corrigé pour déclencher réellement l'annulation. Le succès local des huit cas ne remplace pas le prochain parcours complet contre Supabase.

## Particularité Chromium Linux et résultat sur `82fa384`

Le [test synthétique du job UI 144928962897](https://github.com/rynrzd/STUDY/actions/runs/47300028307/job/144928962897) reproduit sur Chromium Linux un `finished()` bloqué sur une **vraie réponse 204 correctement ciblée**. Le même cas passe sur Edge local. Le harnais n'attend désormais pas de corps pour 204, puisque le protocole le termine aux en-têtes ; le réseau, la stabilisation et les assertions de résultat restent vérifiés. Ce cas est distinct du mauvais appariement avec le signal d'activité.

La [recette connectée 144928962937](https://github.com/rynrzd/STUDY/actions/runs/47300028307/job/144928962937) échoue encore pendant le terrain, sur un POST MFA 200/RSC. **Son unique défaut signalé ne représente pas une amélioration à 1/40 : les scénarios fonctionnels n'ont pas démarré.** Les diagnostics suivants doivent distinguer un transport interrompu d'une vérification déjà enregistrée : état d'assurance et compte des facteurs, titres de l'écran et messages d'erreur, sans code, identifiant de facteur ni jeton.

## Cause du mauvais appariement des actions — 4 décembre

Sur [le job `5857192`](https://github.com/rynrzd/STUDY/actions/runs/47296836961/job/144918353019), la recette termine avec **12 défauts signalés**, dont sept scénarios interrompus. Les diagnostics révèlent des POST 204 sans corps attendus à tort comme réponses de création, publication et import. Le composant `ActiviteSession` émet justement un POST vers `/api/v1/session/activite` dès le `pointerdown`, avant l'action du formulaire ; le harnais acceptait le premier POST de toute l'origine. Une réponse 204 se termine aux en-têtes selon [RFC 9110 §15.3.5](https://www.rfc-editor.org/rfc/rfc9110.html#name-204-no-content), mais la correction ne consiste pas à accepter arbitrairement ce statut : **il faut suivre la bonne requête**.

Le [nouveau test navigateur avant](preuves/attente-activite-avant.txt) reproduit réellement le problème avec deux requêtes HTTP locales : le harnais rend `/activite` au lieu de `/action-bruitee`. [Après correction](preuves/attente-activite-apres.txt), il attend la destination du formulaire ou celle explicitement annoncée pour un fetch, et les six cas passent. Les redirections, les actions restant sur place et la vraie réponse inachevée restent contrôlées ; cette dernière doit toujours échouer dans son délai. Aucun corps, cookie ou secret n'est affiché. La recette applicative complète doit encore confirmer le correctif et distinguer les défauts restants.

## Résultat connecté acquis sur `2b2085c`

Le [job 144909119120](https://github.com/rynrzd/STUDY/actions/runs/47294005933/job/144909119120) termine réellement : **16 défauts signalés, dont neuf scénarios interrompus** par une réponse d'action inachevée. L'activation administrateur et son MFA sont réussis, ainsi que le terrain et une connexion professeur. Plusieurs écrans administrateur et professeur sont parcourus ; six défauts mobiles sont corrigés séparément. La connexion élève n'aboutit pas. Les parcours Studio, devoirs, remises, fichiers et imports restent non validés : le résultat ne permet pas de déclarer les 40 anciens échecs résolus.

Le test de démonstration avait aussi produit un faux échec dans le run précédent : sa fenêtre de cinq minutes incluait les cinq comptes du terrain créés avant son lancement. Le comptage est maintenant ancré sur l'heure PostgreSQL au début du scénario et continue d'exiger zéro création pendant celui-ci. Les diagnostics d'action donnent le sélecteur, le statut HTTP, le type de réponse et le chemin, sans journaliser corps, valeurs de champs ou secrets. Les cas synthétiques de POST simple, redirection navigateur, redirection fetch et réponse infinie sont conservés ; la redirection fetch normale ne reproduit pas le blocage applicatif.

## Reprise du 4 décembre — attente infinie du harnais

La recette sur `1d950ec` avait terminé Auth/Storage, restauration et inscription OTP avant de rester silencieuse sur le terrain jusqu'au timeout global. `68fecbc` ajoute des étapes nommées sans secrets et borne les transports HTTP/SQL. Sa recette complète reste à examiner : ces diagnostics ne prouvent pas encore la cause du blocage.

Un défaut précis du harnais est maintenant reproduit avec Chromium/Edge et un serveur HTTP synthétique : si les en-têtes POST arrivent mais que le corps reste ouvert, `Response.finished()` attend sans limite, indépendamment du timeout Playwright de la page. Le [test avant](preuves/attente-corps-avant.txt) atteint le garde-fou de trois secondes ; le [test après](preuves/attente-corps-apres.txt) vérifie que le harnais refuse la réponse inachevée dans son délai et conserve les deux actions normales. Le timer est libéré sur succès comme sur erreur. Ce correctif rend l'échec observable ; il ne valide pas les parcours qu'une panne applicative pourrait interrompre.

## Portée

Reprise depuis `90b59473b2c1e2ff9cf36b28369d241b1d19eae9`, dans un clone indépendant de la branche du plugin #103. Aucun accès en écriture au projet Supabase historique. Les contrôles SQL locaux et les tests unitaires ne certifient pas GoTrue, PostgREST ou Storage.

Les skills Supabase, diagnostic systématique, tests de régression et vérification avant conclusion ont guidé cette reprise. Le contrat de révocation a été confronté à la [documentation Supabase JavaScript](https://supabase.com/docs/reference/javascript/auth-signout), consultée le 3 décembre 2026 : l'API de révocation exige le JWT utilisateur ; les JWT d'accès déjà émis restent valides jusqu'à leur expiration.

## Anomalies corrigées

| Anomalie | Gravité et reproduction | Cause et correction | Preuve |
|---|---|---|---|
| Révocation fournisseur avec un UUID | Moyenne, défaut latent : appeler `FournisseurSupabase.revoquerSessions` selon son ancien contrat UUID transmet cet UUID comme bearer à GoTrue. Cette méthode n'était pas appelée par la déconnexion applicative, qui utilise `DepotSupabase`. | `auth.admin.signOut` attend un JWT, pas un identifiant. Le contrat exige désormais `JetonsFournisseur` et transmet `accessToken`. Aucun changement du périmètre de la déconnexion applicative. | Le nouveau test exécute la méthode réelle et le SDK Supabase réel ; seul son transport HTTP est remplacé. L'en-tête et le chemin `/auth/v1/logout?scope=global` sont contrôlés, ainsi que l'erreur expurgée. |
| Retrait MFA présenté comme réussi malgré un refus | Moyenne : une erreur `mfa.unenroll` était ignorée lors de la reprise d'un enrôlement interrompu. | L'erreur remonte maintenant à `preparerEnrolement`, dont le chemin d'erreur existant fournit une reprise explicite au lieu d'enchaîner silencieusement. | Test rouge : absence de rejet attendue ; test vert après correction. |
| Lecture MFA indisponible assimilée à zéro facteur | Moyenne : une panne `listFactors` renvoyait `[]`, faisant commencer un nouvel enrôlement sur une connaissance incomplète. | L'erreur est distinguée de la liste vide et remonte au chemin d'erreur déjà prévu. | `preuves/reprise/fournisseur-mfa-avant.txt` : 3 réussites, 1 échec attendu avant correction ; fichier final : 14/14. |

La première reproduction des deux premiers défauts a été exécutée avec les dépendances de l'ancien clone, avant que celles du nouveau clone soient disponibles ; elle n'est pas assimilée à une recette de services réels. La vérification finale utilise les dépendances du clone courant. Les lockfiles des deux clones ont été comparés par le coordinateur avant la copie des dépendances.

## Vérification effectivement exécutée

```text
node --no-warnings --test tests/unite/fournisseur-revocation.test.mjs tests/unite/securite-revue.test.mjs
14 tests ; 14 réussis ; 0 échec ; 0 ignoré
```

Rapport : `preuves/reprise/fournisseur-auth.txt`. Il comprend quatre nouveaux contrôles fournisseur/MFA et dix contrôles existants de révocation, déconnexion, purge des caches, absence de HTML privé mis en cache et limite multipart. Ces tests remplacent les frontières I/O ; ils ne sont pas un serveur Auth simulé présenté comme Supabase.

Une exécution SQL ciblant inscriptions, matières et permissions a été interrompue sous saturation du poste. `preuves/reprise/permissions-sql.txt` est **incomplet et non validant** ; il ne constitue pas une réussite de suite. La suite SQL complète doit être contrôlée dans la CI sur le SHA final.

## Complément connecté reproductible

`scripts/recette-finale/auth-storage.mjs` utilise réellement le SDK, GoTrue, PostgREST, Storage et les fonctions de production `deposerSupport`, `lireSupport` et `FournisseurSupabase.revoquerSessions`. Il exige avant toute opération : `STUDY_ENV_ISOLE=1`, `APP_ENV=recette`, une URL Supabase HTTP loopback et une URL PostgreSQL loopback. Il ne charge aucun fichier `.env` et refuse un hôte distant, même si les variables d'autorisation sont présentes.

Il prépare deux comptes Auth synthétiques `example.test`, sans courrier, leurs profils/matières via la RPC réelle et une classe privée. Il vérifie : authentification par mot de passe, refus d'une matière non déclarée par HTTP, isolation du brouillon, réservation/finalisation d'un fichier en base, aller-retour des octets par le BFF, refus de lecture/remplacement Storage par un autre professeur et par un visiteur, expiration d'une URL signée courte et refus du refresh token après révocation globale. Les URL signées et les secrets restent en mémoire.

Le produit sert ses fichiers par une route BFF revérifiant RLS, sans émettre d'URL signée à l'utilisateur. Le contrôle d'URL signée concerne uniquement la primitive Storage locale. Les parcours élève, publication/dépublication et retrait de classe restent couverts séparément par la recette navigateur connectée ; le complément HTTP ne les remplace pas.

Le nettoyage est limité aux identifiants créés par ce processus. Il réutilise le démontage ciblé des établissements, retire les objets et les comptes Auth, conserve le journal d'audit et signale tout échec. Aucun balayage global de comptes n'est ajouté par ce script.

Le fichier `preuves/reprise/auth-storage.json`, s'il est produit par une exécution réelle, donne chaque assertion passée ou la phase d'échec. Ne pas attribuer de réussite à ce script en l'absence de ce rapport et de son code de sortie. Les diagnostics sont limités au nom du contrôle, au code technique borné et au statut HTTP ; aucune erreur SDK brute n'est sérialisée.

## Limites de certification

Une exécution locale de refus du script sans configuration isolée a bien refusé l'opération. Son contrôle de syntaxe est réussi. La réussite GoTrue/PostgREST/Storage dépend du job connecté exécuté sur le SHA courant ; vérifier ses artefacts avant toute conclusion.

La première exécution connectée réelle est maintenant vérifiée : [run 47063564129, job 144104750433](https://github.com/rynrzd/STUDY/actions/runs/47063564129/job/144104750433), tête de PR `f4cb123bcc655936327b2dbaadf9385f8b66487f`, checkout de fusion de test `686051745fb6960e6fd3ced004a772f5242745cc`. **27 contrôles Auth/Storage réussis**, nettoyage inclus. Les logs ont été relus contrôle par contrôle. Le même job échoue ensuite sur la première activation administrateur dans le navigateur : cette réussite HTTP ne transforme donc pas la recette navigateur en réussite et ne valide pas toute la mission.

## Audit des dépendances du 3 décembre 2026

Le rapport complet de la CI révèle **8 vulnérabilités de développement : 7 modérées et 1 critique**. Le rapport de production est à **0 vulnérabilité connue**, également confirmé par une commande locale `npm audit --omit=dev --json` terminée avec code 0 (`preuves/reprise/audit-production.json`). Le zéro historique de production ne doit pas être présenté comme un zéro sur toutes les dépendances.

Rapports CI initiaux : `preuves/reprise/audit-ci/complet.json` et `production.json`, artefact `15699070436` du run `47062796669` (head `d597048fab71ec5851e04417af58d2cb56009aa8`).

| Dépendance verrouillée | Constat vérifié et correction disponible |
|---|---|
| `cross-spawn@7.0.6`, uniquement développement | [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m), injection dans les arguments de scripts batch Windows ; version corrigée `7.1.0`. Aucun endpoint web utilisant ces arguments n'a été identifié dans cet audit. |
| `@typescript-eslint/typescript-estree@8.70.0` → `minimatch@10.2.6` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), amplification de motifs, corrigée dans `11.0.1`, et [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4), échappement de motifs incorrect, corrigé dans `11.0.8`. Les six autres entrées modérées sont la propagation dans la famille typescript-eslint, pas six défauts applicatifs supplémentaires. |

La mise à jour ciblée suivante a terminé avec code 0 :

```text
npm update cross-spawn typescript-eslint --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-timeout=20000 --fetch-retries=0
```

Le diff du lockfile est inspecté : `cross-spawn` passe de `7.0.6` à `7.1.2`, la famille typescript-eslint de `8.70.0` à `8.74.0`, et son minimatch de `10.2.6` à `11.0.10`. Dix-sept entrées sont ajoutées/modifiées, toutes marquées `dev: true`, sans suppression. `package.json` et les versions de production restent identiques. Les versions exactes et intégrités sont produites par npm dans le lockfile ; aucun `audit fix` global ni remplacement majeur forcé de minimatch hors du contrat de son parent n'a été exécuté.

Ces versions sont hors des plages vulnérables des avis consultés. **Le nouvel audit et le lint sur une installation fraîche restent nécessaires pour valider la correction complète** : l'installation locale existante utilise encore les anciens paquets, puisque cette commande modifie seulement le lockfile. La CI doit exécuter `npm ci` sur le SHA qui inclut ce verrouillage et ses rapports doivent être reliés à ce SHA.

SMTP externe, iCloud, Google OAuth, expiration des JWT en situation réelle, Safari sur iPhone, contrôle des fournisseurs et restauration hébergée ne sont pas démontrés par les tests ci-dessus. La sécurité ne peut donc pas être certifiée à 9/10 sur la seule base de ce rapport. Aucun déploiement ni changement de politique en production n'est autorisé par cette reprise.

## Fiabilité du harnais connecté

Le [run 47109313930](https://github.com/rynrzd/STUDY/actions/runs/47109313930) sur `3261e92d40d2f3ab133fddba016ef21fffd67d61` a terminé avec **40 défauts signalés et sept scénarios interrompus**. Ce résultat n'est pas une validation des parcours. La lecture des sources a distingué plusieurs causes : MFA TOTP absente de la configuration locale, navigation historique remplacée par `/app`, formulaire de devoir déplacé vers `/professeur/devoirs/nouveau`, cartes radio et ordre des étapes modifiés, et formulaire d'explication déjà ouvert dans le Studio vide. Les scénarios ont été adaptés aux gestes réels sans retirer les assertions SQL, de confidentialité, de brouillon ou de publication. Leur réussite dépend des nouvelles exécutions connectées.

La configuration locale TOTP nécessite explicitement `auth.mfa.totp.enroll_enabled=true` et `verify_enabled=true` ; leurs valeurs par défaut sont `false` dans la [documentation CLI Supabase](https://supabase.com/docs/guides/local-development/cli/config#auth.mfa.totp.enroll_enabled), consultée le 3 décembre 2026. Le helper refuse désormais de présenter un terrain comme prêt si sa destination reste l'activation ou le second facteur.

Un autre défaut du harnais consommait son délai de navigation pour chaque action restant sur place. `scripts/recette-finale/attente-actions.mjs` utilise un serveur HTTP synthétique à réponse retardée et un vrai navigateur Edge : avant correction, l'action sur place prend 8 896 ms pour un délai configuré à 5 000 ms et échoue au budget ; après correction, elle prend 3 553 ms, la navigation 2 528 ms, les deux résultats serveur sont présents et le script sort avec code 0. Le helper attend le POST de la bonne origine, son corps puis la fin du réseau. **Ce sont des mesures du harnais, pas des performances de l'application.** Preuves : `preuves/reprise/attente-actions-avant.jsonl`, `attente-actions-apres.jsonl`.

Enfin, la vérification d'écran acceptait un port ou un domaine différent partageant le préfixe de l'adresse attendue. La comparaison porte maintenant sur `URL.origin`. Les nouveaux tests montrent deux refus manquants avant correction, puis **8/8 contrôles réussis** avec les garde-fous existants de recette isolée. Preuves : `preuves/reprise/origine-avant.txt`, `origine-apres.txt`. Ils exercent la vraie fonction avec une frontière navigateur synthétique ; ils ne sont pas présentés comme une connexion à Supabase.
