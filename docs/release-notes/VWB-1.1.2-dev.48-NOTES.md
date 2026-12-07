# VWB 1.1.2-dev.48 — Dock geometry & hover opacity

- Marges verticales symétriques en disposition détachée : la marge haute reprend la marge basse réelle du panneau (10 px en disposition normale, 12 px sans panneau visible). Les poignées restent orientées vers l'intérieur de l'écran.
- Détection du dépôt par largeur de destination : la barre URL haute accepte désormais toute sa zone disponible, y compris au-delà du milieu de la fenêtre, sans empiéter sur la réserve Zoom. La zone basse conserve sa largeur et son côté.
- Interpolation temporaire de la largeur URL en fonction de la proximité de la destination, avec maintien du centre de la poignée sous le pointeur. Dépôt, annulation et retour ne modifient pas les deux préférences de largeur. Les pulsations DEV.46 restent actives.
- Interrupteur « 100 % au survol » dans le menu d'opacité, désactivé par défaut et mémorisé localement. Seule l'interface survolée (VWB, URL ou Zoom) devient opaque ; à la sortie le pourcentage choisi est restauré. Les autres interfaces et le réglage de base restent inchangés.

## Validation
- Compilation et syntaxe du bundle/runtime : OK.
- Node.js : 20/20.
- Chromium HTML et PHP simulé : dev48-dock-opacity-smoke, dev47-url-top-width-smoke, dev46-dock-approach-smoke, dev44-dock-position-smoke : OK.
- Curseur d'opacité historique : 1440 × 860 et 720 × 800 : OK.
- dev45-dock-grip-smoke : HTML OK ; PHP non terminé dans le délai disponible (arrêt du processus, EPIPE Playwright). Pas de validation exhaustive native VS Code ni via serveur PHP réel pour ces nouveaux comportements.
- Anciens tests conservés ; seules les attentes de marge haute de DEV.44–46 ont été adaptées à 10 px.
- DEV.47 et 1.1.1 stable inchangées.
