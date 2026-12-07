# VWB 1.1.3-dev.4 — Detached Mode V2 : interaction locale

Version privée expérimentale. Base : DEV.3, identifiant `local-ben.visual-web-builder-dev` conservé. Aucun retour à une ancienne interface.

## Correctifs
- Les deux poignées du panneau disposent d'un rendu local au rythme de `requestAnimationFrame`. Pendant leur déplacement, les captures d'interface reçues sont mises en attente : elles ne viennent plus écraser la géométrie locale. La capture du pointeur repose sur la racine fixe du document, plutôt que sur le marqueur mobile. La hauteur est validée par le gestionnaire original au relâchement ; la largeur est validée par le setter original, avec contrôle du document, de la sélection, de la cible et des dimensions. Une confirmation de geste synchronise ensuite l'état ; perte de capture/connexion : annulation ou resynchronisation.
- Le titre retrouve le survol coloré animé et le marqueur de largeur retrouve la réaction à la proximité et le suivi de la souris. Les deux modes utilisent les mêmes fonctions de calcul pour ces effets. Les animations autonomes de titre ne sont pas toutes portées dans le DM.
- Optimisation de la projection : mémorisation des sous-arbres inchangés, invalidation sur mutations, surveillance des valeurs de champs et du défilement, réutilisation des versions de nœuds. Plus de lecture des positions de défilement de chaque nœud. Le miroir ne réapplique pas les attributs des nœuds dont la version est inchangée. Les messages restent des instantanés complets, pas des patchs de transport incrémentaux.
- Indicateur DM compact centré en haut, bouton « Désactiver le DM · Rattacher » sur la ligne suivante, zone de rendu séparée de 76 px en haut pour empêcher le panneau, l’URL et le zoom d’y pénétrer. Les proportions restent adaptées à la fenêtre par mise à l'échelle de la projection.
- Les correctifs d'opacité DEV.3 sont conservés.

## Validation
- Assemblage des 38 fragments, vérification de syntaxe et 22/22 suites Node.js réussies.
- Tests Chromium HTML et PHP avec relais simulé : sélection, édition CSS réelle, catégories, recherche, édition ON/OFF, rattachement. Glissement local de hauteur (467,70 à 410,41 px) pendant 30 mouvements sans aucun événement de déplacement transmis ; hauteur finale synchronisée. Largeur (1344 à 1187,75 px) puis valeur source 1188 px. Survol du titre animé, marqueur de proximité, indicateur centré et docks/panneau dans la zone réservée. Alignement de l’opacité aux zooms 100, 120, 150 et 200 % (écart 0,015625 px CSS dans le banc de test).
- Le test de glissement sans relais ne constitue pas un benchmark natif de FPS/CPU. Pas de VS Code natif Windows/macOS dans l'environnement de test. Parité complète des animations, autres gestes, transitions de disposition et comportement de focus natif encore à valider.

## Installation
Windows PowerShell : `code --install-extension "$env:USERPROFILE\Downloads\Visual-Web-Builder-1.1.3-dev.4.vsix" --force`

macOS : `code --install-extension "$HOME/Downloads/Visual-Web-Builder-1.1.3-dev.4.vsix" --force`

Fermer les aperçus VWB ouverts avant installation, puis recharger VS Code. Réinstaller DEV.3 avec `--force` si nécessaire.
