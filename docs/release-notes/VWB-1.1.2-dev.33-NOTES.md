# VWB 1.1.2 — DEV.33

Base : DEV.32, conservée intacte.

- Fil d’Ariane : un enfant direct unique apparaît après la cible actuelle, en bouton distinct à contour discret pointillé. Le survol reste temporaire, le clic sélectionne. Deux enfants ou plus : liste existante. Aucun enfant : aucun bouton supplémentaire. Le menu contextuel propose aussi la sélection directe de l’enfant unique.
- Clic droit familial : la restauration du scroll ne ferme plus immédiatement le menu. Le scroll prévisualisé est conservé pendant l’ouverture du menu ; sa fermeture sans sélection restaure les positions sauvegardées. Fermeture par clic extérieur, Échap ou molette hors du menu. Les autres mécanismes de restauration DEV.32 sont conservés.
- Poignée : observation passive du pointeur à 24 px de chaque côté de la bande de 8 px (56 px au total). Seul l’indicateur de 26 px maximum de hauteur et sa hitbox de 8 px sont interactifs, et la marque visible reste de 3 px. Suivi 24 ms et retour au centre 160 ms conservés ; capture du pointeur sur l’indicateur pendant le drag, double-clic de réinitialisation maintenu. La proximité ne capture pas les clics.

## Tests
- 19 suites Node.js, compilation et vérification syntaxique du bundle et du runtime.
- Test ciblé DEV.33 avec véritables événements souris dans Chromium : enfant unique, clic droit, maintien et restauration du scroll, suivi anticipatif, absence de redimensionnement dans la zone passive, drag de la poignée, double-clic et retour au centre.
- Régression DEV.32 : scroll document/conteneurs imbriqués, aperçu temporaire, sélection et Échap.
- Tests Chromium HTML/PHP (API VS Code simulée). Pas de validation dans VS Code natif macOS/Windows ni de campagne visuelle exhaustive.
