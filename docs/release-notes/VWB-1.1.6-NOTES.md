# VWB 1.1.6 PUBLIC

Promotion de la 1.1.6-dev.13, à la demande du mainteneur, sans ajout de fonctionnalités au runtime.

## Nouveautés et corrections cumulées
- CSS Preview : aperçu direct des feuilles CSS, exemples visuels isolés, recherche instantanée, accès à la source, usages HTML/PHP du projet et compteurs. Analyse statique et bornée ; les sélecteurs complexes restent simulés et les usages dynamiques ne sont pas garantis.
- PHP/Docker : meilleure détection du DocumentRoot Apache, diagnostics en lecture seule et gestion de la priorité CSS locale.
- Favoris : réorganisation par glisser-déposer, commandes de tri, repères et animations ; recherche CSS et filtres de favoris.
- Aperçu et DM : restauration native, reconnexion par chemin exact, raccourcis Ctrl+Tab, Maj+clic pour retrouver l’aperçu associé et navigation vers le fichier source.
- Mode lecture : destination des liens affichée près du pointeur, survol non mutatif dans l’explorateur.
- Interface : opacité commune ou indépendante, barres URL/Zoom, zones de survol, ligne familiale adaptative, pagination et explorateur HTML progressif ; récupération différée au démarrage.

## Installation
- Canal Public dans Update Center, puis télécharger, installer et recharger VS Code.
- VSIX manuel : visual-web-builder-1.1.6.vsix. Identifiant historique et réglages conservés ; VS Code 1.95 minimum.

## Limites et validation
- Publication demandée sur la base de la DEV.13. La validation DEV a signalé 2 échecs Node (restauration et sélection PHP) et 2 échecs Chromium (alignement DOM et animation de barre). Voir https://github.com/BenEight8/Visual-Web-Builder/actions/runs/49639873448. Ces échecs ne sont pas présentés comme résolus.
- PHP reste en bêta ; DM V3 expérimental et DM V2 de secours. Fenêtre secondaire noire sous Windows également observée dans le navigateur intégré de VS Code ; protection CSS/PHP renforcée reportée.
