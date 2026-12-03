# Interface et installation

Le design rose/prune, la navigation et les quatre étapes d’inscription restent en place. La grille de classe et matière passe à une colonne quand le conteneur ne laisse pas assez de place. Les erreurs sont associées aux champs. L’erreur sur l’établissement disparaît dès que la saisie est valide.

Sur le socle `1d950ec`, « Première STI2D2 » demandait 126 px utiles pour 84 px à 320 et 119 px à 390. L’alerte persistait après correction aux quatre largeurs jouées avant l’interruption. Le correctif `6d33193` est couvert par la mesure de texte, le focus clavier, l’association ARIA et la disparition de l’alerte. La recette Chromium a passé 175 contrôles, à 320, 375, 390, 430, 768, 1280 et 1440 px. La [preuve CI](https://github.com/rynrzd/STUDY/actions/runs/47217501399/job/144650756961) inclut les captures de l’inscription et de l’aperçu synthétique. Le contenu métier reste sur les chemins existants.

Les captures à 320 px et les rapports détaillent le constat et la correction. La recette de départ termine quatre largeurs avant une interruption de l’hydratation à 1440 px. La recette corrigée termine les sept largeurs.

- [Capture avant](preuves/inscription-320-avant.png) et [rapport initial](preuves/interface-avant.json)
- [Capture après](preuves/inscription-320-apres.png) et [rapport corrigé](preuves/interface-apres.json)

L’[audit axe-core 4.11.1](preuves/accessibilite-depart.json) a aussi repéré un bouton de mot de passe sans nom accessible à 320 px et deux tableaux horizontaux sans accès clavier sur la page Confidentialité. Le commit `627c89f` donne un nom au bouton icône et rend les régions des tableaux focalisables. Le test connexion utilise le nom accessible et le clavier. La [nouvelle passe](preuves/accessibilite-106.json) ne détecte aucune violation dans les règles exécutées pour les sept routes et les deux largeurs.

La recette connectée a identifié quatre liens d’administration et professeur sous le seuil de 24 px et deux vues qui débordaient à 320 px. Le commit `adbe63a` augmente les cibles et autorise le repli des onglets et de la grille de Studio. Le scénario connecté mesure la largeur visible et les cibles à huit tailles de fenêtre.

Le manifeste ouvre le site en standalone. Les PNG 192/512 et l’icône Apple utilisent un monogramme dessiné pour AvecStudy avec la palette du dépôt. Le worker embarque un écran 503 sans données de compte et laisse passer les appels applicatifs, documents et mutations. Il purge les anciens caches Study et ne crée aucun cache persistant. Les copies locales volontaires restent réservées aux séances autorisées sur un appareil personnel.

**Recette.** Les trois moteurs ont réussi sur [4b24814](https://github.com/rynrzd/STUDY/actions/runs/47219237472/job/144656771566). Depuis un build local, `SITE_BASE=http://127.0.0.1:3103 node scripts/recette-finale/pwa.mjs` vérifie la taille des PNG, l’installation admissible Chromium, la migration du cache v2, la navigation dégradée, le refus de servir l’API sans réseau et la reprise. La déconnexion effective exige une réponse serveur et la suppression du cookie HttpOnly. Aucune mise en file d’une déconnexion, remise ou modification hors connexion. Sur iOS, l’installation passe par le menu de partage de Safari. Le moteur WebKit automatisé ne reproduit ni ce menu, ni la gestion de l’arrière-plan d’un iPhone physique.
