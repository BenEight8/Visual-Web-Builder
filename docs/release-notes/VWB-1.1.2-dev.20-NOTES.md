# VWB 1.1.2-dev.20

Base : DEV.19 originale, conservée intacte. Identifiant historique conservé.

## Correctifs
- Barres URL et Zoom : disposition aux coins inférieurs de la fenêtre lorsque le panneau est trop étroit pour les accueillir côte à côte et que les marges latérales permettent de les placer sans recouvrir VWB. Sinon, empilement ou mode compact de sécurité. Les réglages manuels sont conservés.
- Transitions de largeur rétablies (280 ms) pour les réductions/déploiements manuels et automatiques. Transition de position lors du changement de disposition (280 ms). Le déplacement direct à la poignée reste réactif ; réduction de mouvement respectée.
- Source PHP : « Source indisponible en Édition OFF : active Édition ON. » La protection de la lecture seule est inchangée.
- Recherche de propriétés : déplacement du même champ vers la fenêtre flottante lorsque la barre d'actions est trop étroite. Le texte saisi et les commandes de recherche sont conservés ; retour dans la barre lorsque l'espace le permet.
- Poignées de largeur URL et VWB : grab / grabbing.
- Popover d'opacité : mêmes fond, bordure, ombre, rayon, animation et origine de transformation que l'explorateur HTML.

## Validation
- 17/17 suites Node.js réussies sur la version finale ; compilation et syntaxe du bundle et du runtime généré vérifiées.
- `tests/dev20-layout-smoke.py` : Chromium réel sous Linux, API VS Code simulée ; HTML et PHP. Panneau de 624 px dans une fenêtre de 1919 px, modes réduit/développé, recherche compacte/large et saisie, curseurs au repos/enfoncés, styles et transitions du popover, tooltip Source, largeurs intermédiaires des animations manuelles/automatiques (320 px puis 1919 px), positions intermédiaires lors du retour au panneau large.
- `tests/dev19-parity-smoke.py` : réussite en HTML et PHP.
- Un test historique `dev18-ui-smoke.py` échoue encore au contrôle de position intermédiaire du contour de catégorie (à 40 ms). Le même test reproduit exactement le même échec sur les sources originales DEV.19 régénérées ; ce point n'a pas été modifié dans DEV.20. Les premières vérifications de ce test (largeur, titre, pas de zoom, troncature URL) passent.
- Pas de validation dans VS Code natif sous macOS ou Windows ; pas de correction du survol multi-écrans macOS dans cette DEV.
