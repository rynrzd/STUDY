# Recette multi-établissements

## Banc et périmètre

Comparaison du socle `13a2fef` de la PR #107 et du build applicatif `7ce890e`. Même banc local sous Node 24.22.3, PostgreSQL 17.12 et PostgREST 16.6, avec 4 vCPU et 16 Gio pour l’ensemble des services. Next sert un build de production en une instance, la passerelle limite ses connexions à 32 et PostgREST dispose de 12 connexions à la base. Les builds sont préchauffés avant chaque série. La base est commune et la migration additive est déjà présente pendant les deux séries.

Les données sont fictives. Le banc compte 38 établissements, dont deux avec des parcours scolaires peuplés et un troisième avec 1 200 comptes. Quatre profils fournissent les sessions authentifiées réutilisées par les utilisateurs virtuels. Le trafic mêle à parts égales accueil, connexion, état, cours de l’élève A, cours de l’élève B, classes du professeur, devoirs de l’élève A et administration. Une réponse conforme doit donner un HTTP 200 et le contenu attendu. Les deux pages de cours contrôlent aussi l’absence de la référence de l’autre établissement. Le délai HTTP maximal est de 30 secondes.

Le pic lance une requête par utilisateur au même instant. La série étalée répartit les départs sur 20 secondes et mesure le pic réel de requêtes en vol. L’exercice ne représente pas autant de comptes distincts ni un scénario d’écriture ou de dépôt en masse. L’outillage de charge compare le coût technique des deux versions sur la même machine, sans TLS ni latence de l’hébergeur.

## Pic simultané

| Utilisateurs simultanés | Réponses conformes avant → après | p95 avant → après | Appels PostgREST avant → après |
| ---: | ---: | ---: | ---: |
| 100 | 100 → 100 | 3,16 s → 1,84 s | 1 153 → 506 |
| 500 | 500 → 500 | 16,08 s → 6,85 s | 5 803 → 2 506 |
| 1 000 | 995 → 999 | 28,77 s → 14,68 s | 11 533 → 5 002 |

Au dernier palier, les cinq échecs du socle sont des redirections de session. Le candidat ne redirige plus les utilisateurs connectés. L’unique `503` vient de la sonde de disponibilité sous charge. Le volume décodé passe de 571,1 à 65,9 Mo et les appels PostgREST baissent de 57 %. Sur l’index d’administration, le nombre de lectures de listes de comptes passe de 38 à zéro et le corps HTML de 773,2 à 75,7 ko.

Le [passage intermédiaire](preuves/pic-intermediaire.jsonl) illustre la variabilité au même palier avec 355 réponses conformes pour le socle et 988 pour le build au délai de session de trois secondes. La série finale conserve les contrôles sur le contenu des deux établissements. Ses quantiles et erreurs par route figurent dans les [mesures brutes](preuves/pic.jsonl).

## Arrivées étalées sur 20 secondes

| Utilisateurs virtuels | Réponses conformes avant et après | Pic en vol avant → après | p95 avant → après | Appels PostgREST avant → après |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 100 sur 100 | 2 → 2 | 134 ms → 80 ms | 1 154 → 507 |
| 500 | 500 sur 500 | 6 → 4 | 146 ms → 96 ms | 5 805 → 2 508 |
| 1 000 | 1 000 sur 1 000 | 78 → 7 | 1 871 ms → 102 ms | 11 628 → 5 003 |

Au dernier palier, le candidat sert 50 requêtes par seconde. Le pic en vol diminue avec la latence. Pour un lancement, ces résultats soutiennent un pilote progressif. Les 14,68 s au pic simultané dépassent l’objectif proposé pour les parcours courants et la recette ne couvre pas encore une rentrée à l’échelle de plusieurs établissements. [Mesures brutes des arrivées étalées](preuves/arrivees-etalees.jsonl)

## Correctifs et coûts observables

- La page d’administration charge 25 établissements à la fois et le nombre de comptes en une lecture groupée. Les listes de membres, les formulaires et les pages suivantes s’ouvrent à la demande. Le test vérifie l’accès au 1 200e compte, l’absence des comptes sur l’index et le refus d’accès sous session élève. Chromium vérifie la navigation au clavier entre établissements et pages de comptes, l’ouverture des actions et la largeur d’affichage à 390 et 1 280 px. [Mesure navigateur](preuves/administration-navigateur.json)
- La navigation regroupe quatre lectures en une RPC `security invoker`. Les politiques RLS restent actives. Les tests comparent les contextes, les notifications, les messages et les préférences entre l’ancienne lecture et la RPC, contrôlent deux établissements et vérifient le refus de l’appel anonyme. Un schéma PostgREST en transition utilise les lectures historiques.
- La session est relue une fois par rendu sur le serveur et son délai maximal est de six secondes. Ce délai a été ajusté après 12 redirections prématurées sur 1 000 requêtes au palier suivant le premier correctif. Une interruption de la lecture ferme l’espace privé jusqu’au retour du service. Le journal distingue désormais l’expiration du délai de lecture.
- Les feuilles de style versionnées peuvent être réutilisées entre les pages. Les règles de cache et d’autorisation des données personnelles sont conservées. Les mesures d’octets du banc comptent les corps HTML ou JSON décodés et n’incluent ni compression réseau ni actifs CSS du premier chargement. Les budgets navigateur mesurent ce premier chargement séparément.
- Le réveil du worker traite la file. Le cron et l’ancien point d’entrée exécutent aussi l’entretien. Les réveils évitent donc trois opérations de maintenance par appel, sous réserve de la fenêtre de mutualisation de publication. Les traitements conservent leurs baux et la confirmation reste conditionnée au bail valide.
- Les nombres d’appels, les octets et les durées sont des indicateurs de consommation. Le coût facturé dépend des fonctions, caches, quotas et tailles d’objets réellement observés sur Vercel et Supabase. Aucun service supplémentaire ni changement de plan n’a été utilisé.

## Restauration réelle

Le [workflow de restauration](https://github.com/rynrzd/STUDY/actions/runs/47287511751) a capturé la pile source, arrêté et supprimé ses volumes, puis installé une cible vide. La cible a échoué à retrouver le compte élève et les objets source avant restauration. La reprise a comparé 140 tables et restauré 41 lignes, dont les données de l’établissement et du témoin. Quatre comptes ont pu se reconnecter à Auth. Le scénario contient deux classes, un espace matière, une séance et un devoir. Deux fichiers privés ont gardé leur SHA-256 et les lectures croisées ont été refusées.

La capture a pris 952 ms et la reprise vérifiée 1 011 ms. Environ 25 s se sont écoulées entre la fin de la capture et la vérification finale, réinstallation de la pile comprise. Les [journaux du job](https://github.com/rynrzd/STUDY/actions/runs/47287511751/job/144887652494) contiennent le JSON de synthèse.

L’exercice restaure une pile dédiée vide. Une restauration sélective dans une base de production déjà peuplée, le volume d’une année scolaire et le délai de reprise contractuel restent à valider avec un jeu représentatif. Le scénario de restauration ne comporte pas de facteur MFA enrôlé. Les parcours MFA et la révocation sont exercés séparément dans la recette connectée.

## Reprise après panne

| Panne injectée | Vérification |
| --- | --- |
| PostgREST ne répond plus | L’état public passe en `503` après 2,59 s et revient à `200` après le délai de cache dégradé. |
| La lecture de session ne répond plus | Le parcours privé redirige vers la connexion après 6,06 s sans exposer le cours. Après rétablissement, le même cookie retrouve le cours de son établissement. |
| GoTrue renvoie `503` ou ne répond pas | La connexion à un compte connu ou inconnu renvoie une indisponibilité sans pénalité. La panne silencieuse est détectée en 5,02 s. Un mauvais identifiant après rétablissement suit le traitement normal. Le test utilise le vrai client Supabase vers un transport HTTP de recette. |
| La prise d’un travail échoue | Le point d’entrée renvoie `503`, puis `200` à la reprise. Le réveil ciblé ne lance pas l’entretien. |
| Un processus est arrêté après prise d’un bail PostgreSQL | Un autre processus ne reprend rien avant expiration. Après expiration, il reprend une fois et l’ancien bail ne peut plus confirmer le travail. |
| Le navigateur perd puis retrouve sa connexion | Le scénario PWA coupe le transport HTTP du navigateur et de son service worker, contrôle l’écran hors ligne et l’absence de donnée privée en cache, puis recharge après reprise sur Chromium, Firefox et WebKit. |

## Régressions du socle

- TypeScript, contrôle des fuites client, lint et compilation réussis. Les 12 307 tests unitaires passent. [Job code et compilation](https://github.com/rynrzd/STUDY/actions/runs/47288532286/job/144891129358)
- Les 424 tests SQL passent, dont la parité et le cloisonnement de la navigation groupée. [Job migrations et isolation RLS](https://github.com/rynrzd/STUDY/actions/runs/47288532286/job/144891129825)
- Les six scénarios publics bureau et mobile respectent les cinq budgets de la #106. Le LCP mobile à cache froid est passé de 0,44 à 1,06 s sur l’accueil, de 0,84 à 1,32 s sur la connexion et de 0,84 à 1,31 s sur l’inscription professeur. Les séries ont tourné sur deux runners GitHub, avec le même protocole et un budget de 2,50 s. Les trois moteurs passent la vérification PWA. [Mesures de la #106](https://github.com/rynrzd/STUDY/actions/runs/47235939462/job/144714941032) · [Mesures et PWA du candidat](https://github.com/rynrzd/STUDY/actions/runs/47288601661/job/144891252312)
- Les 175 contrôles de l’interface à sept largeurs et la suite navigateur de la #106 passent. L’audit npm complet et celui de production ne signalent aucune vulnérabilité connue au passage. Les 43 contrôles Python/SQL de la banque passent. [Recette connectée, jobs interface, navigateur et dépendances](https://github.com/rynrzd/STUDY/actions/runs/47288601661)

Les scripts et étapes sont détaillés dans la [procédure de lancement](LANCEMENT.md).
