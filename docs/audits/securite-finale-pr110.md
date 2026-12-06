# AvecStudy — audit de sécurité de la PR 110

Le 5 décembre 2026, la branche d’audit reprend la tête `5be8ef96915d09e12e214870be1aa262e4c5a838`. Les corrections sont destinées à la revue. L’autorisation de mise en production reste suspendue à la séparation des environnements hébergés. Les contrôles applicatifs de cette branche ont utilisé des identités, des secrets et des données fictifs sur des services locaux.

## Constats et régressions

| Gravité | Constat et impact | Correctif | Scénario de vérification et preuve |
| --- | --- | --- | --- |
| Élevée | La première étape d’identification pouvait ouvrir des opérations scolaires avant la fin de l’activation ou du second facteur requis. | La session d’identification dessert les étapes d’authentification. Les pages, actions et jetons d’accès scolaires vérifient l’activation, l’adhésion et le niveau d’assurance. La base applique aussi la vérification à l’identité PostgREST. | Sur des profils fictifs, le premier facteur suffit pour un élève actif. Un professeur soumis au TOTP doit terminer le second facteur. La suspension et l’attente ferment l’accès. Voir `tests/db/audit-final-acces.test.mjs` et la vérification GoTrue ci-dessous. |
| Élevée | La révocation du cookie applicatif et celle de la session fournisseur pouvaient diverger. Un jeton déjà délivré pouvait conserver l’accès direct aux données scolaires. | La déconnexion ferme aussi la session GoTrue avec la portée choisie. La base vérifie l’existence, le titulaire et l’échéance de la session fournisseur pour les JWT utilisateurs. Les dates de session illisibles entraînent un refus. | Connexion fictive, lecture PostgREST autorisée puis déconnexion et disparition de la session GoTrue. Le test SQL vérifie aussi le refus d’une session expirée, absente ou révoquée. Voir `tests/db/audit-final-acces.test.mjs`, `tests/unite/session.test.ts` et `tests/unite/securite-revue.test.mjs`. |
| Élevée | Des politiques fondées sur la propriété d’un contenu pouvaient laisser visibles des données scolaires après la suspension de l’adhésion ou de l’établissement, notamment pour un compte rattaché à deux écoles. | Les fonctions d’autorisation vérifient l’état de l’établissement. Une politique restrictive borne 72 tables de contenus aux adhésions scolaires actives. La copie de l’élève reste conservée après la suspension. | Un même titulaire fictif a une note dans chaque école. Après suspension d’une école, seule la note de l’autre reste visible. Une copie est conservée en base et inaccessible pendant la suspension. Voir `tests/db/audit-final-acces.test.mjs` et le scénario T08 dans `tests/db/isolation.test.mjs`. |
| Élevée | Des copies locales et brouillons pouvaient survivre à un changement de compte ou être réutilisés sous la session d’un autre élève. | Les copies et brouillons concernés sont liés au compte. Le stockage des copies dépend du choix de l’utilisateur et du type d’appareil. Un envoi différé de message doit correspondre au profil authentifié. | Les tests montent deux comptes fictifs sur le même stockage, retirent l’autorisation des copies et changent d’auteur avant l’envoi. La seconde session ne récupère pas le contenu et l’envoi différé est refusé. Voir `tests/unite/securite-revue.test.mjs` et le parcours de déconnexion sous Chromium. |
| Moyenne | Certains corps HTTP pouvaient être décodés avant que la limite annoncée soit effectivement appliquée, ce qui mobilisait de la mémoire. | Les routes concernées comptent les octets reçus avant le décodage. | Un formulaire fictif sans taille annoncée est accepté à la limite exacte et refusé au-delà. Voir `tests/unite/corps-borne.test.ts`. |
| Moyenne | Les fichiers d’un salon pouvaient être déposés avant la vérification de leur format et des écritures simultanées pouvaient dépasser le nombre autorisé de pièces. Ces deux cas consommaient du stockage au-delà des règles du salon. | Le type est contrôlé avant le stockage. La base sérialise les rattachements, traite les rejeux et autorise le nettoyage d’une pièce restée sans lien. | Un fichier Word est refusé pour un message avant toute écriture. Deux connexions PostgreSQL se disputent le dernier emplacement. Trois pièces restent enregistrées après rejeu. Voir `tests/unite/securite-revue.test.mjs` et `tests/db/v6-messagerie.test.mjs`. |
| Moyenne | Une archive ZIP pouvait être classée Word ou PowerPoint à partir du type déclaré. Une archive invalide pouvait ainsi être conservée et distribuée. | Le dépôt vérifie l’annuaire ZIP, la concordance des entrées locales et centrales et la présence des parties requises du format Office. La lecture borne le nombre d’entrées, la taille cumulée et les octets réellement décompressés. | Un document de recette de chaque type est accepté. Une archive générique ou déclarée sous l’autre type est refusée. Le Studio contrôle aussi la taille réellement produite lors de la conversion. Voir `tests/unite/formats-documents.test.ts` et `tests/unite/extraction.test.ts`. |

Le durcissement complémentaire active la RLS sur la table privée des alias, retire les messages bruts du stockage de deux journaux d’erreur et fixe les références des actions GitHub aux commits des versions utilisées. Le connecteur ChatGPT reprend les corrections de consentement et de quota de la PR 116. Le site et les exceptions CSRF/CSP du connecteur utilisent la même condition d’activation de la recette.

## Étendue des vérifications

| Frontière | Vérifications et limites |
| --- | --- |
| Authentification et abus | Revue des parcours d’invitation, des codes d’établissement, de la récupération, des réponses d’authentification et de leurs limites de tentatives. Les scénarios OTP, invitations et comptes fictifs déjà validés sont repris de la recette connectée de la tête de référence. L’audit a exercé directement les nouvelles frontières de session et d’assurance. |
| Autorisations et intégrité | Inventaire du catalogue issu des migrations. Sur les schémas applicatifs `study`, `study_prive` et `public`, les 139 tables physiques ont la RLS activée. La base compte aussi une vue de référence. Aucune de ces 140 relations n’accorde à `anon` la lecture ou la modification directe. Les 305 politiques de `study` et `study_prive` incluent les 72 restrictions ajoutées. Parmi les 381 fonctions de ces trois schémas, les 316 fonctions avec droits du propriétaire ont un `search_path` explicite. Les tests emploient des établissements, classes, matières et rôles fictifs. L’inventaire structurel couvre plus de combinaisons que les parcours exécutés. |
| Web et dépendances | Revue de l’échappement, des accès SQL et RPC, des destinations sortantes, des origines, de la CSP, des cookies et du cache. Les nouvelles régressions couvrent notamment les corps sans taille déclarée et le changement de compte. Les deux fichiers de verrouillage npm ont été interrogés auprès du registre et présentaient zéro avis de vulnérabilité connu au moment du contrôle. |
| Studio et fichiers | Contrôles de type, limites de décompression, téléchargement privé, copies et export CSV. Les contrôles existants d’accès Storage et d’expiration d’URL signées ont été repris de la recette isolée. Les vérifications de structure et de taille ne constituent pas une analyse antivirus. |
| Hébergement et données des mineurs | Revue des configurations versionnées, des périmètres Preview et Production et des métadonnées fournisseurs accessibles. Les réglages WAF/DNS Cloudflare, la restauration à un instant donné sur la plateforme hébergée, le délai de reprise réel, la durée de conservation des journaux et les engagements contractuels de l’établissement restent à établir. |

## Preuves indépendantes

- Pile locale sur interfaces de bouclage avec PostgreSQL 17.12, GoTrue 2.199.0 et PostgREST 16.6. Une inscription et une connexion fictives ont abouti. L’enrôlement TOTP et la vérification ont produit une session `aal2` utilisable par PostgREST. La déconnexion locale a retiré la session de la base du fournisseur.
- PostgreSQL 17.12 a arbitré deux rattachements concurrents sur le dernier emplacement d’un message. Un seul a obtenu l’emplacement. Deux nouveaux appels identiques ont conservé les trois pièces attendues.
- Une seconde base PostgreSQL 17.12 a reçu les migrations de la tête de référence et le jeu de données fictives. L’annulation transactionnelle de la nouvelle migration a rétabli les contrats de session initiaux. La réapplication a conservé le nombre de profils et rendu disponibles les deux versions de la RPC.
- La CI, le connecteur, la recette Supabase et la restauration en environnement isolé ont chacune un passage réussi sur la tête de référence. Ce sont les résultats de la base de travail. [CI](https://github.com/rynrzd/STUDY/actions/runs/47447320481) · [Connecteur](https://github.com/rynrzd/STUDY/actions/runs/47447330098) · [Recette Supabase](https://github.com/rynrzd/STUDY/actions/runs/47447334202) · [Restauration](https://github.com/rynrzd/STUDY/actions/runs/47447298190)

## Vérification de la branche

Les 12 352 tests unitaires et les 436 tests SQL des 70 fichiers de la branche ont réussi. La compilation Next.js, le contrôle TypeScript et la vérification des frontières entre modules serveur et client ont abouti. ESLint a signalé deux avertissements préexistants sur des appels de console du connecteur et aucune erreur.

Les tests unitaires et SQL utilisent les données fictives du dépôt. Avec Node 24, depuis une copie propre de la branche, les contrôles correspondants sont reproductibles ainsi.

```sh
npm ci --ignore-scripts
npm run test:unite
node --test --test-concurrency=3 'tests/db/*.test.mjs'
npm run typecheck
npm run verifier:fuites-client
npm run lint
NEXT_TELEMETRY_DISABLED=1 APP_ENV=recette APP_ORIGIN=http://127.0.0.1:3101 npm run build
```

Les tests de connexion sous Chromium utilisent un serveur local de recette. Les dix scénarios du fichier `tests/navigateur/connexion.test.mjs` ont réussi. Les tests fonctionnels du connecteur et son test de consentement sous Chromium ont également réussi.

## Compatibilité et décision

Le nouveau serveur lit la RPC versionnée `study.auth_lire_session_v2` et dépend donc de la nouvelle migration. La première version de la RPC reste présente pour la compatibilité avec le serveur précédent. Les privilèges SQL et la conservation des données après suspension sont vérifiés en recette. Un retour à la version applicative précédente dans une future intervention réintroduirait ses anciens contrôles de session.

La branche désactive son déploiement Git automatique. Les métadonnées de l’hébergement et les réserves opérationnelles sont communiquées au demandeur dans la remise de l’audit. Aucune migration hébergée, restauration de production ou intervention sur les données des élèves n’a été effectuée.
