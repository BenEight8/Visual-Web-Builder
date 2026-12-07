# VWB 1.1.2-dev.22 — Survol des enfants, progression et en-tête

Base : DEV.21. HTML et PHP utilisent le même runtime pour ces modifications.

## Correctifs
- Prévisualisation enfants : conservation de la cible logique lors des défilements et réconciliation avec la ligne réellement sous le curseur après les événements de sortie/entrée de Chromium. Suivi du contour lors du déplacement dans la liste ; nettoyage à la sortie, à la fermeture ou au changement de sélection. Aucun délai d’expiration ajouté.
- Les options/optgroups natifs sans rectangle visible utilisent le rectangle du `select` comme proxy, explicitement indiqué dans l'infobulle. Aucune ouverture forcée du menu déroulant, aucun changement de valeur. Les autres éléments sans rectangle rendu ne peuvent pas être encadrés individuellement.
- L'indicateur de progression a quitté le flux du header et est ancré au bord droit de la barre URL. Capsule de 62 × 22 px (limitée à la largeur du bouton en mode compact), sans libellé superflu. Apparition avec un décalage horizontal de 5 px et vertical de 8 px vers le haut, disparition inverse ; transition 280 ms, confirmation à 100 % pendant une seconde. Pour éviter la sortie de l'écran lorsque la barre URL est très haute, la capsule se place en dessous. Le pourcentage reste une estimation par étapes. L'annulation et le tooltip sont conservés ; en mode compact, le survol de la capsule remplace temporairement le pourcentage par la croix d'annulation. Réduction des mouvements respectée.
- En-tête : à une largeur de panneau inférieure ou égale à 680 px, le fil d'Ariane bénéficie d'une rangée pleine largeur au lieu d'une colonne étroite ; titre, version et badge de type restent groupés. La zone Source vide ne consomme plus d'espace. Les autres commandes restent accessibles et l'information n'est pas tronquée volontairement.

## Validation
- `dev22-header-preview-smoke.py` : Chromium Linux réel, API VS Code simulée, HTML et PHP. Panneau de 520 px, survol alterné quatre fois d'enfants éloignés, contour géométrique correct après scroll, sortie du curseur, proxy `select` pour `option`, en-tête invariant pendant progression, animation intermédiaire, mode URL compact, fin et disparition du badge.
- `dev19-parity-smoke.py`, `dev20-layout-smoke.py`, `dev21-reading-copy-smoke.py` : réussite sur le correctif avant l'ultime ajustement de taille et d'accessibilité de la capsule. `dev8-ui-offline-smoke.py` : réussite sur la version finale (navigation, annulation et tooltip) ; nouveau test DEV.22 relancé après cet ajustement.
- 17 suites Node.js, compilation et contrôles syntaxiques bundle et runtime.

## Limites
Pas de validation native Windows/macOS ni d'affirmation que toutes les combinaisons de survol sont résolues. Le menu natif fermé ne permet pas de tracer le rectangle d'une option individuelle. L'ancien échec du test d'animation des catégories signalé en DEV.20 n'a pas été réévalué ici. Les tests de navigation utilisent un hôte simulé ; pas de nouvelle validation de connexion réelle PHP dans VS Code.
