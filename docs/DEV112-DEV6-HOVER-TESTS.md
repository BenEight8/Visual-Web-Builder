# Visual Web Builder — 1.1.2-dev.6

## Correctifs ciblés

- Échap HTML/PHP : dissociation de la désélection et du survol valide ; conservation du tooltip et des pointillés sans mouvement et sans redémarrage de l’animation. Les autres motifs de désélection conservent leur nettoyage.
- macOS local : contrôle complémentaire de la position réelle du curseur via AppKit (`NSEvent.mouseLocation`, processus système `osascript`, 10 mesures/s). Comparaison avec la géométrie de l’aperçu issue des événements souris, après concordance des repères. Deux mesures hors cadre déclenchent le nettoyage du survol seul ; aucune expiration d’immobilité. Les signaux DOM/Webview historiques restent actifs. En cas de repères non concordants ou d’échec du processus natif, retour aux signaux existants pour éviter les disparitions injustifiées. Aucun enregistrement de coordonnées, aucune transmission réseau. Arrêt du processus lors de fermeture, inactivation ou après fin du survol (2 s de garde pour éviter les redémarrages rapprochés). Le réglage `visualWebBuilderDev.macNativeHoverExit` permet de désactiver la détection (recharger VWB). Non activée sur Windows/Linux ni en environnement VS Code distant.
- Pas de changement volontaire de l’arborescence, du CSS de VWB, des animations du titre ni de l’écriture CSS/PHP.

## Tests et limites

- 12 suites Node.js réussies, dont tests de géométrie native simulée (immobilité, sorties, coordonnées négatives, réinitialisation, entrées invalides). Les 11 suites historiques ont réussi avant le dernier ajustement mineur de robustesse et de journalisation du moniteur ; test géométrique relancé après cet ajustement.
- Chromium : quatre cas HTML/PHP × 720/1350 px réussis, avec Échap sur même/autre cible, continuité de l’animation, immobilité >5 s, message hôte simulant une sortie native, réentrée et vraie sortie d’iframe.
- Compilation et syntaxe du bundle vérifiées. **Le processus AppKit réel, les événements VS Code/Electron, les écrans multiples et les repères Retina/macOS n’ont pas été testés sur Mac.** La correction native est expérimentale ; en particulier, elle ne peut pas confirmer une sortie tant que les repères ne concordent pas. Une validation réelle est indispensable avant de déclarer ce bug résolu.
- 1.1.1 STABLE inchangée. DEV.5 disponible pour retour arrière.
