# Reprise UX de #103 / PR #104 — 3 décembre 2026

Base reprise : `54be215997338fbcc942fc4570b996db245f8148`, branche `codex/avecstudy-chatgpt-plugin`. Aucun changement du code métier du site, aucune migration, aucun secret, aucune écriture Supabase réelle. Le projet Vercel du plugin est distinct du projet `study`.

## Comportement livré dans les sources

- Accueil public « Quelle matière veux-tu réviser ? », matières calculées depuis la banque et les filtres connus. Connexion facultative séparée (`connecter_compte`) ; la disponibilité OAuth ne transforme plus l’accueil en barrière d’authentification.
- Manifeste Agent Plugins 1.0, `extensions.com.openai.onboardingSkill`, skills accueil/révision, identité AvecStudy, icônes réelles du dépôt. L’hôte lance la skill quand l’utilisateur choisit de configurer après installation. Aucun lancement automatique universel ni mémoire entre conversations ne sont promis.
- `demarrer_revision` affiche un exercice réel. `poursuivre_revision` conserve le chapitre, exclut les exercices vus et augmente strictement la difficulté à la demande. L’épuisement est explicite.
- Composant MCP Apps utilisant `@modelcontextprotocol/ext-apps` : protocole `ui/initialize`, résultats d’outils, `tools/call`, styles de l’hôte et contexte public de révision. Une seule carte d’exercice, QCM ou réponse libre, Valider, Indice, correction après tentative, Plus difficile, Exercice suivant. Une fiche de cours possède son action d’entraînement.
- Réponses rédactionnelles et calculs sans solution structurée : corrigé-type, aucune note automatique inventée. Le contenu est rendu avec `textContent`, sans interpréter de HTML du catalogue. Pas de scripts, images ni requêtes tierces dans la carte.
- En synchronisation autorisée, la réponse soumise et son UUID sont verrouillés pendant les réessais. Le bouton annonce « Valider et enregistrer ». Aucune réussite n’est annoncée sans `synchronise: true`.

## Banque unique

L’export de build importe les modules éditoriaux du site, et ne lit aucune base. Sur cette branche : **105 chapitres, 318 exercices, 32 matières**. La banque devient le mode par défaut ; absence d’export = échec de démarrage, jamais un retour silencieux à la démonstration. La démonstration historique reste explicitement isolée par `AVECSTUDY_DEMO=1` pour sa régression. Elle n’est pas le mode publié. Aucune copie manuelle de la banque enrichie.

La PR #100, liée à #102, a été relue à la tête `1d950eca8d83e2720343a17281445609fa51ec6a` : toujours en brouillon, NO-GO global annoncé. Elle n’est pas intégrée. Une fois validée, synchroniser la branche puis reconstruire l’export avec ses identifiants ; ne jamais maintenir une seconde banque éditoriale.

## Vérifications réellement exécutées

- Tests MCP : 10 réussites (2 de compatibilité démonstration, 8 banque/contexte/transport/compte fictif). Le transport HTTP local et le SDK MCP sont réels ; les réponses de l’API compte sont fictives.
- Recette Chromium automatisée : 320, 390, 768, 1440 px, clair/sombre ; 8 combinaisons. Accueil → trigonométrie → indice seul → réponse → correction → difficulté supérieure. Aucun débordement horizontal et aucune erreur JavaScript observés. Cours dérivation → exercice également testé. [Résultats](preuves/ui-resultats.json), [mobile sombre](preuves/exercice-390-dark.png), [PC clair](preuves/exercice-1440-light.png).
- Cette recette utilise un **hôte de test du protocole MCP Apps**, pas une installation réelle dans ChatGPT. Elle ne prouve ni le choix automatique des skills par un modèle ni OAuth dans ChatGPT.
- TypeScript site réussi. ESLint : aucune erreur ; avertissements console existants. 12 269 tests unitaires site réussis.
- OAuth SQL : test existant exécuté avec PGlite isolé, réussi (PKCE, replay, portées, révocation, accès refusé).
- Suite SQL/RLS globale et build site : état final à reporter après exécution unique en cours.

## Limites de réception

1. Session ChatGPT du navigateur Cloud observée déconnectée sur `/plugins`. Installation et comportement conversationnel natifs non validés tant que cette session n’est pas connectée.
2. Aucune configuration de base de recette ni identité de test AvecStudy n’est fournie dans cette machine. OAuth existant reste verrouillé à `recette`. La synchronisation réelle, les droits après changement de classe et les parcours réels élève/professeur ne sont pas déclarés réussis par les tests fictifs.
3. Le profil serveur actuel retourne rôles/matières autorisés, sans inventer un niveau ou une filière absents. Aucune donnée de classe nominative transmise. Les activités scolaires restent filtrées par les fonctions et RLS existantes. Les outils privés d’indice/correction avant tentative ne sont pas disponibles ; ne pas simuler ces fonctions pour les exercices scolaires.
4. Catalogue actuel moins fourni que #102 ; couverture complète et qualité disciplinaire non certifiées. Pas de génération présentée comme éditoriale.
5. Publication : support/conditions/confidentialité du site vérifiés accessibles ; leur couverture spécifique du plugin doit être validée par le responsable. Identité vérifiée de publication, pays, attestations et vidéo native encore manquants. Pas de soumission publique.

**Décision : poursuite de recette, NO-GO clôture / production. Aucune note 9/10 attribuée sans réception réelle.**

## Références officielles consultées

- https://developers.openai.com/plugins/build/plugins — manifeste portable, configuration MCP, auth mixte, onboardingSkill.
- https://developers.openai.com/plugins/build/skills — activation, contexte et orchestration par skills.
- https://developers.openai.com/plugins/build/chatgpt-ui — SDK MCP Apps et communication native.
- https://developers.openai.com/plugins/concepts/ui-guidelines — carte inline, thèmes, accessibilité et accents de marque.
- https://github.com/openai/mcp-extensions/blob/main/docs/spec.md et `docs/patterns.md` — contexte et styles de l’hôte.
