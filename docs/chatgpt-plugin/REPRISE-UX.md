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
- Suite SQL/RLS globale : **421 contrôles réussis** ; build de production du site réussi. [CI site](https://github.com/rynrzd/STUDY/actions/runs/47212859430) et [CI plugin](https://github.com/rynrzd/STUDY/actions/runs/47212858890) vertes sur `c12819d`. Les correctifs finaux de contexte/lecture optionnelle sont vérifiés par la nouvelle CI de tête, sans modification du code métier du site.

## Limites de réception

1. Session ChatGPT du navigateur Cloud observée déconnectée sur `/plugins`. Installation et comportement conversationnel natifs non validés tant que cette session n’est pas connectée.
2. Aucune configuration de base de recette ni identité de test AvecStudy n’est fournie dans cette machine. Une tentative de réutilisation de la pile Supabase jetable de #102 (CLI 3.5.0, Docker local, aucun lien hébergé) a échoué à l’extraction des images : `failed to register layer ... no space left on device`. La pile de projet `avecstudy-plugin-103`, son réseau et les cinq images téléchargées pour cet essai ont été nettoyés ; aucune migration ou création de compte n’a été exécutée. OAuth existant reste verrouillé à `recette`. La synchronisation réelle, les droits après changement de classe et les parcours réels élève/professeur ne sont pas déclarés réussis par les tests fictifs.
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

## Déploiement et package constatés

Le projet preview distinct a déployé `c12819d` avec succès, sans promotion de production. La commande de packaging s’est connectée à cette preview par le SDK MCP, a vérifié les quatre outils de workflow, l’accueil exact et l’égalité octet par octet du composant déployé avec le build local. Le ZIP a été inspecté (manifeste, deux skills, quatre références d’icônes, MCP, absence de secrets et de node_modules, empreintes de chaque fichier). Après extraction propre et `npm ci --omit=dev --ignore-scripts`, son serveur autonome a répondu à `demarrer_revision` avec un vrai exercice de trigonométrie.

Deux défauts supplémentaires ont été corrigés avant réception : les filtres connus sont repris même à l’ouverture directe d’une carte ; une nouvelle carte peut relire les droits autorisés d’un compte déjà connecté au lieu de perdre l’état de synchronisation. Cette lecture reste facultative : un jeton absent ou expiré laisse la banque publique utilisable. Les réponses et jetons ne figurent jamais dans le contexte public du composant. Le package final doit être régénéré contre la preview de cette tête corrigée ; son `CONTENU.json` conserve le SHA source et les empreintes des fichiers.

La nouvelle ressource UI est versionnée `ui://avecstudy/revision-v2.html` : la documentation OpenAI précise que son URI sert de clé de cache. Ce changement évite de réutiliser l’ancienne interface après la refonte.

La connexion facultative met à jour les droits sans reconstruire le formulaire courant : réponse saisie, UUID en attente et état enregistré sont conservés. Une assertion navigateur couvre la conservation de la réponse lors du retour de connexion.
