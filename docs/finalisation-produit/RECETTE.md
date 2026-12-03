# Recette #106

PR brouillon [#107](https://github.com/rynrzd/STUDY/pull/107), base `1d950ec`. GitHub provisionne GoTrue, PostgREST, Storage, Mailpit et PostgreSQL jetables. Les écritures de recette portent sur des données synthétiques. Après une erreur de capacité du stockage Docker du poste Cloud, la pile complète a tourné sur GitHub. La [recette sur 018fbe5](https://github.com/rynrzd/STUDY/actions/runs/47226726927) confirme les budgets, trois moteurs PWA, les tests de navigateur, les audits npm, Auth/Storage, OTP et la restauration synthétique. La [CI générale sur ddfe39a](https://github.com/rynrzd/STUDY/actions/runs/47225166738) fournit le précédent passage complet du socle de compilation et d’isolation.

| Domaine | Preuve obtenue | Éléments à valider pour le pilote |
| --- | --- | --- |
| Design et intuitivité | 175 contrôles UI sur sept largeurs, focus, cibles, erreurs, conservation des saisies. | Validation en usage par deux enseignants, clavier et lecteur d’écran de tous les espaces. |
| Mobile | Installation admissible Chromium, hors ligne 503 et reprise dans Chromium, Firefox et WebKit. | Installation et navigation standalone sur iPhone et Android physiques, effet du clavier et des zones sûres. |
| Fonctionnalités | Suite navigateur existante, inscription OTP historique, scénarios métier et restauration authentique dans la CI isolée. | Recette connectée complète sur la tête candidate avec comptes profilés, changement de compte, invitations et reprise. |
| Sécurité | Audits npm complet et production sans alerte. Tests RLS et Auth/Storage, garde MFA et non-indexation. | Matrice complète des droits, courses Auth, comptes fournisseurs consentants et vérification de restauration scolaire. |
| Performance | Six budgets de laboratoire et protocole de charge bornée. | Charge avec volumes d’établissement, preview hébergée isolée et signaux terrain. |

La recette HTTP `verifier:site` a passé 238 contrôles, dont les réponses Googlebot, le sitemap exact et la correspondance des nonces sur les réponses dynamiques. La suite navigateur locale a passé 33 tests. La recette de trois moteurs couvre aussi la saisie de connexion et la première transition d’inscription à 390 px.

La compilation, TypeScript, ESLint, les 12 307 tests unitaires, les 33 tests Chromium et les 238 assertions HTTP ont été rejoués localement sur `11e0750`. Les [vérifications GitHub de la même tête de code](https://github.com/rynrzd/STUDY/actions/runs/47228177486) passent aussi les 423 tests SQL.

Le premier [journal d’activation](https://github.com/rynrzd/STUDY/actions/runs/47221659955/job/144665190278) a isolé une attente du corps HTTP après changement de route. Le test du harnais sur serveur HTTP local couvre la navigation et les mises à jour de formulaire lorsque le POST reste ouvert. Les contrôles métier et SQL restent actifs. La [recette sur d90f48c](https://github.com/rynrzd/STUDY/actions/runs/47224127818/job/144673784841) a ensuite joué l’enrôlement MFA, les refus de supervision pour trois rôles, la création et la publication d’un devoir, et son retrait hors classe. Elle a révélé des cibles tactiles, une absence de rattrapage des notifications et des réponses de téléchargement dont seuls les statuts HTTP étaient vérifiés.

Les commits `d0a3944`, `d091e7f` et `adbe63a` traitent respectivement la sonde de la file privée, les notifications et le responsive connecté. `018fbe5` vérifie que seul l’élève de la classe reçoit exactement les octets du corrigé publié, sans suivre une redirection. `0fb2629` ajoute le passage d’un élève à l’autre sur le même navigateur après expiration simulée, en contrôlant les deux stockages locaux. Voir la [recette de ces scénarios](https://github.com/rynrzd/STUDY/actions/runs/47227383703).

Sur `018fbe5`, les dix assertions de supervision passent sur la pile Supabase. La sonde signale le retard injecté, compte un échec récent, garde les compteurs privés et présente les mêmes totaux au propriétaire après TOTP. Les notifications du devoir et de sa correction atteignent la classe, tandis que le retour individuel reste réservé à l’élève concerné. La suite complète comporte encore des échecs sur ce SHA. Les [résultats connectés](https://github.com/rynrzd/STUDY/actions/runs/47226726927/job/144682866541) distinguent les assertions positives des interruptions.

Sur `ddfe39a`, le [journal de recette](https://github.com/rynrzd/STUDY/actions/runs/47225166936/job/144677444318) a confirmé le dépôt et la correction en base. Les HTTP 307 sur les téléchargements authentifiés ont isolé un écart du harnais sur le loopback HTTP. `d71ae6e` effectue la lecture depuis la page réellement connectée, avec vérification du cookie Secure dans un test Chromium séparé, et observe le statut avant redirection. `11e0750` remet la case « Fait » dans le détail du devoir, où l’élève peut annuler son choix après disparition des priorités. La [recette isolée sur 11e0750](https://github.com/rynrzd/STUDY/actions/runs/47228177386) vérifie ces parcours avec les assertions SQL actives.

## Décision de réception

**NO-GO production.** La preuve d’une CI code verte ne remplace ni la recette connectée complète ni le pilote. Le 9/10 ne peut être retenu pour les critères dont les parcours ou mesures manquent. Les détails et les commits des anomalies sont dans [SECURITE](SECURITE.md), [UX-PWA](UX-PWA.md) et [PERFORMANCES](PERFORMANCES.md).
