# VWB 1.1.1-dev.1 — Correction du redimensionnement et des couches

## Modifications
- `src/client/runtime/08-gesture-previews.part.jsfrag` : remplace l’appel invalide `item.pageOverlayRect(el)` par `pageOverlayRect(item.el)` ; évite une `ReferenceError` répétée à chaque pointermove pendant le redimensionnement.
- La poignée du coin actif ou le point médian du bord manipulé conserve la classe `__vwb_handle_hot` durant tout le geste, y compris après `pointerleave`, puis la retire sur `pointerup`, `pointercancel` et perte de focus.
- `src/client/overlay.css` : le contour orange `#__vwb_box` utilise le même `z-index` que le contour bleu `#__vwb_hover_box` (2147483645), derrière Zoom et URL (2147483646). Les points médians actifs reprennent également le grossissement visuel des points au survol.

## Validation automatisée (Chromium headless avec le runtime complet)
- Sélection effective d’un `<canvas>`, redimensionnement via coin haut droit, puis déplacement hors de la poignée : éclairage maintenu, variation de largeur calculée et absence d’exception JavaScript.
- Relâchement de la souris : poignée désactivée.
- Redimensionnement depuis un segment droit : point médian allumé pendant le geste et désactivé au relâchement.
- Contrôle des calques calculés : orange/bleu à 2147483645, docks URL/Zoom à 2147483646 ; les clics atteignent le dock URL malgré la superposition du cadre orange.
- Tests de sécurité de la RC.1 (13 HTTP + 7 presse-papiers + 4 chemins/workspace) passés.

## Validation manuelle recommandée
1. Ouvrir une page contenant un canvas ou un bloc large, sélectionner puis tirer une poignée et vérifier l’absence de spam en console Chromium.
2. Garder le bouton gauche enfoncé et éloigner le curseur de la poignée : elle reste éclairée, jusqu’au relâchement.
3. Sélectionner un élément couvrant le haut/bas des barres URL/Zoom : l’encadrement orange et ses poignées ne doivent pas les recouvrir ni bloquer leurs boutons.

**Limites :** essais Chromium simulés ; non encore validé dans VS Code macOS ou Windows. Aucun changement à V1.1.0 STABLE.
