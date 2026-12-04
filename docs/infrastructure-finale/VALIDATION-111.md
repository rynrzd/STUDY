# Dernière validation de la PR #111

La reprise part de `24055bf`. Le serveur Next.js, PostgreSQL, PostgREST et Storage ont tourné sur le loopback, avec des établissements, comptes et PDF fictifs. L’ancienne version de l’application a été recompilée pour vérifier le retour arrière sur le schéma conservé.

## Remises HTTP et usages scolaires

Chromium a soumis le formulaire normal. Le banc a ensuite reproduit l’action HTTP multipart de ce build avec un PDF généré de 149 411 octets. Huit envois concurrents portant sur la même remise renvoient le même reçu. Un seul objet reste dans Storage, et les sept dépôts redondants sont écartés. Quatre nouveaux envois simultanés obtiennent chacun leur version. La copie téléchargée est identique au PDF d’origine. Un autre établissement reçoit un refus pour l’envoi et un 404 pour le téléchargement. Sur le build antérieur `24055bf`, la preuve et le téléchargement créés par le candidat restent utilisables. [Résultats bruts](preuves/usages-scolaires.jsonl)

Le terrain compte dix classes fictives de 30 élèves, réparties entre deux établissements. Chaque élève ouvre une liste de cours ou de devoirs et consulte un devoir. Un élève sur cinq dépose un PDF et relit sa preuve. Les départs sont répartis sur 25 secondes avec une pause entre les gestes. Les sessions synthétiques exercent le BFF, PostgREST et RLS avec des droits distincts par élève. La connexion simultanée et les délais réseau des établissements restent hors de ce passage.

| Élèves | Réponses conformes | p95 liste | p95 devoir | p95 remise | p95 preuve |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 30 | 72/72 | 86 ms | 90 ms | 198 ms | 89 ms |
| 100 | 240/240 | 107 ms | 107 ms | 253 ms | 108 ms |
| 300 | 720/720 | 105 ms | 108 ms | 227 ms | 126 ms |

Un dépôt redondant est supprimé après preuve de son absence des versions remises. Si PostgREST perd la réponse, le fichier est conservé jusqu’au rapprochement avec la copie. Si Storage refuse la suppression, la ligne écartée conserve le chemin de l’objet et un contexte technique est journalisé. Le runbook décrit ce rapprochement. [Exploitation](EXPLOITATION.md)

## Sauvegarde, restauration et retour arrière

La capture et la restauration ont été rejouées sur une pile locale dédiée avec PostgreSQL 17.12 Alpine et les images GoTrue, PostgREST et Storage de recette. Les volumes de la source ont été supprimés. Une cible neuve a restauré 44 lignes et trois objets privés, puis vérifié 141 tables, les quatre connexions, les empreintes des fichiers, le reçu de remise d’origine et les refus inter-établissements. La capture a duré 1,12 s, la reprise 1,15 s et le cycle de réinstallation et reprise 41,8 s. Les 103 migrations ont été appliquées depuis vide et concordent au second passage. [Restauration avec copie et reçu](preuves/restauration-avec-remise.json)

Le retour applicatif local vers `24055bf` conserve le schéma et relit le reçu et les octets créés par la version candidate. Les durées concernent le petit établissement fictif. La reprise en place d’une année de données, la promotion des domaines et la bascule de production nécessitent une recette dédiée et restent hors de l’essai. [Procédure d’exploitation](EXPLOITATION.md)

## Vercel Preview et Production

Les métadonnées du projet `study` exposent 17 entrées sensibles communes aux cibles Preview et Production, sans portée par branche. Elles comprennent l’URL Supabase, la clé de service, la chaîne PostgreSQL, la clé de session et le secret du cron. Les messages de contrôle contiennent les noms détectés uniquement. Un essai local de compilation avec une valeur fictive a confirmé le refus et l’absence de la valeur dans la sortie.

Le candidat bloque la compilation et le démarrage quand Vercel annonce `VERCEL_ENV=preview` avec une liaison privée. Un aperçu public peut compiler sans ces liaisons. Les écritures de recette tournent sur une pile locale ou CI jetable. Les configurations partagées du projet et les aperçus historiques des autres branches restent hors de la modification. La séparation effective dans le tableau de bord reste à réaliser avant toute recette hébergée avec comptes. [Variables Vercel](https://vercel.com/docs/environment-variables)

## Estimation de coûts

Supabase annonce **Free** pour le projet interrogé. La mesure en lecture seule relève 22,63 Mo de base et zéro objet enregistré. Les quotas Free publiés comprennent 500 Mo de base, 1 Go de fichiers, 5 Go de transfert et 50 000 utilisateurs actifs mensuels. Le plan prévoit une suspension possible par inactivité et des limites de sauvegarde gérée. Le plan Pro démarre à **25 USD/mois**. [Tarifs Supabase](https://supabase.com/pricing) · [Conditions de production Supabase](https://supabase.com/docs/guides/platform/going-into-prod)

Le pilote de référence suppose 20 séquences mensuelles de 300 élèves, dont 60 remises par séquence. Cela projette **14 400 réponses HTTP d’application**, environ **1,14 Go de réponses décodées** et **0,179 Go de PDF conservés par mois**. Un téléchargement de chaque copie par un professeur ajoute environ 0,179 Go de transfert Storage. Le plafond de 1 Go est atteint après environ cinq à six mois au même rythme avec ces seules copies. Les fichiers de cours, versions remplacées et sauvegardes réduisent cette marge. Les octets de réponse décodés ne mesurent ni le transfert compressé Vercel ni le trafic PostgREST vers Supabase.

Vercel Hobby publie 1 million d’invocations, 4 h de CPU actif, 360 Go-heures mémoire et 100 Go de transfert CDN inclus. À titre d’ordre de grandeur, avec 100 ms de CPU actif et 0,5 s de mémoire provisionnée à 2 Go par réponse, le trafic testé représenterait 0,4 h de CPU et 4 Go-heures sur le mois. Aux tarifs Pro de Paris, cela équivaut à environ **0,14 USD** de calcul et d’invocations avant crédit. Ce scénario repose sur des hypothèses de calcul et exclut le trafic CDN et les autres projets du compte. Le prix public Vercel Pro démarre à **20 USD/mois**, soit **45 USD/mois** de base pour le scénario Vercel Pro et Supabase Pro avec un siège et un projet, avant taxes et options. [Vercel Pricing](https://vercel.com/pricing) · [Usage et tarifs Functions](https://vercel.com/docs/functions/usage-and-pricing)

L’estimation est compatible avec un surcoût d’usage nul dans les enveloppes gratuites applicables. L’API de facturation Vercel a renvoyé `costs_not_found` sur novembre. Le plan Vercel et les compteurs facturables mensuels des deux services restent à confirmer dans leurs tableaux de bord avant ouverture. Aucun abonnement ni dépassement payant n’a été engagé.
