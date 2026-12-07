# VWB 1.1.2-dev.45 — Poignées orientées et cibles plus visibles

- Les deux poignées restent centrées, de taille 42 × 15 px, avec leurs deux tirets et leurs courbes. En position basse, elles s'ouvrent vers le haut et se rétractent vers le bas. En position haute, le SVG est retourné de 180° et la poignée s'ouvre vers le bas, puis se rétracte vers le haut. Les animations de 180 ms et la capture du pointeur sont conservées.
- Les deux cibles de dépôt utilisent des pointillés bleus de 2 px, un fond légèrement teinté et un halo contrasté. La cible active bénéficie d'un contour et d'un halo plus lumineux. Aucun changement de la zone de validation du dépôt.
- Les ancrages (dont la marge haute de 22 px), la mémorisation indépendante, les positions autorisées, les retours animés et le réattachement restent ceux de la DEV.44. Les poignées restent réservées à la disposition latérale détachée.
- Aucun retrait de fichiers historiques, tests, exemples ou documentation.

Validation : compilation, syntaxe du bundle et du runtime de test, 20/20 tests Node.js, nouveau test Chromium HTML et PHP simulé (orientation, géométrie, survol, contraste des cibles, déplacements, dépôts invalides, clavier, Échap, redimensionnement, stockage). Ancien test responsive DEV.20 réussi en HTML et PHP simulé. VS Code natif macOS/Windows et proxy PHP réel non testés. Les anciens tests n'ont pas tous été relancés.
