# Réception infrastructure AvecStudy

Base de revue `4893619` (PR #110). Cette tête contient la #107. Le merge `a6c1b5f` ajoute les six commits de la #109, sans conflit. Les changements propres à cette branche concernent l’infrastructure, les accès et les performances. [Intégration #102](https://github.com/rynrzd/STUDY/pull/110) · [Mesures historiques #109](../multi-etablissements/MESURES.md)

## Ce qui a changé

- La remise numérique verrouille la copie par devoir et élève. Deux rendus de même clé reçoivent le même reçu. Des envois distincts obtiennent chacun un numéro. Le contrôle transactionnel vérifie le destinataire, l’appartenance active à la classe ou au groupe et le propriétaire du fichier. Les anciens fichiers sans rattachement restent acceptés uniquement pour leur propriétaire.
- La dépublication d’un devoir ayant reçu des copies est refusée par PostgreSQL, y compris pendant une remise numérique. Le serveur rapporte le résultat réel de l’écriture soumise à RLS.
- Un rendu privé partage la lecture de session entre l’identification et la récupération du jeton. L’autorisation et la révocation sont relues à la requête suivante. Le suivi professeur lit les corrections en lots et conserve les permissions des tables d’origine. Un téléchargement Storage interrompu sort au bout d’environ huit secondes et revient à son comportement de refus habituel. Le journal enregistre un contexte technique sans clé d’objet ni message fournisseur.
- La branche désactive le déploiement Git Vercel. Les procédures de sauvegarde, de déploiement et de retour arrière sont réunies dans [Exploitation](EXPLOITATION.md).

## Mesures isolées

Le banc #109 a été rejoué sur PostgreSQL 17 et PostgREST 16.6 dans Cloud (4 vCPU, 16 Gio). Les builds partagent la base et la passerelle. Les sessions, établissements, devoirs et fichiers sont fictifs. Les temps ont varié selon les passages et la contention locale. Les chiffres suivants sont ceux du candidat final. Le premier passage, avant mutualisation de la session, est conservé dans le commit `7a0f9b3`. Les latences réseau et Vercel/Supabase hébergées restent à mesurer.

| Charge | Réponses conformes #109 → candidat | p95 #109 → candidat | Appels PostgREST #109 → candidat |
| --- | ---: | ---: | ---: |
| 100 simultanées | 100 → 100 | 1,953 → 1,606 s | 506 → 417 |
| 500 simultanées | 500 → 500 | 6,203 → 7,073 s | 2 506 → 2 067 |
| 1 000 simultanées | 601 → 1 000 | 9,905 → 12,821 s | 2 461 → 4 126 |
| 100 étalées sur 20 s | 100 → 100 | 0,257 → 0,085 s | 507 → 418 |
| 500 étalées sur 20 s | 500 → 500 | 0,462 → 0,153 s | 2 508 → 2 069 |
| 1 000 étalées sur 20 s | 1 000 → 1 000 | 0,108 → 0,137 s | 5 003 → 4 128 |
| Suivi d’un devoir, 10 lectures, 30 corrections fictives vérifiées à chaque réponse | 10 → 10 | 0,799 → 0,182 s | 520 → 190 |

Le suivi passe de 310 à 10 appels à `feedback`, soit 97 % de moins. La charge étalée à 1 000 fait 17,5 % d’appels PostgREST en moins. La référence a subi des erreurs de transport, des réponses 503 et des redirections au plus haut pic. Son p95 inclut ces erreurs et ses appels PostgREST couvrent moins de parcours terminés. Le p95 du candidat à ce pic dépasse le seuil pilote de 2 s. [Pic](preuves/charge-pic.jsonl) · [Arrivées étalées](preuves/charge-etalee.jsonl)

| Écritures concurrentes | Réussies | p95 |
| --- | ---: | ---: |
| Publication du même devoir | 40/40 | 257 ms |
| Rejeu de la même remise | 40/40 | 63 ms |
| Remises distinctes du même élève | 40/40 | 114 ms |

Vingt connexions PostgreSQL maximum. Une publication, trois destinataires, une copie, 41 versions numérotées et 41 remises comptées. Le retour à l’état brouillon a été refusé après la remise. Le test porte sur les transactions SQL sous les rôles professeur et service. [Écritures](preuves/ecritures.jsonl)

Pannes injectées en loopback. PostgREST silencieux détecté en 2,56 s, session privée fermée en 6,11 s puis rétablie avec le même cookie, Auth silencieux détecté en 5,01 s sans pénalité. Le worker a repris un bail expiré une seule fois et l’ancien worker n’a pas pu le confirmer. Le client Storage a interrompu un corps bloqué en 8,01 s puis récupéré le fichier fictif au premier appel suivant. [Pannes du banc](preuves/charge-pic.jsonl) · [Panne Storage](preuves/panne-stockage.json)

## Restauration et comptes

La pile Supabase CLI standard a échoué à l’extraction de son image PostgreSQL sur ce Docker local. Le scénario du dépôt a été rejoué sur PostgreSQL 17.12 Alpine, GoTrue 2.199.0, PostgREST 16.6 et Storage 1.103.0, avec des conteneurs dédiés et une passerelle loopback. La source a été supprimée avant installation de la cible. La vérification a couvert 141 tables et 41 lignes restaurées, quatre reconnexions Auth, deux classes, une séance, un devoir et deux fichiers privés avec empreintes identiques. L’accès croisé est resté refusé. Capture 1,37 s, reprise 1,33 s et 52,4 s de bout en bout avec réinstallation. La taille d’une année et une restauration sélective dans une base active restent à valider. [Restauration](preuves/restauration-etablissement.json)

Sur la cible restaurée, le TOTP invalide a été refusé, l’administrateur est passé en AAL2, puis le compte élève s’est connecté en AAL1. GoTrue a accepté les vrais OTP d’inscription et d’invitation et refusé les mauvais codes et les rejeux. Ce passage a généré les jetons par l’API locale. La livraison par Mailpit, l’inscription navigateur, le changement de compte applicatif et la révocation sont couverts par la recette de la tête #110. Le facteur testé a été enrôlé après restauration. [Auth locale](preuves/auth-locale.json) · [Recette #110](https://github.com/rynrzd/STUDY/actions/runs/47322826410)

Les 27 contrôles du scénario Auth/Storage HTTP passent sur la cible. Ils couvrent le dépôt, le téléchargement BFF, les permissions entre professeurs, l’accès direct Storage, l’expiration de l’URL signée et la révocation. Chromium Playwright a reproduit la perte réelle de connexion de l’application et de son service worker, l’écran 503 hors ligne, l’absence de cache privé et le retour à l’accueil. Les trois moteurs restent couverts sur la #110. [Auth/Storage HTTP](preuves/auth-storage.json) · [PWA Chromium](preuves/pwa-chromium.txt)

Rejouer les essais Auth après la restauration et avant le nettoyage du coffre avec `node scripts/recette-isolee/lancer.mjs -- node scripts/recette-multi/auth-apres-restauration.mjs`.

## Vérifications du candidat

Compilation Next.js, TypeScript, lint et contrôle des frontières serveur/client réussis. Les 12 335 tests unitaires passent. Sur 69 fichiers SQL/RLS, 68 passent au premier passage. Le test de publication restant utilisait un devoir déjà rendu comme brouillon. Son jeu de données utilise désormais un brouillon distinct et vérifie aussi le refus de dépublication du devoir remis. Les deux tests de ce fichier passent au rejeu. Les 102 migrations passent depuis une base de recette vide et leur vérification ne trouve aucune migration supplémentaire à appliquer. Les audits npm complet et production retournent zéro vulnérabilité connue.

## Services hébergés, constat du 4 décembre 2026

- **Supabase.** 97 migrations appliquées et 97 empreintes identiques à la branche. Cinq migrations restent à appliquer lors d’une bascule autorisée, dont la navigation #109 et la migration de cette PR. Les 138 tables des schémas `public`, `study` et `study_prive` ont RLS activée. L’advisor signale 15 tables volontairement sans politique d’accès direct et une protection contre les mots de passe compromis désactivée sur le plan Free. L’advisor de performance signale des clés étrangères non couvertes et des politiques permissives multiples. Une correction par lot sans mesure ajouterait du coût aux écritures.
- **Storage.** Quatre buckets privés et types MIME conformes. `generated-exports` hérite de la limite du projet et le plafond attendu de 100 Mio n’est pas garanti. Les autres limites de bucket correspondent au registre. La lecture de `storage.objects` a retourné zéro objet pour ce projet lors du contrôle.
- **Saturation.** Capture instantanée Supabase à 5 connexions client sur 60, une active, aucun verrou en attente et 22,6 Mo de base. Les journaux agrégés sur 24 h n’ont retourné que des événements INFO. Sur Vercel production, la fenêtre consultée de 50 minutes a retourné trois événements INFO. Ces fenêtres ne couvrent pas les pointes réelles.
- **Variables Vercel.** Présence de `APP_ORIGIN`, `APP_ENV`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SESSION_ENCRYPTION_KEY`, `STUDENT_ALIAS_DOMAIN`, `WORKER_DATABASE_URL`, `BILLING_MODE` et `CRON_SECRET`. Les noms sont marqués sensibles et les mêmes entrées ciblent production et preview. Cela exclut les écritures depuis ces aperçus jusqu’à séparation des valeurs. `SESSION_ENCRYPTION_KEY_VERSION` et la clé précédente sont optionnelles et deviennent nécessaires lors d’une rotation compatible. Aucun secret n’a été lu ni reproduit.
- **Consommation.** Vercel a montré huit déploiements récents `READY` pour `study`, tous des aperçus. Son API de facturation a répondu `costs_not_found`. Les consommations facturables, quotas restants et coûts projetés n’ont donc pas été établis. Le projet `study` ne répertoriait aucun déploiement pour la branche après le premier push.
