# Passation #102

## Reprise active du 3 décembre 2026

Consulter [README](README.md) pour l'état courant, puis les trois rapports `REPRISE-*`. Le lot précédent est préservé ; la branche PR #100 est `codex/enrichir-banque-2026-12-01`, dans un clone indépendant. La mission #103 et sa branche `codex/avecstudy-chatgpt-plugin` sont temporairement en pause, confirmée par l'autre chat, sans suppression ni réinitialisation de son travail.

Le workflow connecté emploie maintenant une pile Supabase locale réelle et jetable, avec Mailpit pour l'OTP et Chromium pour l'application. Aucun accès de production n'est requis. La régression SQL de quantité après enrichissement et les défauts de focus, contraste, cibles tactiles et débordement constatés dans la nouvelle recette sont corrigés puis rejoués. Ne pas conclure depuis le seul nombre de tests : le catalogue reste incomplet au regard de dix exercices par chapitre et de toutes les filières.

Les sections suivantes conservent la passation historique du 2 décembre ; leurs volumes et leurs contrôles non réalisés doivent être confrontés aux nouveaux rapports. Le catalogue et les tests de préservation restent la seule source des volumes actuels. Aucune fusion ou mise en production n'est autorisée, même si les jobs deviennent verts.

## Passation historique du 2 décembre 2026

## Livré

- `d82de2b` : 20 objectifs pédagogiques précisés ; P0 CI reproduit puis corrigé sans abaisser le seuil.
- `b20e0bb` : recherche par termes, faute unique prudente, classement des notions, index réutilisé, dérivation commune aux voies de première ; séparation du contexte de classe et du catalogue côté client.
- `9b7a01e` : sources SNT remplacées par la page institutionnelle actuelle.
- `10864e0` : trois fiches AC/EE/ITEC reclassées en terminale ; tests de niveaux corrigés avec maintien des assertions et interdiction explicite en première.
- Scripts de recette reproductibles et preuves dans ce dossier : catalogue, évaluation, contrôle navigateur, conversion Studio, SQL local, rapports et captures.

Tous ces travaux prolongent la branche existante de la PR #100 ; main n'a pas été modifiée. Les changements éditoriaux conservent 327 chapitres et 1 028 exercices ; aucun identifiant pédagogique n'est renouvelé et aucune migration n'est ajoutée.

## Décisions

- Pas de nouveau fournisseur IA ni de clé : les propositions hors catalogue restent fondées sur les passages fournis et la validation professeur.
- Aucun travail de l'ancienne mission fermé #29 n'est refait.
- Le projet Supabase visible est celui de la configuration historique ; « STUDY-DEV » est le nom de l'organisation. L'utilisateur a refusé la création d'un projet distinct et demandé les tests locaux uniquement.
- Les tests abandonnés sous saturation mémoire ne sont pas comptés. Les erreurs des scripts de preuve (configuration locale initiale, sélecteur d'annonceur Next, méthode de nettoyage du proxy PDF) ne sont pas présentées comme des défauts de l'application.
- L'annotation allemande du jeu d'évaluation a été corrigée après constat d'un ID inexistant, avec conservation du rapport initial et ajout d'un contrôle d'existence. Le moteur n'a pas été ajusté à ce résultat.

## Pour reprendre

1. Lire les six documents de ce dossier et l'issue #102, puis vérifier la tête actuelle de #100.
2. Lire le résultat CI de cette tête exacte et conserver la PR en brouillon tant que la recette globale manque.
3. Suivre la checklist éditoriale ; les dix chapitres par matière ne démontrent pas une couverture complète des programmes.
4. Si un environnement isolé est ensuite autorisé, préparer les six comptes demandés et exécuter les parcours Auth/Storage, publication, remise, correction, approbation/révocation et refus HTTP. Ne jamais réutiliser la configuration de production pour lever ce blocage.
5. Mesurer les parcours utilisateur, Safari et performance en conditions contrôlées. La note de 9/10 n'est pas certifiée.

**Mission #102 non clôturée globalement ; correctifs et recette locale livrés. NO-GO production.**
