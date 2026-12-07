# VWB 1.1.2-dev.26 — finitions et fluidité

Base : DEV.25, inchangée. Aucun changement volontaire de la logique des sessions PHP, du CSRF, du bouton Source ou des ancrages latéraux URL/Zoom.

## Changements
- Easter egg : 32 anecdotes (contre 14), crédits après 5,2 s de salut, 6,5 s par message, texte centré. Redimensionnement animé du contenu et repositionnement de la bulle (280 ms), réduction des mouvements respectée.
- Explorateur : balises du body y compris options et éléments masqués, hors éléments techniques exclus comme dans la liste familiale. Recherche conserve ancêtres et descendants des correspondances. Les éléments sans rectangle sont indiqués ; les options utilisent le select comme aperçu visuel.
- Recherche des options CSS : construction en lots de 8 à 28 par image (budget indicatif 6 ms), interruption lors de la fermeture ou d'une nouvelle recherche. Navigation clavier peut créer les lignes nécessaires immédiatement.
- En-tête empilé : centrage des commandes, du titre et du fil d'Ariane ; défilement horizontal préservé si nécessaire.
- Boutons d'arborescence plus visibles (25 px, fond et contour, chevrons renforcés) dans les deux explorateurs.
- Tooltip familial : contrôle du pointeur et réconciliation après défilement, informations sur le nombre d'enfants directs et de descendants pour le bouton enfants.
- Liste familiale : état des branches conservé en mémoire et sessionStorage, par chemin de page et position structurelle du nœud (500 branches maximum). Une modification de structure DOM peut changer la correspondance après reload.
- Menu contextuel des catégories : fond, contour, rayon, ombre et flou harmonisés avec la recherche HTML.
- Poignée latérale : transition de 200 ms à l'entrée/sortie du panneau.
- Image 8 interprétée comme chevauchement de la recherche avec les barres et scrollbars claires : placement borné au-dessus du panneau et des docks qui intersectent horizontalement la popup ; couleurs sombres des scrollbars. Dans une fenêtre très basse, l'espace disponible peut rester insuffisant.

## Tests effectués
- 17/17 suites Node.js sur le code final ; compilation et syntaxe du bundle et du runtime vérifiées.
- Chromium Linux : dev26-ui-smoke.py en HTML et PHP sur code final ; options, descendants, branches et stockage, tooltips, recherche 28 puis 570 lignes, annulation des lots, centrage, déplacement intermédiaire poignée, fond/contour, animation de hauteur du tooltip.
- Chromium : dev4-dom-tree-smoke.py (720/1350 px, HTML/PHP) sur code final.
- dev22-header-preview-smoke.py et dev24-version-story-smoke.py (délais accélérés) réussis avant les deux derniers ajustements de persistance/filtrage.
- Pas de test VS Code natif Windows/macOS ni de campagne complète des 32 messages. Pas de mesure de FPS sur les projets réels. L'ancien test d'animation des catégories n'a pas été relancé.
