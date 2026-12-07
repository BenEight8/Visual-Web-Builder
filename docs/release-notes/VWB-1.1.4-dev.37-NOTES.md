# VWB 1.1.4-dev.37 — Suppression des flashs de défilement

- Update Center : le mouvement vertical du contenu est isolé dans un conteneur de taille naturelle, sans créer de débordement défilable pendant le fondu d’ouverture ou un changement d’état. Le défilement réel des notes reste disponible.
- Interface des catégories : le débordement horizontal du glissement est masqué uniquement pendant la transition, dans les deux sens. Le défilement vertical et les animations existantes sont conservés.
- Vérifications Node et test Chromium ciblé ; validation native VS Code à effectuer.
