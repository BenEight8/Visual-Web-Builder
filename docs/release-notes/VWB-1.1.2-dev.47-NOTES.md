# VWB 1.1.2-dev.47 — Largeur indépendante de la barre URL haute

- Deux préférences de largeur : la largeur habituelle (bas/attachée/empilée) et celle du dock URL détaché en haut. La seconde est initialisée à partir de la largeur habituelle si elle n'a pas encore été enregistrée.
- La poignée de largeur conserve ses gestes : glisser, double-clic (460 px), clavier. Seul le profil actif est modifié. Un changement de disposition interrompt un redimensionnement devenu incompatible.
- En haut, la largeur disponible ne dépend plus de la marge à gauche du panneau : la rangée supérieure réserve toutefois la largeur effective de Zoom, même si Zoom est en bas, ainsi qu'un espace de 10 px et les marges latérales. La préférence n'est pas écrasée par une réduction de la fenêtre.
- Les indicateurs de dépôt URL montrent la largeur finale de chaque destination. Le dépôt URL sur le côté droit reste interdit, même lorsque la barre haute est très longue. Les animations d'approche et poignées inversées sont conservées.
- Tous les dossiers tests, examples et docs sont conservés.

## Validation
- Build, syntaxe JavaScript et 20/20 tests Node.js : OK.
- dev47-url-top-width-smoke.py : HTML et PHP simulé, deux profils, redimensionnement réel, reset, géométrie des zones, réserve Zoom, limite responsive, réattachement et démarrage depuis des préférences sauvegardées : OK.
- dev46-dock-approach-smoke.py et dev20-layout-smoke.py : HTML et PHP simulé OK.
- dev45-dock-grip-smoke.py : HTML OK ; exécution groupée interrompue, scénario PHP relancé séparément et réussi.
- Validation VS Code natif et rechargement PHP réel non effectués.
