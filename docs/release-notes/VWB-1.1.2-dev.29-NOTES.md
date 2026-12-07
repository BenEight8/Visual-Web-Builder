# VWB 1.1.2-dev.29 — poignée latérale réactive

Base DEV.28. Seul le comportement de la poignée de largeur du panneau est modifié, avec les métadonnées de version.

- La zone cliquable conserve toute la hauteur du panneau et sa largeur de 8 px ; le petit indicateur de 3 px suit la position verticale de la souris sur cette zone.
- Transition verticale de 160 ms, avec décélération ; position bornée en haut et en bas pour ne pas dépasser du panneau. Pendant le glissement avec capture du pointeur, le marqueur continue à suivre la coordonnée verticale. Retour au centre en sortie de zone, à l'annulation ou lors de la perte de focus.
- Conservation du déplacement horizontal symétrique, du placement intérieur/extérieur de la poignée, du double-clic de réinitialisation et des curseurs grab/grabbing. Respect de prefers-reduced-motion : suivi sans animation dans ce mode.

## Vérifications
- 19/19 suites Node.js réussies.
- Nouveau test Chromium dev29-width-grip-smoke.py en HTML et PHP : position initiale, positions intermédiaires du slide, suivi du pointeur, bornes, sortie de zone, glissement horizontal centré et capture, double-clic de reset, maximum intérieur, réduction/déploiement et préférence de mouvements réduits.
- Bundle/runtime recompilés et vérifiés syntaxiquement. Les archives sont contrôlées à la livraison.
- Tests Chromium avec API d'aperçu simulée, pas de validation VS Code native macOS/Windows. Les anciens tests visuels complets n'ont pas tous été relancés. Les deux correctifs DEV.28 sont conservés sans modification volontaire.
