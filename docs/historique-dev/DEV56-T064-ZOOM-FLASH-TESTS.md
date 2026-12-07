# DEV.56 — Correction du flash T064 (zoom racine)

## Retours utilisateurs
- T065, T067, T078, T108, T109, T110, T111, T112 : **validés sur macOS** dans DEV.55.
- T064 `html { zoom: 1.4 !important; }` : échelle compensée, mais flashs lors du commentaire/décommentaire.

## Cause reproduite
En DEV.55, la réaction du MutationObserver était reportée à un `requestAnimationFrame` : lorsque la valeur de `zoom` changeait, le dock de 290 px pouvait mesurer 406 px (activation) ou 207 px (désactivation) avant recalcul.

## Correction ciblée
- Compensation synchrone dans la microtask MutationObserver, avant le premier frame dessiné.
- `ResizeObserver` sur la racine `<html>` pour les modifications CSSOM (`insertRule/deleteRule`) et changements de media ou styles externes. Le callback intervient avant le rendu.
- Écoute `load` capture des feuilles CSS externes et resize ; fallback périodique préservé pour les cas rares.
- Aucune interception ni modification du CSS inspecté, et pas de redéfinition des API CSSOM natives.

## Résultats Chromium headless
- **30** bascules du contenu `<style>` : écart géométrique max **0 px** dès le premier `requestAnimationFrame`.
- **20** bascules CSSOM : écart max **0 px** au second `requestAnimationFrame` (ResizeObserver s'exécute après le callback rAF, avant paint).
- **20** bascules de `html.style.zoom` : écart max **0 px** dès le premier rAF.
- Neuf règles CSS adverses de DEV.55 : **29/29 assertions réussies**, sans exception JS.
- Le contrôle automatisé ne remplace pas la vérification visuelle des flashs dans VS Code Chromium sur macOS ; retester T064 lors du commentaire/décommentaire et à la sauvegarde.
