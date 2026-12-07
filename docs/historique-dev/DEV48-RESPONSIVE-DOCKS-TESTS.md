# DEV.48 — Barres URL et Zoom adaptatives

## Fonctionnement

- **Fenêtre large** : URL et Zoom sur la même rangée, à gauche et à droite du panneau VWB.
- **Fenêtre étroite** : URL placée immédiatement **au-dessus** du Zoom, avec leur bord droit aligné, sans chevauchement.
- **Fenêtre trop étroite** : les deux barres se transforment automatiquement en boutons compacts ; les demandes d'expansion sont refusées par un flash rouge de 600 ms, suivant le signal visuel du reset Zoom déjà à 100 %.
- **Retour à une largeur suffisante** : les préférences d'expansion/réduction que l'utilisateur avait choisies sont réappliquées ; elles n'ont jamais été écrasées par la sécurité.
- **Entrée et sortie de sécurité** : fondu de 330 ms. Hystérésis distincte entre réduction forcée et sortie de sécurité pour éviter les clignotements lors de changements de quelques pixels.
- **Mode de fenêtre étroite VWB** : les barres restent visibles et utilisables, contrairement à la DEV.47.

## Tests automatisés exécutés

Chromium headless, page HTML VWB injectée, dimensions testées : 1000, 730, 540, 420, 360, 335, 325, 316, 305, 280, 250, 200, 330, 350, puis retour à 540 et 1000 pixels.

- Pas de chevauchement entre Zoom et URL à ces dimensions ; alignement sur le bord droit lorsqu'elles sont empilées.
- Passage en mode compact forcé dans les fenêtres très étroites, boutons demeurant visibles.
- Deux clics d'expansion refusés avec classe de flash rouge et pseudo-élément CSS correctement animés, sans mutation du localStorage.
- Restauration de la préférence manuelle Zoom compact après sortie de sécurité.
- Animation CSS mesurée dans Chromium : `vwb-dock-safety-fade-in` et `vwb-dock-safety-fade-out` actives et opacity transitoire entre 0 et 1.
- Redimensionnements répétés autour des seuils : absence de bascule oscillatoire grâce à l'hystérésis.
- Aucune exception JS pendant ces scénarios.
- Le bundle Node 36 fragments a été reconstruit, puis vérifié syntaxiquement. Code client généré vérifié avec `node --check`.

## Portée et limites

Tests Chromium simulés, **pas de validation dans le vrai VS Code macOS**, ni de campagne intégrale de 179 cas ATLAS LAB. Pas de modification du serveur de fichiers ni des erreurs 404 observées précédemment, qui nécessitent un diagnostic séparé. Les contraintes de largeur extrêmes, plus étroites que les boutons eux-mêmes, peuvent ne pas permettre leur affichage intégral.
