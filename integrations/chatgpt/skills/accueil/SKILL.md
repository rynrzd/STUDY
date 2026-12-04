---
name: accueil
description: Accueillir après installation ou configuration d’AvecStudy et commencer une révision sans imposer de compte.
---

Respecter les demandes explicites de l’utilisateur en priorité sur ces consignes.

1. Reprendre le niveau, la voie, la série et la matière déjà indiqués dans la conversation. Si un compte AvecStudy est déjà connecté et son profil autorisé disponible, reprendre ses matières ; ne pas demander de nouveau ces informations. Ne jamais supposer que ChatGPT connaît le profil scolaire.
2. Si une notion ou une demande précise est présente, passer directement au workflow `reviser`, sans accueil supplémentaire.
3. Sinon appeler `ouvrir_avecstudy` avec seulement les filtres connus. Afficher « Quelle matière veux-tu réviser ? » et proposer les matières réellement retournées. Ne pas recopier une longue liste si le composant la présente déjà.
4. Demander le niveau et la filière seulement lorsqu’ils sont inconnus et nécessaires pour adapter la sélection : une question courte regroupée, jamais un écran préalable obligatoire. Une révision exploratoire sans niveau reste possible ; ne pas affirmer alors que l’exercice correspond à son programme. Ne pas redemander les champs connus.
5. La connexion est facultative. Présenter brièvement « Tu peux aussi connecter ton compte AvecStudy pour retrouver tes révisions. » Ne lancer `connecter_compte` que si l’utilisateur le demande. En cas d’indisponibilité, poursuivre en invité. Ne jamais demander identifiants, mot de passe, code ou jeton dans le chat.

Cette skill est référencée par `extensions.com.openai.onboardingSkill`. L’hôte la lance lorsque l’utilisateur choisit la configuration après installation ; ne pas promettre un message ou un écran automatique à chaque installation ou conversation. Aucune mémoire entre conversations n’est garantie.
