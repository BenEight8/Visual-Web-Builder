# VWB 1.1.3-dev.3 — DM V2 : performances et corrections

Version privée expérimentale, basée sur les sources 1.1.3-dev.2. Identifiant `local-ben.visual-web-builder-dev` inchangé.

## Modifications
- Projection DOM déclenchée par les mutations des surfaces de VWB, regroupées par fenêtre de 32 ms, avec contrôle de secours au heartbeat de 750 ms. Les événements de souris ne déclenchent plus chacun une sérialisation complète. Les surfaces d’inspection propres au site sont exclues de l’observation pertinente.
- Suppression du calcul de la cinquantaine de propriétés CSS de l’ancien protocole DM V1 lors de la projection V2. Le moteur d’édition original, les contrôles, le canal de validation et l’historique restent en place. La projection reste un arbre complet quand des données changent (pas un protocole de patch incrémental).
- Réduction des écritures CSS identiques liées à l’opacité, et des recalculs de mise à l’échelle de l’iframe détachée.
- Relais du geste initial d’une fenêtre visible pendant un retard d’activation de VS Code (250 ms maximum, validation du document et de la sélection, aucune exécution avant activation). Capture du pointeur dans le contrôleur, sans demander de capture native sur le pointeur synthétique des poignées dans le document source ; annulation sur perte de capture ou de focus.
- Recalcul de l’avatar d’opacité après zoom, changement de géométrie des actions et dans le document miroir à partir du bouton réellement affiché. Le calque 100 % opaque est conservé.

## Validation
- Assemblage des 38 fragments et vérification de syntaxe du bundle.
- 22 suites Node.js, dont test du relais en cas de retard d’activation.
- Chromium HTML et PHP : catégories, recherche, édition CSS réelle, mode édition, menus, rattachement ; premier glissement de la poignée de hauteur 400 → 465 px ; écart avatar/bouton inférieur à 0,02 pixel CSS aux zooms 100, 120, 150, 200 % dans les deux documents.
- Les tests Chromium utilisent deux pages et un relais simulant VS Code. Pas de mesure CPU/FPS native ni validation du focus sous Windows/macOS réels. L'extension reste expérimentale et la parité complète du DM n'est pas garantie. La fluidité de toutes les animations, les autres gestes et le comportement pendant un rechargement natif sont à vérifier.

## Installation
macOS : `code --install-extension "$HOME/Downloads/Visual-Web-Builder-1.1.3-dev.3.vsix" --force`

Windows PowerShell : `code --install-extension "$env:USERPROFILE\Downloads\Visual-Web-Builder-1.1.3-dev.3.vsix" --force`

Fermer les aperçus VWB ouverts avant l'installation, puis recharger VS Code. Pour revenir en arrière, réinstaller la DEV.2 avec `--force`.
