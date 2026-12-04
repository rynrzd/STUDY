# Réception infrastructure AvecStudy

Base de revue `4893619` (PR #110). Cette tête contient la #107. Le merge `a6c1b5f` ajoute les six commits de la #109, sans conflit. Les changements propres à cette branche concernent l’infrastructure, les accès et les performances. [Intégration #102](https://github.com/rynrzd/STUDY/pull/110) · [Mesures historiques #109](../multi-etablissements/MESURES.md)

## Ce qui a changé

- La remise numérique verrouille la copie par devoir et élève. Deux rendus de même clé reçoivent le même reçu. Des envois distincts obtiennent chacun un numéro. Le contrôle transactionnel vérifie le destinataire, l’appartenance active à la classe ou au groupe et le propriétaire du fichier. Les anciens fichiers sans rattachement restent acceptés uniquement pour leur propriétaire.
- La dépublication d’un devoir ayant reçu des copies est refusée par PostgreSQL, y compris pendant une remise numérique. Le serveur rapporte le résultat réel de l’écriture soumise à RLS.
- Le suivi professeur lit les corrections en lots et conserve les permissions des tables d’origine. Un téléchargement Storage interrompu sort au bout d’environ huit secondes et revient à son comportement de refus habituel. Le journal enregistre un contexte technique sans clé d’objet ni message fournisseur.
- La branche désactive le déploiement Git Vercel. Les procédures de sauvegarde, de déploiement et de retour arrière sont réunies dans [Exploitation](EXPLOITATION.md).

## Mesures isolées

Le banc #109 a été rejoué sur PostgreSQL 17 et PostgREST 16.6 dans Cloud (4 vCPU, 16 Gio). Les builds partagent la base et la passerelle. Les sessions, établissements, devoirs et fichiers sont fictifs. D’autres travaux locaux ont tourné pendant ces mesures. Le nombre d’appels est comparable et les latences réseau, Vercel et Supabase hébergées restent à mesurer.

| Charge | Réponses conformes #109 → candidat | p95 #109 → candidat | Appels PostgREST #109 → candidat |
| --- | ---: | ---: | ---: |
| 100 simultanées | 100 → 100 | 1,657 → 1,243 s | 506 → 506 |
| 500 simultanées | 500 → 500 | 6,860 → 5,338 s | 2 506 → 2 506 |
| 1 000 simultanées | 1 000 → 1 000 | 11,909 → 11,925 s | 5 001 → 5 001 |
| 100 étalées sur 20 s | 100 → 100 | 0,585 → 1,043 s | 507 → 507 |
| 500 étalées sur 20 s | 500 → 500 | 0,813 → 1,564 s | 2 508 → 2 508 |
| 1 000 étalées sur 20 s | 1 000 → 1 000 | 13,746 → 4,158 s | 5 003 → 5 003 |
| Suivi d’un devoir, 10 lectures, 30 corrections fictives vérifiées à chaque réponse | 10 → 10 | 0,482 → 0,664 s | 520 → 220 |

Le suivi passe de 310 à 10 appels à `feedback`, soit 97 % de moins. Les 58 % d’appels PostgREST économisés sur cette page n’ont pas réduit son p95 pendant ce passage. Le pic simultané à 1 000 reste au-dessus du seuil pilote de 2 s. [Pic](preuves/charge-pic.jsonl) · [Arrivées étalées](preuves/charge-etalee.jsonl)

| Écritures concurrentes | Réussies | p95 |
| --- | ---: | ---: |
| Publication du même devoir | 40/40 | 257 ms |
| Rejeu de la même remise | 40/40 | 63 ms |
| Remises distinctes du même élève | 40/40 | 114 ms |

Vingt connexions PostgreSQL maximum. Une publication, trois destinataires, une copie, 41 versions numérotées et 41 remises comptées. Le retour à l’état brouillon a été refusé après la remise. Le test porte sur les transactions SQL sous les rôles professeur et service. [Écritures](preuves/ecritures.jsonl)

Pannes injectées en loopback. PostgREST silencieux détecté en 2,55 s, session privée fermée en 6,15 s puis rétablie avec le même cookie, Auth silencieux détecté en 5,15 s sans pénalité. Le worker a repris un bail expiré une seule fois et l’ancien worker n’a pas pu le confirmer. Le client Storage a interrompu un corps bloqué en 8,01 s puis récupéré le fichier fictif au premier appel suivant. [Pannes du banc](preuves/charge-pic.jsonl) · [Panne Storage](preuves/panne-stockage.json)

## Services hébergés, constat du 4 décembre 2026

- **Supabase.** 97 migrations appliquées et 97 empreintes identiques à la branche. Cinq migrations restent à appliquer lors d’une bascule autorisée, dont la navigation #109 et la migration de cette PR. Les 138 tables des schémas `public`, `study` et `study_prive` ont RLS activée. L’advisor signale 15 tables volontairement sans politique d’accès direct et une protection contre les mots de passe compromis désactivée sur le plan Free. L’advisor de performance signale des clés étrangères non couvertes et des politiques permissives multiples. Une correction par lot sans mesure ajouterait du coût aux écritures.
- **Storage.** Quatre buckets privés et types MIME conformes. `generated-exports` hérite de la limite du projet et le plafond attendu de 100 Mio n’est pas garanti. Les autres limites de bucket correspondent au registre.
- **Saturation.** Capture instantanée Supabase à 5 connexions client sur 60, une active, aucun verrou en attente et 22,6 Mo de base. Les journaux agrégés sur 24 h n’ont retourné que des événements INFO. Sur Vercel production, la fenêtre consultée de 50 minutes a retourné trois événements INFO. Ces fenêtres ne couvrent pas les pointes réelles.
- **Variables Vercel.** Présence de `APP_ORIGIN`, `APP_ENV`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `SESSION_ENCRYPTION_KEY`, `STUDENT_ALIAS_DOMAIN`, `WORKER_DATABASE_URL`, `BILLING_MODE` et `CRON_SECRET`. Les noms sont marqués sensibles et les mêmes entrées ciblent production et preview. Cela exclut les écritures depuis ces aperçus jusqu’à séparation des valeurs. `SESSION_ENCRYPTION_KEY_VERSION` et la clé précédente sont optionnelles et deviennent nécessaires lors d’une rotation compatible. Aucun secret n’a été lu ni reproduit.
- **Consommation.** Vercel a montré huit déploiements récents `READY` pour `study`, tous des aperçus. Son API de facturation a répondu `costs_not_found`. Les consommations facturables, quotas restants et coûts projetés n’ont donc pas été établis. La branche ne déclenche pas de déploiement Git Vercel.
