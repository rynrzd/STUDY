# AvecStudy pour ChatGPT · audit de sécurité du 4 décembre 2026

**Décision production et comptes scolaires réels — NO-GO.** Le callback OAuth a été intercepté dans un navigateur de recette. L’hôte de test implémente le protocole MCP Apps. Le respect des permissions du widget et le changement de compte dans ChatGPT natif restent à vérifier. La limitation de débit du MCP s’applique à chaque processus. La protection de plusieurs instances et des routes OAuth exposées dépend aussi de l’infrastructure.

## Révisions et périmètre

L’issue #103 définit le produit. La PR #104 fournit le plugin. La tête intégrée de la PR #110, encore ouverte, est b96882b0bd69b613a565a43193e1c4f464a2f11d. Les correctifs figurent sur audit/plugin-securite-20261204, commit d44eef9fa7e33f22af8294afb180f295b6205f76. Les vérifications connectées utilisent GoTrue, PostgREST et PostgreSQL en boucle locale, deux élèves et un professeur fictifs. L’activation de comptes réels et le déploiement en production sont restés hors recette.

## Contrôles et corrections

| Surface | Constat et traitement | Vérification ou limite |
|---|---|---|
| Demande OAuth | S256 obligatoire, égalité exacte du client, de l’audience et du callback. Le ticket de consentement signé lie la demande à la session et expire après cinq minutes. Le callback configuré refuse désormais les ports alternatifs. Les routes OAuth, la CSP de consentement et l’exception CSRF tiennent compte de VERCEL_ENV. | Paramètres absents ou répétés, audience et client erronés, mauvais vérificateur, ticket altéré ou expiré, autre session. Le client natif doit vérifier son propre state. |
| Codes et jetons | Code opaque de deux minutes au plus, consommé par une opération SQL atomique. Jeton opaque d’une heure, stocké sous forme d’empreinte. Chaque accès privé vérifie le scope, l’audience, la session et les droits courants. Le retrait utilise désormais deux opérations dans une transaction READ COMMITTED pour tenir compte d’un échange en cours au moment de la révocation. | Échange concurrent, rejeu, expirations, code en attente lors du retrait, révocation, suspension. La concurrence exacte entre retrait et échange a fait l’objet d’une revue du SQL. |
| Consentement et écritures | Connexion via le site et consentement navigateur. Auparavant, le modèle et la carte voyaient tous deux l’outil d’écriture. Le descripteur le réserve à l’application. La consigne de conversation dirige l’élève vers « Valider et enregistrer ». | Descripteur vérifié via le transport MCP. Les contrôles de rôle, scope et idempotence continuent de s’appliquer sur le site. Un client détenant un jeton d’écriture peut appeler l’API directement. La visibilité MCP ne prouve pas un geste humain au serveur. |
| Isolation scolaire | La lecture des exercices sélectionne les versions publiées des espaces autorisés, sous le jeton de l’utilisateur. Le RPC contrôle les droits sur la classe, le rôle et la version. Les écritures éditoriales et scolaires utilisent une clé d’idempotence par profil. L’invité reste sur la banque publique. | Historique, classes et établissements fictifs distincts, identifiant scolaire inaccessible, brouillon, accès privé anonyme, professeur en lecture, rejeu et doublon concurrent. |
| Ressources, outils et corrigés | Les schémas MCP rejettent les champs inconnus. Le site valide séparément le corps d’une tentative suivant son origine. Les consignes MCP identifient les ressources pédagogiques comme données non fiables. Une réponse de QCM hors choix ne déclenche plus de corrigé par l’outil d’évaluation. | Test d’argument inconnu, réponses invalides, énoncé et indice sans réponse, corrigé sur demande, outils privés sans jeton. L’obéissance d’un modèle aux consignes reste à tester dans ChatGPT. |
| Confidentialité | La carte envoyait l’identifiant d’une version scolaire à updateModelContext. Ce canal est désormais limité aux exercices éditoriaux et à une liste de champs. Les données de compte et le brouillon précédent sont réinitialisés lors d’une reconnexion après association. La réponse de profil contient toujours un pseudonyme stable, les rôles et les matières autorisées. | Inspection des projections et du contexte du modèle. La connexion passe par le navigateur AvecStudy. Les consignes excluent mot de passe, code et jeton du chat. |
| Widget | Les textes sont insérés par les API texte du DOM. KaTeX est configuré avec trust=false et un plafond d’expansion. Les liens pédagogiques sont limités aux origines HTTPS des sources du catalogue et à AvecStudy. Les métadonnées CSP déclarent des listes de domaines vides. Le pont SDK vérifie la fenêtre émettrice. | Chromium, hôte simulé, contenu littéral, source de message étrangère au parent, suppression d’un lien hors liste. L’application effective de la CSP et des permissions dépend de l’hôte. |
| Abus et communications | Origines MCP vérifiées par égalité exacte. Routes de compte HTTPS fixes, redirections interdites et délai de huit secondes. La lecture en flux annule désormais les réponses privées au-delà de 100 000 octets. Le transport MCP est configuré à 128 Kio et le processus dispose d’un seau de 120 requêtes renouvelé à 20 par seconde. | Test de flux sans longueur annoncée, refus de routes hors liste, épuisement puis renouvellement du budget. Le test exhaustif des QCM respecte le 429. Les quotas distribués et les limites des frontaux sur les corps préanalysés restent à qualifier. |
| Secrets et journaux | Les routes privées renvoient des erreurs génériques, les requêtes de compte utilisent Authorization et no-store, et les secrets de recette sont conservés dans le répertoire temporaire ignoré par Git. | Contrôles sur réponses avec jeton fictif, revue des sorties applicatives et extraction des seuls libellés de contrôles pour ce dossier. La politique de collecte et de rétention des journaux de l’hébergeur reste à vérifier. |

## Banque commune

Le contrôle local a reconstruit l’export puis comparé chaque exercice à son parcours source, y compris les choix, la bonne réponse, l’indice et le corrigé. Les 327 identifiants de chapitre sont distincts. Chaque chapitre contient dix exercices et les 3 270 corrections sont non vides. L’export recense 32 matières.

## Traçabilité

- [Spécification #103](https://github.com/rynrzd/STUDY/issues/103)
- [Plugin #104](https://github.com/rynrzd/STUDY/pull/104)
- [Intégration #110](https://github.com/rynrzd/STUDY/pull/110)
- [Rejeu du candidat intégré, passage 2](https://github.com/rynrzd/STUDY/actions/runs/47408829190/attempts/2)
- [Recette du correctif final](https://github.com/rynrzd/STUDY/actions/runs/47427031700)
- [Branche indépendante](https://github.com/rynrzd/STUDY/tree/audit/plugin-securite-20261204)

## Résultat du passage sur d44eef9

**GO pour poursuivre la recette fictive sur d44eef9.** Le passage 2 du candidat intégré a réussi ses 26 contrôles connectés. Sur la révision corrigée, les 26 libellés historiques sont présents et le contrôle supplémentaire de retrait explicite a réussi, soit 27 sur 27. Le workflow a également validé le build, les tests du plugin, Chromium, OAuth unitaire, TypeScript et la parité éditoriale. Le premier passage avec la limitation de débit avait reçu un HTTP 429 au cours du balayage des QCM. Le test respecte maintenant la temporisation et vérifie toujours les 191 QCM.

Le dossier contient les listes de contrôles extraites des deux passages CI, le statut de chaque étape finale et la série de correctifs Git. Réappliquée sur b96882b, cette série produit le même arbre Git que d44eef9.


## Passation à Rendo sur la base de #110 du 4 décembre

La branche d’audit intègre la tête 08d4315 de #110. Les trois fichiers de preuve voisins datent du passage sur b96882b et d44eef9. Le workflow de la PR rejoue les contrôles sur la branche synchronisée.

- **Débit distribué et journaux.** Deux passerelles de recette et deux processus MCP distincts portent le trafic sur un réseau Docker privé. Un Redis commun arbitre atomiquement le dernier crédit. Les deux passerelles renvoient 429 après épuisement, le trafic reprend après expiration, et une indisponibilité du compteur entraîne un 503 aux deux entrées. Le contrôle vérifie les champs du journal et l’absence des marqueurs de test placés dans Authorization et dans la requête OAuth. La configuration et le test sont dans [le dossier de recette](../../../../integrations/chatgpt/scripts/recette/debit/). Cette preuve s’applique aux routes derrière ces passerelles. Le service Vercel accessible directement conserve son plafond par processus. La recette vérifie le refus des routes OAuth avant transfert au site.
- **Validation d’une tentative.** Chromium ouvre la carte réelle avec un élève fictif connecté, dans un hôte MCP Apps de test. L’assertion combine les événements du pont, le résultat de l’outil et le nombre de lignes SQL avant et après le clic « Valider et enregistrer ». Le client ChatGPT reste responsable de respecter la visibilité privée de l’outil.
- **OAuth natif.** Le navigateur Cloud a atteint la page Plugins de ChatGPT, qui demandait une connexion. La recette disponible pour le candidat utilise un callback intercepté et des endpoints HTTPS en boucle locale. Il manque un aller-retour sur le client ChatGPT authentifié avec le callback enregistré pour ce connecteur et un endpoint de recette joignable par ChatGPT. Aucun jeton ni donnée de compte ne figure dans les pièces de passation.

**Décision production — NO-GO.** Le point bloquant pour la clôture définitive est la preuve native, y compris la visibilité de l’écriture dans cet hôte. Les changements proposés portent sur la sécurité et ses contrôles. Les passerelles sont limitées à la recette. Aucun service payant ni déploiement de production n’a été demandé.
