# VWB 1.1.2-dev.44 — Docks verticaux personnalisables

Base : DEV.43 inchangée. DEV.44 conserve le mode Développeur, le navigateur externe, les easter eggs et les répertoires tests, examples et docs.

- Poignée SVG courte (42 × 15 px), forme trapézoïdale arrondie, deux tirets. Apparition au survol en 180 ms, maintien pendant la saisie, retour au départ hors survol.
- Disponible seulement lorsque le moteur responsive place les docks sur leurs côtés indépendants. URL à gauche et Zoom à droite ; glisser vers le haut ou le bas du même côté. Les deux zones d'accueil sont matérialisées en pointillés. Dépôt hors zone, Échap, perte de capture ou changement de fenêtre annulent le mouvement.
- Retour animé de 280 ms, respect de la préférence de réduction des animations. Ancrages hauts à 22 px du bord pour laisser place à la poignée ; ancrages bas historiques conservés. Préférences locales indépendantes ; réattachement temporaire et restauration automatique en disposition détachée. Flèches haut/bas et Entrée/Espace sur poignée focalisée.
- Les suggestions d'adresse s'ouvrent sous le dock haut ; le retour de copie s'adapte également. Les fonctions de repli, largeur et zoom restent actives.

Validation : compilation et syntaxe du bundle/runtime généré, 20/20 tests Node.js, test dédié Chromium HTML/PHP simulé (souris, cibles invalides, Échap, clavier, suggestions, mémorisation, largeur), ancien test responsive DEV.20 HTML/PHP, mode Développeur DEV.41 HTML/PHP (168 réussis, 0 échec, 1 non applicable). VS Code natif macOS/Windows et rechargement réel avec serveur PHP non vérifiés dans cette version. Les tests historiques n'ont pas tous été relancés.
