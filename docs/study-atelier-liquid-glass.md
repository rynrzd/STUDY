# Study Atelier — refonte de l'espace professeur

## Périmètre

L'interface reprend les maquettes « Liquid Glass » validées : accent baie
(`#81445b`), rose blush (`#f9e7ed`), fonds translucides et cartes arrondies.
Les composants métiers restent ceux de Study ; aucun faux bouton ni
remplacement de l'authentification n'est ajouté.

- **Navigation** : la barre latérale et la barre mobile existantes restent intactes.
- **Accueil professeur** : mise en avant de la séance réelle à reprendre ;
  cartes et priorités existantes conservées.
- **Mes classes** : navigation et matières présentées en cartes distinctes.
  Les autorisations professeur/matière sont toujours vérifiées en base.
- **Devoirs** : parcours en trois étapes avec aperçu élève visible pendant
  toute la création, sans publication prématurée.
- **Studio** : clarifications sur la transformation et les scans ; le moteur
  actuel de reconstruction PDF et les fonctions de comparaison sont conservés.
- **Paramètres** : six rubriques et liens réels vers sécurité, 2FA,
  notifications, apparence, fermeture de sessions et export.
- **Apparence** : trois finitions enregistrées par cookie sur l'appareil.

### Ajustements spécifiques à l'iPhone

- Accueil : carte d'ouverture blush plus contrastée, bouton principal pleine
  largeur, quatre actions regroupées en grille de deux colonnes (une seule
  sur les écrans inférieurs à 351 px).
- Classes : sélection horizontale défilante et classe active réellement mise
  en avant, sans empiler tous les onglets.
- Studio : choix d'import avec cartes arrondies et transformation colorée
  distincte.
- Paramètres : sélecteur horizontal à larges zones tactiles et onglet actif
  mieux différencié ; formulaire de devoir avec en-tête adapté au téléphone.
- Les ajustements sont limités aux largeurs mobiles, sans remplacer la barre
  du bas et sans modifier les droits métier.

## Animations

- Entrée de page : translation verticale de 10 px et fondu, 360 ms.
- Changement de rubrique : translation verticale de 5 px et fondu, 260 ms.
- Cartes : soulèvement de 2–3 px au survol avec ressort amorti.
- Boutons : translation horizontale du reflet au survol et pression à 98,5 %.
- Apparition progressive des étapes de devoir et ouverture des encadrés.
- Respect de `prefers-reduced-motion`, de `prefers-reduced-transparency`
  et du réglage d'animations interne déjà proposé par Study.

Les effets de flou sont moins coûteux sur mobile. Ils peuvent être désactivés
entièrement sans retirer d'information ni de fonctionnalité.

## Prévisualiser sans compte réel

En environnement de développement uniquement :

- `/apercu/ecrans?ecran=T01` : accueil professeur.
- `/apercu/ecrans?ecran=T02` : espace cours.
- `/apercu/ecrans?ecran=T02b` : import Studio.
- `/apercu/ecrans?ecran=T11` : paramètres, compte.
- `/apercu/ecrans?ecran=T12` : paramètres, sécurité.
- `/apercu/ecrans?ecran=T12b` : paramètres, affichage.
- `/apercu/ecrans?ecran=T13` : création d'un devoir.

## Recette avant fusion

1. Comparer visuellement desktop et iPhone avec les maquettes approuvées.
2. Tester clavier seul, lecteur d'écran, mode « réduire les animations ».
3. Activer/désactiver le rendu verre dans les paramètres et recharger.
4. Tester la 2FA avec un compte professeur de test.
5. Rejoindre une classe avec un collègue et confirmer les droits par matière.
6. Créer, enregistrer puis publier un devoir ; vérifier l'aperçu côté élève.
7. Importer un PDF avec images, carte et scan ; corriger le résultat Studio.

La validation des tests automatisés ne remplace pas ces vérifications sur
le site déployé et sur de vrais appareils.
