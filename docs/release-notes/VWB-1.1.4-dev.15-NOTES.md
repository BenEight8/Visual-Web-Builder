# VWB 1.1.4-dev.15 — Guide de permutation adaptatif

Base : DEV.14. Identifiant conservé ; DM V3 expérimental et PHP bêta.

- Guide animé : segment droit vertical ou diagonal si l'écart horizontal des centres ne dépasse pas max(12 px, 1,35 × l'écart vertical entre les points d'ancrage). Au-delà, interpolation progressive des contrôles de Bézier ; arc extérieur conservé si les barres sont côte à côte ou se chevauchent verticalement. Le choix dépend de la géométrie des deux barres, pas de la souris. Cette heuristique ne constitue pas un moteur général d'évitement des obstacles.
- Ancrages centraux, tirets animés à 480 ms, seuils de détection, tooltip, animation de permutation de 400 ms et largeurs préférées inchangés.
- Modification limitée au tracé partagé ; mode classique et DM V3 en bénéficient.

## Validation
- Build 38 fragments et syntaxe du bundle : OK. 28/28 tests Node.js réussis, dont 25 paires de largeurs, 11 tracés adaptatifs et continuité au seuil droite/courbe.
- Chromium : 24/24 permutations adaptatives HTML/PHP (920–1740 px, modes compact/normal, URL préférée jusqu'à 1600 px). Ancrages, animation des tirets, tooltip, échange et positions finales validés.
- Chromium mode classique HTML : déplacements des deux barres, permutation et annulation validés.
- VS Code natif Windows/macOS non testé ; suites exhaustives d'édition, DM V2 et anti-flash non relancés. Pas de garantie de fluidité image par image dans VS Code natif.
