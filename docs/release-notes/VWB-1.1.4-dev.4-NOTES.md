# VWB 1.1.4-dev.4 — DM Multi-Preview (privée)

Base : DEV.3. Identifiant conservé ; 1.1.3 PUBLIC intacte.

## Changements
- Cartes des aperçus entièrement cliquables (titre, chemin et surface). Le clic sur un aperçu classique transfère le contrôleur courant ; sur un aperçu déjà détaché, la carte indique explicitement « Regrouper ici (ferme son DM) ». L’action distincte « Ouvrir son DM » est conservée ; clavier pris en charge.
- Fade up / fade down du sélecteur (170 ms, déplacement 6 px). Apparition successive des lignes (160 ms, décalage 22 ms par ligne plafonné à 176 ms). Sélection envoyée après la fermeture animée ; neutralisation des clics pendant la fermeture. Respect du réglage système de réduction des animations.
- Nom de page réel issu de l’état distant, actualisé même si l’URL reste identique : bandeau, onglet « VWB DM · nom » et message « Clique un élément depuis nom ». Le nom seul est un bouton-lien souligné, accessible au clavier, qui révèle l’aperçu associé ; désactivé sans connexion. Repli sur le fichier lorsque le titre est absent.
- Aucun changement du moteur d’édition CSS, de l’architecture DM V3 ni du mécanisme anti-flash.

## Validation
- Build et syntaxe JavaScript vérifiés. 26/26 fichiers de test Node.js réussis, avec tests du titre d’onglet, du changement de cible et de la révélation de l’aperçu associé.
- Chromium HTML et PHP : cartes cliquables, délai de cascade, fermeture animée, sélection des aperçus classiques/détachés, lien au clic/clavier, titre actualisé à URL constante et repli sur le nom de fichier.
- Le test responsive historique s’arrête à 923 px en mode classique (seuil de passage sur une ligne) ; le même échec est reproduit sur la DEV.3 HTML. Ce test n’est pas considéré comme réussi. Pas de validation exhaustive de la nouvelle disposition sur toutes les largeurs.
- VS Code natif Windows/macOS non testé ; bascule réelle d’onglets à vérifier. Suites exhaustives DM V3, anti-flash et DM V2 non relancées. PHP bêta, DM V3 expérimental.
