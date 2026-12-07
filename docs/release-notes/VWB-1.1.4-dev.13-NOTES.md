# VWB 1.1.4-dev.13 — Guide de permutation (privée)

Base DEV.12 ; même identifiant d’extension.

- Zone d’approche nominale étendue de 145 à 300 px, distance calculée à partir du rectangle occupé et de la barre glissée. La validation tient compte de la position de la poignée, du recouvrement réel et de la géométrie finale des deux emplacements.
- Les tirets vont de la barre glissée vers la véritable barre occupée, en utilisant les bords réels et une trajectoire extérieure en cas de recouvrement. Le tracé se recalcule pendant le drag, indépendamment du tooltip.
- Tooltip au-dessus de la barre déplacée, décalé vers la cible. Si l’espace supérieur est insuffisant, position latérale ou inférieure sans chevauchement lorsque possible.
- Préférences de taille, animation de permutation de 400 ms et annulation conservées.

## Validation
- Build 38 fragments, syntaxe du bundle et 27/27 tests Node.js réussis.
- Chromium HTML et PHP : 24 permutations sur six configurations par type (920–1740 px, URL jusqu’à 1600 px, compact ou normal), exécutées en deux séries. Tests du guide à distance, des extrémités, des rectangles finaux et de l’absence de chevauchement du tooltip ; position supérieure explicitement vérifiée dans la seconde série (8 permutations).
- Pas de validation exhaustive de l’édition, du DM V2 ni du correctif anti-flash. VS Code natif Windows/macOS non testé. DM V3 expérimental, PHP bêta.
