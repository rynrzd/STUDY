# Reprise de la PR #100 pour la mission #102 — 4 décembre 2026

## Révision et périmètre

Départ : `188aebc4bcabf0ca3a71e76bc08fa142141614b0`. `main=321d82b` est déjà ancêtre de la branche. Aucune réécriture, fusion dans main, migration distante ou mise en production.

Correctifs : `aef1e9f` (harnais navigateur), `506e855` (cible tactile) et `a5e5676` (réponse du formulaire Studio, sans confusion avec l’activité de session). Les branches #104, #107 et #108 restent séparées. La présence de leurs preuves ne valide pas leur intégration à #100.

## Anomalies reproduites et corrigées

| Anomalie | Gravité | Cause et correction | Vérification |
|---|---|---|---|
| Sept parcours interrompus dans le run 47304405802 | P0 recette | Le harnais refuse un flux RSC annulé après revalidation sur place. Il attend désormais la fin du cycle disabled du bouton réellement soumis avant de laisser le scénario contrôler le résultat métier. Les erreurs réseau différentes d'ERR_ABORTED restent refusées. | Huit cas positifs et quatre cas négatifs, vrai Chromium et serveur HTTP synthétique. |
| Confusion page/action dans la détection de navigation | P0 harnais | Une destination d'action différente du chemin de départ pouvait être confondue avec une navigation accomplie. La comparaison porte désormais sur la page de départ. | Une action annulée sans rendu est explicitement refusée ; le résultat reste « En attente ». |
| Deux marqueurs `seance-valider` dont un masqué | P1 harnais | Filtre de visibilité sur le bouton, sans `.first()` : deux boutons visibles restent une erreur. La création Studio utilise le même helper. | Cas masqué/visible accepté, deux formulaires visibles refusés. |
| Lien « Voir tout » de l'agenda professeur à 21 px | P1 mobile | Cible portée à 44 px de haut, sans changement de parcours ni de design global. | Assertion connectée conservée ; résultat à lire dans le run de la tête finale. |

Les assertions métier existantes, lectures en base, interdictions interclasses, contrôles de copies et conditions de nettoyage sont conservés. Une fin de cycle React signifie seulement que l'action a été rendue, jamais que la publication ou la remise a réussi.

## Validations locales acquises

Sur les sources applicatives de `506e855` : typecheck, lint, build de production, **12 312 tests unitaires, 422 SQL/RLS, 31 tests navigateur**, 12 régressions du harnais, **120 contrôles UI** à cinq largeurs, audits npm complet et production à zéro vulnérabilité connue. Contrôles disciplinaires : 43 Python/SQL NSI, 11 recalculs SVT, 17 SES. Six cas de performance publics passent : trois mesures par page et profil, LCP médian de 292 à 1 184 ms, CLS 0 et JS de 164 469 à 209 049 octets. Ce sont des mesures localhost sous charge synthétique, pas des données terrain.

[Résumé structuré](preuves/finalisation-2026-12-04/validation.json), [12 régressions du harnais](preuves/finalisation-2026-12-04/attente-actions.txt), [mesures brutes](preuves/finalisation-2026-12-04/performance.json), [rapport UI et limites](preuves/reprise-design/apres/rapport.json). Captures mobiles de l’inscription et de la leçon effectivement inspectées. Le premier essai UI visait le build sans les aperçus de développement et a été interrompu ; le rejeu dans le mode prévu par le workflow a passé les 120 assertions, sans modification de celles-ci.

La recette Auth/Storage complète de cette reprise n’est **pas certifiée par ces résultats locaux**. Les deux workflows sur le **SHA complet de la tête finale** sont l’autorité pour la compilation, SQL/RLS et les parcours connectés : [historique CI de cette branche](https://github.com/rynrzd/STUDY/actions?query=branch%3Acodex%2Fenrichir-banque-2026-12-01). Les liens du run exact et son verdict sont consignés dans la description de la PR après observation. Aucun succès n’est déduit d’un ancêtre ni d’un passage partiel.

La première exécution unitaire dans le sandbox échouait sur les processus enfants et ne donnait que des résultats par fichier. Le rejeu avec le runner Node réel hors de cette restriction a effectivement exécuté les 12 312 tests. Aucune assertion n'a été modifiée pour ce problème d'environnement.

## Correctifs supplémentaires révélés par le premier rejeu connecté

Le journal du run [47316364353](https://github.com/rynrzd/STUDY/actions/runs/47316364353/job/144984356547), interrompu par la publication documentaire suivante, a été relu. Il ne vaut pas une recette réussie. Les contrôles auparavant inaccessibles ont révélé les anomalies suivantes :

| Anomalie | Cause / correction | Preuve et portée |
|---|---|---|
| Plusieurs formulaires de leçon visibles | Le clic sur le conteneur de choix ouvrait un mode, puis un deuxième raccourci de chapitre. Les scénarios ciblent maintenant `#creer-une-seance` dans le cours explicitement choisi. Le chapitre sélectionné est aussi vérifié en base. | `9726d6b` ; les sélecteurs génériques ambigus restent refusés. |
| Téléchargements 307 ou faux 200 de connexion | APIRequestContext ne transmet pas le cookie Secure loopback comme Chromium. Les lectures passent par fetch depuis la page, avec cookie réel, redirection manuelle et vérification de l’origine. Aucun refus 404 n’est converti en succès ; la correction commune publiée vérifie aussi les octets exacts. | 16 régressions du harnais, dont cookie Secure, octets binaires exacts, redirection anonyme et refus 404/hors origine. |
| Notifications absentes après publication/correction | La lecture V6 n’appelait plus le RPC de rattrapage. Réemploi ciblé du correctif de #107 sur l’accueil et la page Notifications, avec le jeton de l’élève et ses RLS. | `93d0b31` ; trois tests de transport vérifient ordre RPC/lecture, filtres, jeton utilisateur et maintien de la lecture si le rattrapage est refusé. |
| Case « fait » inaccessible pour revenir en arrière | L’action supprime le devoir des priorités. La fiche du devoir affiche désormais sa case personnelle et charge son état exact, même au-delà de 500 autres devoirs faits. | `66aee98`, correctif compatible repris de #107 ; assertions SQL et accès croisés conservés. |
| Soumission de correction sans état d’attente | Les boutons de correction restaient actifs pendant la Server Action. Ils sont désactivés pendant `useActionState` ; le cycle de rendu devient observable et les doubles envois sont bloqués. | `c067c80` ; publication/remise et preuves en base à réceptionner dans le run final. |
| Marqueurs de notifications/modération périmés et bouton papier ambigu | Parcours vers les vrais onglets et le bouton de la ligne du bon élève ; contrôles métier inchangés. | `9726d6b`, réemploi du harnais correspondant de #107 sans modifier sa branche. |

**12 315 tests unitaires**, typecheck, lint, contrôle client et **16 régressions de harnais** passent sur les sources de `9726d6b`. Le build de production local passe également. La recette connectée finale est contrôlée séparément. Les 31 tests navigateur, 120 contrôles UI, 422 SQL/RLS et six budgets du premier lot restent des preuves de ce premier lot ; ils ne sont pas automatiquement attribués aux nouveaux correctifs applicatifs.

[Régressions HTTP et actions](preuves/finalisation-2026-12-04/attente-actions-2.txt). Les emprunts à #107 sont limités aux défauts effectivement reproduits ; aucune fusion de branche ni intégration de #108 n’a eu lieu.

## Pile locale

Le driver Docker `vfs` saturait le disque en matérialisant les 28 couches de `public.ecr.aws/supabase/postgres:17.12.0.006`. L'image a été exportée avec crane 0.20.7 pour linux/amd64, puis rechargée avec une seule couche. Rootfs : 1 179 492 352 octets, SHA-256 `9dcfb17c51944121fa8ffeba76fddee99dd9326f0922c69251a52221694e5398`. La configuration d'exécution originale est conservée. Aucun registre, daemon ou réglage global de sécurité n'est modifié. Les deux archives temporaires créées ici sont supprimées après chargement ; aucun volume de données n'est supprimé.

Les premiers démarrages ont ensuite échoué sur des sondes GoTrue/Storage envoyées au proxy (HTTP 403) et le chargement interne du modèle de courriel (HTTP 400). Les variantes **locales** ajoutent un wrapper wget limité aux URL de santé loopback, lisible/exécutable (0755), et un wrapper d’entrée Auth qui complète NO_PROXY avec les noms des conteneurs locaux. Le contrôle direct de GoTrue répondait HTTP valide. Aucun healthcheck n’est ignoré ; la pile complète doit devenir saine avant toute certification. Le dernier essai a montré que l’ajout de l’ENTRYPOINT Auth avait réinitialisé son CMD : le service sortait sans lancer `auth`. Cette préparation locale reste en échec, et aucun parcours connecté Cloud n’est déclaré réussi. La pile a été arrêtée avec conservation des volumes synthétiques, et les tags Auth/Storage ont été rétablis sur leurs images originales. Les fichiers d’adaptation sont propres à ce Cloud, ne changent ni les images du registre ni le workflow standard de GitHub Actions. Pour une nouvelle reprise locale, conserver explicitement `CMD ["auth"]` avant de valider la santé de tous les services ; le runner GitHub Actions standard est déjà fonctionnel. [Contrôle de la configuration PostgreSQL](preuves/finalisation-2026-12-04/images-locales.json).

La pile et ses comptes sont synthétiques. Aucun `.env.local` de production n'est présent dans ce clone. Les lanceurs et les garde-fous du dépôt restent actifs. Les variables locales ne sont pas publiées.

## Réception pédagogique et dépendances

Catalogue exécuté : **327 chapitres, 1 689 exercices, 97 chapitres à dix activités, 230 sous dix ; 1 581 activités manquent au seuil**. Les trois difficultés sont présentes partout. Les empreintes historiques restent vérifiées par la suite unitaire.

La PR #108 annonce un catalogue complet depuis un socle antérieur de #100. Une fusion virtuelle avec cette tête plus récente révèle des conflits dans les enrichissements SVT, l'assemblage du catalogue et deux tests de préservation. Elle ne constitue pas une intégration livrée. Reprendre ses activités nécessite de préserver les ajouts récents de #100, leurs IDs et leurs corrections, sans remplacer le catalogue par celui de l'ancienne base.

La relecture professorale indépendante, Google/iCloud avec comptes autorisés, Safari sur appareil réel et la restauration d'un établissement complet ne sont pas certifiés. Aucun 9/10 global ni GO production n'est revendiqué.

## Dernier contrôle restant du run c0147b6

Le [run 47319136077](https://github.com/rynrzd/STUDY/actions/runs/47319136077/job/144993929062) termine avec un seul défaut : ouverture d’une nouvelle session élève au début du responsive. Tous les scénarios métier précédents ont passé leurs assertions, puis le nettoyage a confirmé zéro résidu. La nouvelle connexion répétait la découverte du même lycée depuis un contexte vierge ; le harnais reprend désormais seulement la préférence publique de lycée obtenue par le premier formulaire, comme un appareil qui le mémorise. Chaque compte continue de saisir ses propres identifiants ; aucun cookie Auth n’est transféré. Le refus de découverte est aussi signalé explicitement plutôt que masqué derrière une attente de champ. Ce mécanisme de recette locale est celui déjà utilisé par #107. Le dernier run doit être rejoué avant toute réussite globale.
