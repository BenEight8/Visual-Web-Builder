# VWB 1.1.3-dev.1 — Detached Mode V1 (privé)

Base : 1.1.2 STABLE. Identité technique conservée : `local-ben.visual-web-builder-dev`. La STABLE n'est pas modifiée ; installer ce VSIX remplace temporairement l'extension installée. Garder le VSIX STABLE pour revenir en arrière.

## Utilisation
- Ouvrir un aperçu HTML/PHP local, puis Cmd/Ctrl+Maj+P → Visual Web Builder: Détacher le panneau (DM V1). Le laboratoire Développeur propose aussi un bouton avec confirmation VS Code.
- Un second onglet de commandes apparaît à côté du site. Clic droit sur cet onglet → Move into New Window ; déplacer cette fenêtre vers un autre écran. V1 n'automatise pas ce déplacement.
- Sélectionner un élément sur la page, modifier une propriété et valider par Entrée/✓. Rattacher avec le bouton ou en fermant l'onglet DM.

## Architecture et limites
- Une seule page et une seule session de projet, un contrôleur VS Code distinct. Les 54 propriétés CSS sont une liste limitée, pas une migration intégrale de l'interface. Les modifications passent par commitCss/performHistory et les garde-fous existants, dont la validation des règles PHP. Pas d'exécution de JavaScript arbitraire depuis le contrôleur, pas de nouvel endpoint réseau.
- Identifiants de document et sélection, canal aléatoire par contrôleur, filtrage côté hôte et côté runtime. L'état est actualisé périodiquement (750 ms) et après pointerup/keyup ou une commande. Les commandes périmées sont rejetées. À la perte de liaison, le bail de 4,5 s expire et le panneau intégré revient. Ces protections ne changent pas les limites de confiance du DOM VWB : voir SECURITE-ET-LIMITES.md.
- URL/Zoom et panneau principal masqués sans modifier leurs préférences. Notifications et gestes de page restent sur le site. La saisie URL, les menus complets, favoris, catégories avancées, pseudo-classes, breakpoints, laboratoire et navigateur externe en DM restent à faire. Le mode intégré garde toutes ces fonctionnalités. Pas de restauration persistante DM après redémarrage de l'hôte.

## Validation
- Build manifest, compilation, contrôles syntaxiques du bundle et du runtime généré.
- 21/21 fichiers de tests Node.js réussis (20 précédents + 1 test de validation du contrôleur/liaison, sélection périmée, refus des actions inconnues et clôture).
- Deux pages Chromium distinctes avec le vrai moteur d'édition et serveur HTTP VWB ; relais VS Code simulé. HTML : écriture réelle, rejet de sélection périmée, Undo/Redo sur fichier, zoom, OFF et rattachement. Le remplacement de frame HTML a été annulé dans le banc de test après contrôle du fichier, car la navigation localhost native y est bloquée. PHP : écriture et Undo/Redo visibles dans la page, serveur PHP réel, transport CSS simulé, zoom, OFF, rattachement.
- Le déplacement vers une fenêtre flottante, le focus multi-écrans natif, le remplacement d'iframe complet en DM et la fermeture/recréation des Webviews dans VS Code doivent être testés sur macOS/Windows. Tous les anciens tests Chromium n'ont pas été relancés. Pas de publication Marketplace.
