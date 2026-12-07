# VWB 1.1.3-dev.5 — géométrie native du Detached Mode

Base : DEV.4 privée, même identifiant `local-ben.visual-web-builder-dev`.

## Modifications
- Suppression du scale du document projeté. Le panneau se dimensionne dans la zone de rendu de la fenêtre détachée, en pixels CSS natifs. L'indicateur DM reste dans la zone réservée de 76 px.
- Le choix responsive des docks et les mesures de l'en-tête sont calculés par les mêmes fonctions dans le mode classique et le DM. Les préférences de réduction, largeur et positions des docks sont transmises séparément. Positionnement local des barres pendant les gestes, géométrie locale protégée des instantanés distants, limite verticale tenant compte des rangées de docks. Le repositionnement pendant le glissement est immédiat pour éviter le chevauchement ; les transitions exactes du mode classique ne sont pas toutes reproduites.
- Recalcul local de la disposition de l'en-tête, du centrage et de l'indicateur de catégorie, de la position des panneaux de recherche CSS et DOM. La hauteur finale est transmise en pixels au gestionnaire original.
- Le moteur original des 59 familles d'animations autonomes du titre est partagé entre les deux modes. Dans le DM, il fonctionne localement. Les éléments temporaires des animations ne sont plus sérialisés par le moteur source. Nettoyage sur interruption, survol, masquage, changement de document et préférence de mouvements réduits. Pas de suppression de familles d'animations.

## Validation
- Assemblage 38 fragments, syntaxe JavaScript, 22/22 suites Node.js.
- Tests Chromium HTML et PHP avec relais simulé : édition CSS réelle, catégorie, recherche, poignées locales, opacité aux zooms 100/120/150/200 %, rattachement.
- Tests ciblés HTML et PHP : largeurs 1344, 850, 600, 520, 700, 1100, 1344 px ; aucun chevauchement des deux docks ou avec le panneau dans les géométries mesurées. Glissement réel avec six positions successives, sans message de déplacement distant. Fenêtre de 800 × 650 px : panneau 794 px, taille de police identique au mode classique. Animation locale autonome et nettoyage après survol vérifiés.
- Test classique du moteur partagé : les 59 familles réelles WAAPI ont été exécutées, avec nettoyage intégral et géométrie stable ; cadence aléatoire et préférence de mouvements réduits vérifiées.
- Les performances CPU/FPS, la mise à l'échelle système et la gestion du focus dans deux vraies fenêtres VS Code Windows/macOS ne sont pas mesurées. La parité exhaustive des gestes des docks, des animations de transition et des autres popups reste à valider. Le changement de géométrie peut affecter les interactions dont les coordonnées restent interprétées dans la fenêtre source.

## Installation
Windows : `code --install-extension "$env:USERPROFILE\Downloads\Visual-Web-Builder-1.1.3-dev.5.vsix" --force`

macOS : `code --install-extension "$HOME/Downloads/Visual-Web-Builder-1.1.3-dev.5.vsix" --force`

Fermer les aperçus existants puis recharger VS Code. Réinstaller DEV.4 avec `--force` en cas de régression.
