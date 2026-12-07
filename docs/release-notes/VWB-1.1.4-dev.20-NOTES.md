# VWB 1.1.4-dev.20 — Ligne familiale responsive

Base DEV.19 corrigée (liste DMMP vide). Version privée expérimentale, DM V3 et PHP bêta.

## Modifications
- Suppression du minimum arbitraire de 220 px pour un fil familial sélectionné. Mesure des largeurs visibles des éléments, de la loupe, des marges, séparateurs et espacements réels ; calcul subpixel et marge de sécurité de 1 px.
- Conservation du groupe familial et des actions sur une même ligne si la largeur nécessaire est disponible ; sinon passage du groupe familial sur la ligne suivante, et empilement des actions si nécessaire.
- Les libellés de fil très longs restent plafonnés à 220 px par élément, avec retour à la ligne, et 600 px pour la réserve de largeur du fil dans le calcul. Pas de modification des commandes ou animations du DMMP et des barres.

## Validation
- Build 38 fragments, syntaxe et 31/31 suites Node.js : OK.
- Chromium : fil sélectionné court avec bouton enfants, HTML/PHP, classique et DM V3, déployé/réduit : seuil mesuré et aller-retour à +2/+4 px, -14/-30 px ; 560 et 1300 px, sans chevauchement ni débordement des actions dans ces cas. 64 vérifications autour du seuil.
- Ancien test public responsive : assertion de largeur fixe à 923 px déjà en échec sur DEV.19 HTML ; également en échec sur DEV.20 HTML/PHP. Ce test n'a pas été modifié.
 - Test responsive complémentaire (sans les seuils fixes obsolètes) : HTML/PHP réussis.
- VS Code natif, DM V2 et suites exhaustives d’édition non retestés. Pas de publication.
