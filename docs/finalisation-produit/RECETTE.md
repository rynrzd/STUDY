# Recette #106

PR brouillon [#107](https://github.com/rynrzd/STUDY/pull/107), base `1d950ec`. Le runner GitHub provisionne GoTrue, PostgREST, Storage, Mailpit et PostgreSQL jetables. Les seuls chemins d’écriture visés sont synthétiques. Le stockage Docker du poste Cloud a refusé la couche PostgreSQL avec `no space left on device`. La [recette GitHub sur 4b24814](https://github.com/rynrzd/STUDY/actions/runs/47219237472) confirme les budgets, les trois moteurs PWA et les premières étapes de la pile connectée, dont Auth/Storage, OTP et restauration synthétique.

| Domaine | Preuve obtenue | Éléments à valider pour le pilote |
| --- | --- | --- |
| Design et intuitivité | 175 contrôles UI sur sept largeurs, focus, cibles, erreurs, conservation des saisies. | Validation en usage par deux enseignants, clavier et lecteur d’écran de tous les espaces. |
| Mobile | Installation admissible Chromium, hors ligne 503 et reprise dans Chromium, Firefox et WebKit. | Installation et navigation standalone sur iPhone et Android physiques, effet du clavier et des zones sûres. |
| Fonctionnalités | Suite navigateur existante, inscription OTP historique, scénarios métier et restauration authentique dans la CI isolée. | Recette connectée complète sur la tête candidate avec comptes profilés, changement de compte, invitations et reprise. |
| Sécurité | Audits npm complet et production sans alerte. Tests RLS et Auth/Storage, garde MFA et non-indexation. | Matrice complète des droits, courses Auth, comptes fournisseurs consentants et vérification de restauration scolaire. |
| Performance | Six budgets de laboratoire et protocole de charge bornée. | Charge avec volumes d’établissement, preview hébergée isolée et signaux terrain. |

La recette HTTP `verifier:site` a passé 238 contrôles, dont les réponses Googlebot, le sitemap exact et la correspondance des nonces sur les réponses dynamiques. La suite navigateur locale a passé 33 tests. La recette de trois moteurs couvre aussi la saisie de connexion et la première transition d’inscription à 390 px.

Le [journal connecté sur fac55db](https://github.com/rynrzd/STUDY/actions/runs/47221659955/job/144665190278) confirme la création de l’établissement, du compte et de la session synthétiques. Le navigateur arrive à `/activation`, puis le harnais attend un événement de fin du POST que Chromium ne renvoie pas pendant ce changement de route. Le test du harnais sur serveur HTTP local couvre la navigation alors que le POST reste ouvert et l’échec explicite si le POST reste ouvert sur le même écran. Les assertions métier restent actives dans la relance.

## Décision de réception

**NO-GO production.** La preuve d’une CI code verte ne remplace ni la recette connectée complète ni le pilote. Le 9/10 ne peut être retenu pour les critères dont les parcours ou mesures manquent. Les détails et les commits des anomalies sont dans [SECURITE](SECURITE.md), [UX-PWA](UX-PWA.md) et [PERFORMANCES](PERFORMANCES.md).
