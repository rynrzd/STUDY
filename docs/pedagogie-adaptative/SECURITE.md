# Sécurité du périmètre pédagogique

## Autorisations

Les lectures passent par `clientUtilisateur(jeton)`. Le moteur ne prend jamais une identité ou un rôle du formulaire comme preuve. Les RPC d'ouverture et de tentative revérifient l'appartenance au cours, l'archivage, l'année courante et la publication. Une ancienne version ne peut pas ouvrir une nouvelle séance adaptative.

Les fonctions privilégiées ont un `search_path` figé, un contrôle de l'appelant et aucun droit `PUBLIC`/`anon` ajouté. `pedagogie_deriver` est **security invoker**, sous les politiques Studio existantes ; elle ne donne pas de nouveau droit sur un document. Aucune RLS n'est désactivée.

| Cas | Preuve |
|---|---|
| Préférences d'un autre élève/professeur | Tests SQL : lignes invisibles et usurpation refusée |
| Session d'autrui ou version absente du plan | Refus SQL et contrôle HTTP connecté |
| Deux ouvertures concurrentes | Même ID de séance via deux RPC HTTP réelles |
| Deux réponses concurrentes avec clés différentes | Même tentative et une ligne en base |
| Modification/archivage, changement de classe | Tests négatifs SQL sur l'ancienne ressource |
| Support dérivé privé | Professeur B exclu via PostgREST ; original inchangé en base |
| Statistiques professeur | Affectation requise ; élèves et autre professeur refusés |
| Pagination/historiques longs | 600 évaluations ailleurs, réponses rédigées, date future, 113 exercices en pages, dernière version seule et révocation ; tests SQL |
| Nouvelle séance volontaire | Source inconnue refusée par l’action, zéro tentative préremplie, ancien bilan conservé ; navigateur et base |
| Copies officielles | Octets PDF réellement reçus par auteur/professeur ; 404 sans nom de fichier pour camarade et autre classe ; correction individuelle publiée/retirée |
| Auth/Storage | 27 contrôles du harnais #102 rejoués sur services locaux réels |

Les agrégats portent sur les élèves actuellement inscrits et les 90 derniers jours. Ils sont masqués sous cinq participants. Le nombre à revoir est lui-même masqué sous cinq. Aucun nom, copie ou réponse n'est retourné ; aucun drill-down individuel n'a été ajouté. Une absence d'évaluation reste distincte d'un échec.

## Limites et intégrité

Tentative : objet JSON de 16 000 octets maximum, 60 nouveaux événements/minute/élève. Ouverture : 2/5/10 IDs selon durée, sans doublon/null, 10 nouvelles séances/minute. Dérivation : corps de 200 000 octets, 200 blocs, 10 créations/minute. Les rejeux autorisés ne créent pas de nouvel événement. Les verrouillages transactionnels couvrent aussi le premier état de notion, avant l'existence d'une ligne à verrouiller.

Les deux RPC de lecture sont `security invoker`, n’acceptent aucun identifiant de profil et n’accordent aucun droit `anon`. Le curseur borne à cent activités ; les observations sont bornées par notion, sans charger tout l’historique.

Les données personnelles ne sont pas dupliquées dans un nouveau profil. Les préférences sont supprimables par leur propriétaire et en cascade à la suppression du profil. Les tentatives historiques et les règles de conservation existantes sont conservées. Aucune nouvelle durée de conservation globale, conformité RGPD ou capacité d'effacement d'établissement n'est déclarée certifiée par ce lot.

## Recette isolée et nettoyage

Seules des bases locales jetables et des identités synthétiques ont été utilisées. Les scripts connectés refusent une URL non locale et exigent `APP_ENV=recette` et `STUDY_ENV_ISOLE=1`. Les comptes Auth sont confirmés administrativement pour ce terrain, sans courrier à une personne réelle.

Le démontage des exercices synthétiques doit supprimer des versions publiées. Le helper dédié suspend **le seul déclencheur de suppression de version publiée**, dans une transaction locale protégée par ces garde-fous, puis le rétablit ; un rollback rétablit aussi le DDL. Il ne change ni RLS ni journal d'audit. Les suppressions utilisent les seuls établissements créés en mémoire par le scénario. Le rapport vérifie ensuite l'absence des profils synthétiques. Ce helper n'est pas une API produit ni une procédure d'effacement de production.

Le premier démarrage Supabase CLI a échoué faute d'espace à l'extraction de l'image PostgreSQL sous Docker VFS. Une pile PostgreSQL 17 légère a permis GoTrue/PostgREST/Storage/Mailpit réels. Ce résultat ne vaut pas certification de configuration d'un projet Supabase hébergé. Les services temps réel, Google, iCloud et Safari restent hors preuve de ce lot.
