# VWB 1.1.2 — DEV.36

Base DEV.35 conservée. Trois correctifs ciblés :
- Poignée : approche interpolée pendant 160 ms avec une horloge unique, même lorsque la souris bouge pendant cette phase. Suivi direct ensuite, retour CSS au centre en 160 ms. Dimensions 3 × 26 px maximum, hitbox 8 px, zone de détection 32 px inchangées. Respect de prefers-reduced-motion.
- Recherche CSS : ancrage à 8 px au-dessus du panneau VWB, alignement horizontal sur le contrôle de recherche, bornes du viewport conservées. Les docks URL et Zoom ne sont plus des obstacles au placement ; la fenêtre de recherche reste au-dessus d’eux. Si la hauteur disponible est exceptionnellement faible, le repli de la DEV.35 reste prévu pour maintenir le champ accessible.
- Bouton des enfants : au clic de fermeture, rétablissement du suivi de survol et de l’infobulle si le pointeur est toujours sur le bouton, sans devoir déplacer la souris.

## Validation
- 19/19 fichiers de tests Node.js réussis ; compilation et contrôle syntaxique du bundle et du runtime.
- Chromium Linux, HTML et PHP simulé : dev36-grip-smoke.py (positions intermédiaires, convergence, suivi rapide, taille, hitbox, drag et reset) ; dev36-search-family-smoke.py (focus, plusieurs dimensions, écart de 8 px, superposition effective d’un dock, fermeture de liste et retour du tooltip, historique simulé) ; dev32-preview-scroll-smoke.py (scroll page/conteneurs, sélection, restauration).
- Pas de VS Code natif macOS/Windows ni de campagne visuelle exhaustive pour cette livraison. La durée du slide d’approche a été choisie à 160 ms, comme le retour au centre.
