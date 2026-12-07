# VWB 1.1.2-dev.46 — Attraction visuelle des zones de dépôt

- Sur les deux docks détachés, la cible du côté autorisé s'illumine progressivement dans les 120 px précédant l'enveloppe de dépôt existante. Le fond bleu et le halo s'intensifient selon la proximité du pointeur.
- Quand le dépôt est autorisé, une onde lumineuse s'étend et s'estompe autour du contour (cycle 1,15 s), et la barre elle-même reçoit un halo bleu. Le déplacement à l'intérieur de cette zone ne redémarre pas la pulsation.
- Hors du côté autorisé, après éloignement, annulation ou relâchement, les effets de validation sont retirés. Une zone seulement proche ne permet pas de déposer la barre. Aucun aimant physique : le suivi du pointeur, les seuils de dépôt, la géométrie, les poignées inversées et les positions mémorisées sont inchangés.
- Respect de prefers-reduced-motion : contour statique sans pulsation ni transition.
- Tous les tests, exemples et documents antérieurs sont conservés.

Validation : compilation et syntaxe du bundle/runtime, 20/20 tests Node.js, nouveau test Chromium DEV.46 HTML et PHP simulé (proximité graduée, refus hors zone, pulsation stable, nettoyage, réduction des animations, Échap), non-régression DEV.45 HTML et PHP simulé (poignées, dépôt, redimensionnement, stockage). VS Code natif et proxy PHP réel non testés ; les autres anciens tests n'ont pas tous été relancés.
