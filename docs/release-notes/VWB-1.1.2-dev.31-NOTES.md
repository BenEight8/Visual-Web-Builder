# VWB 1.1.2-dev.31 — explorateur HTML dans la ligne familiale

- La loupe DOM est désormais à gauche du fil d’Ariane, dans un conteneur partagé, indépendant du titre et des badges.
- Le bouton reste hors du conteneur défilant et reconstruit lors d’une sélection.
- En disposition multiligne, la ligne familiale conserve son centrage. La fenêtre de recherche est repositionnée lors du recalcul de l’en-tête.
- Le calcul des largeurs inclut désormais le bouton DOM dans le groupe familial, sans réduire la largeur minimale du champ de recherche CSS.
- Aucun changement volontaire de la poignée, des fonctions d’édition, du proxy PHP ou de la sécurité.

## Vérifications
- 19/19 suites Node.js ; compilation et contrôle syntaxique du bundle et du runtime.
- `dev31-family-search-smoke.py` : sept largeurs (520–1480 px), HTML et mode PHP simulé, ouverture et filtre de l’explorateur, absence de sélection, commandes contenues dans l’en-tête.
- `dev28-search-minimum-smoke.py` : sept largeurs en HTML et PHP, recherche CSS intégrée/flottante.
- Tests Chromium Linux avec API simulée ; pas de validation VS Code native macOS/Windows ni de campagne visuelle exhaustive.
