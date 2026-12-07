# VWB 1.1.2-dev.30 — suivi plus réactif de la poignée

Base DEV.29. Le suivi vertical utilisait une transition CSS de 160 ms retargetée à chaque pointermove, créant un retard perceptible. La classe `tracking` applique désormais une transition de 24 ms ease-out pendant le survol et la capture du pointeur. Le retour au centre garde la transition de 160 ms. La préférence de réduction des mouvements désactive les deux transitions. La zone interactive, le déplacement horizontal, les limites, le double-clic de réinitialisation et les curseurs sont inchangés.

## Vérifications
- 19/19 suites Node.js réussies.
- `tests/dev30-width-grip-smoke.py` : Chromium Linux, HTML et PHP, suivi successif, limites, sortie, déplacement symétrique, double-clic, préférence de mouvements réduits. Écart maximal observé de 5,43 px lors de la série de mouvements échantillonnés après 34 ms (ne mesure pas la latence native de VS Code).
- Bundle et runtime générés et vérifiés syntaxiquement. Les archives sont vérifiées.
- VS Code natif macOS/Windows non testé ; pas de garantie de latence nulle. Les anciens tests visuels complets n'ont pas été relancés. Le test DEV.29 d'une transition lente reste un test historique ; DEV.30 utilise le nouveau test.
