# VWB 1.1.2 — DEV.34

Base : DEV.33 conservée intacte. Correctif ciblé de la poignée latérale.

- La vidéo macOS montre un épaississement bleu au survol/drag et un décalage ponctuel entre le curseur et la poignée. Une ancienne règle CSS `:is(:hover,.dragging,:focus-visible)` plus spécifique que la règle DEV.33 colore la hitbox de 8 px. Le correctif impose le fond transparent dans tous les états, avec marque visible de 3 px et hauteur maximale historique de 26 px.
- Le suivi vertical utilise désormais une translation directe, sans transition redémarrée à chaque événement. La hitbox suit exactement le même transform que la marque. La transition de 160 ms reste pour le retour au centre et le slide horizontal intérieur/extérieur reste inchangé.
- La zone passive de 56 px (24 px de part et d'autre des 8 px de hitbox) ne capture toujours aucun clic. Le redimensionnement et le double-clic sont réservés à l'indicateur. Suppression du second traitement du même déplacement passif.
- Enfant unique et menu contextuel DEV.33 inchangés.

## Validation
- 19/19 suites Node.js, compilation et syntaxe du bundle/runtime.
- Test DEV.33 en HTML/PHP : enfant unique, clic droit et restauration de scroll, proximité, glissement et double-clic.
- Nouveau test DEV.34 en HTML/PHP : fond transparent et largeur visible de 3 px dans les styles calculés au repos/survol/appui/drag, changements rapides de direction sans attente artificielle, placement intérieur à largeur maximale et retour au centre.
- Tests Chromium Linux avec API simulée. La fluidité réelle dans VS Code macOS et Windows n'est pas mesurée ; campagne visuelle exhaustive non relancée.
