# VWB 1.1.2 — DEV.39

## Pile de notifications
- Les notifications distinctes en attente restent dans leur ordre d’arrivée (FIFO), sans l'ancienne suppression automatique à cinq messages. Jusqu’à trois cartes passives apparaissent derrière la notification active, avec un compteur du nombre total en attente.
- Seule la notification active possède une horloge, un indicateur de progression, un bouton de fermeture et des gestes. Les cartes derrière sont transparentes aux interactions et masquées aux technologies d'assistance. Chaque nouvelle notification active reçoit la durée complète habituelle (4,4 s pour un avertissement, 2,7 s sinon).
- Lors du glissement et en mode agrandi, les cartes en attente s’effacent visuellement ; le compteur est indiqué dans les détails. Les messages continuent d'arriver dans la file. Le compte à rebours reste suspendu pendant le glissement, le survol et l'agrandissement. La pile revient après l'animation de réduction (340 ms). Fermer la notification active laisse passer la suivante.
- Les doublons actifs réinitialisent le compte à rebours, même en mode agrandi ; les doublons en attente sont dédupliqués. Respect de prefers-reduced-motion pour les animations de la pile. L'en-tête et le halo Source ne sont pas modifiés.

## Vérifications et limites
- 19/19 tests Node.js réussis ; compilation et syntaxe du bundle/runtime vérifiées.
- Chromium : tests dédiés HTML (1350×900) et mode PHP simulé (720×600), huit notifications en attente, ordre FIFO, minuterie unique, doublons, agrandissement pendant plus de 4,4 secondes, nouvelle notification pendant le mode agrandi, réduction, promotion automatique et fermeture de toutes les cartes. Ancien test DEV.38 (tooltip Source, halo et notifications identiques) réussi dans les deux modes.
- Validation dans VS Code natif macOS/Windows nécessaire. Pas de nouvelle campagne visuelle exhaustive. La file demeure propre à l'aperçu et n'est pas persistée après un remplacement complet du document. La source historique des notifications et ses filtres restent inchangés.
