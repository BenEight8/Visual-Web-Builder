# VWB DEV.44 — Reload, docks, tooltips et DevTools

Date : 2 novembre 2026. Version de départ : DEV.43.

## Changements ciblés

1. Mise en attente invisible des deux docks durant l'initialisation (`__vwb_booting`) pour éviter une frame dans un état ou emplacement transitoire.
2. Largeur constante du Zoom compact : 70 px, sans dépendance à une mesure du bouton pendant le chargement.
3. Calcul de la place de la barre URL par rapport à la largeur **cible** du Zoom (70 ou 290 px), et non à sa largeur interpolée par une animation CSS.
4. Suppression du feedback `ResizeObserver` sur la largeur animée des docks, tout en conservant l'observation du panneau et le suivi des repositionnements intentionnels.
5. Tooltip de bascule ancré verticalement sur le rectangle fixe du dock. Pendant une bascule, sa transition `translateY` est désactivée jusqu'au départ du survol; elle reste active à l'apparition normale d'un tooltip.
6. Premier texte « Clique un élément » créé avec sa classe CSS définitive, puis rendu avant révélation des docks.
7. Lorsque VS Code expose la commande `workbench.action.webview.openDeveloperTools`, ouverture prioritaire des DevTools dédiés à la Webview. Sinon repli vers `workbench.action.toggleDevTools`.

## Vérifications réalisées

- Assemblage : `node tools/build.js` — 36 fragments, empreinte SHA validée.
- Vérification syntaxique : `node --check dist/extension.bundle.js`.
- Chromium dans iframe avec pont hôte simulé : aucun `pageerror` dans les scénarios ci-dessous.
- Barre Zoom et URL initialement compactes : largeurs respectives 70 et 43 px après hydratation ; texte sans sélection 11 px.
- Resizing de la Webview avec docks compacts : 1 070, 1 050, 960 et 730 px ; aucune superposition.
- Resizing avec docks développés : 1 050, 910, 810, 760, 735 et 712 px ; aucune superposition.
- Tooltips des boutons Zoom et URL après clic : positions x/y constantes à travers 12 mesures prises à ~25 ms d'intervalle pour chaque animation.
- Sauvegarde du style du site adversarial (règle globale `button {font-size:45px!important}` et `html * {letter-spacing:8px!important}`) : largeur du Zoom et texte VWB inchangés.

## Limites de validation

- Ces essais se font dans Chromium avec une Webview et du stockage simulés, et non dans une vraie instance de VS Code macOS.
- Le comportement exact des DevTools dépend de la version de VS Code et de la commande effectivement disponible.
- Le bouton de rechargement du workbench **principal** dans les DevTools natifs n'est pas interceptable par le JavaScript de la Webview et peut fermer la fenêtre DevTools. Préférer la commande VWB de rechargement de l'aperçu, ou « Développeur : Recharger les Webviews ».
- Les 179 tests ATLAS LAB n'ont pas tous été rejoués.
