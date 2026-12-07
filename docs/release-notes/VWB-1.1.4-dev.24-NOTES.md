# VWB 1.1.4-dev.24 — privée

## Explorateur des éléments HTML
- Correction du positionnement après développement/réduction des parents : la DEV.23 recalculait une fois la position, alors que la hauteur des lignes continuait à évoluer pendant 220 ms. Reproduction : menu réduit restant à plus de 230 px de son ancrage attendu.
- Taille mesurée sans la transformation du fondu d'ouverture ; ResizeObserver sur le panneau, recalcul lors des animations et à leur fin. Translation CSS indépendante du fondu, avec bornes calculées sur la hauteur réelle à chaque image. Marge de 8 px dans la fenêtre et espace de 6 px par rapport au bouton lorsque possible.
- Choix du dessus ou du dessous selon l'espace disponible. Conservation du côté si celui-ci reste adapté ; sinon changement de côté ou rapprochement des limites de la fenêtre. Hauteur limitée à 460 px / 65 % de la fenêtre, en-tête et recherche non comprimés, défilement interne.
- Animations des branches de 220 ms, logique de recherche, mode Édition OFF de DEV.22 et correctif Docker de DEV.23 conservés. Aucun changement de source utilisateur.

## Validation
- Compilation des 38 fragments et syntaxe du bundle contrôlées ; 33/33 tests Node.js réussis.
- Chromium : 12 configurations HTML/PHP × 3 tailles (1450×940, 720×480, 520×300) × animations normales/réduites. Pour chacune, 3 positions contrôlées du bouton (haut/milieu/bas), réduction, développement, filtrage et remise à zéro ; mesures intermédiaires et finales du rectangle. 36 combinaisons / 144 transitions principales validées.
- Deux tests DM V3 sur le vrai contrôleur et le relais VS Code simulé (HTML et PHP) : branches animées et repositionnement. Quatre essais de lecture seule de DEV.22 (classique / DM V3, HTML/PHP) passent également.
- Test de géométrie exécuté contre le runtime DEV.23 : échec reproduit à la réduction de branche.
- Tests sous VS Code natif, DM V2, suites exhaustives d'édition et anti-flash non relancés. Fenêtres inférieures à 520×300 non testées. La marge de 8 px concerne l'explorateur ouvert, hors effet de fondu d'ouverture/fermeture. Version publique inchangée.
