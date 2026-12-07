# VWB 1.1.2-dev.25 — retour au placement latéral précédent

Base : DEV.24.

- Restauration exacte du fragment de placement des docks de la DEV.22 ; suppression de la surcharge CSS de poignée latérale introduite en DEV.23.
- En disposition latérale : URL à gauche et Zoom à droite, à 12 px des bords de la fenêtre. La poignée URL retrouve son ancrage droit et le sens correspondant de redimensionnement.
- Les règles de passage au-dessus du panneau, les animations, le chargement vertical et la disposition adaptative de l’en-tête restent en place. Aucun nouveau mode hybride.
- Le tooltip secret de DEV.24 n’est pas modifié.

## Validation
- 17/17 suites Node.js réussies. Compilation et vérification syntaxique du bundle et du runtime généré.
- Chromium : dev20-layout-smoke (HTML/PHP), dev23-responsive-reload-smoke adapté aux ancrages restaurés (HTML/PHP, sept largeurs), dev24-version-story-smoke (HTML/PHP, délais accélérés). Tests de placement, retour animé, redimensionnement manuel et automatique, en-tête, chargement, suivi du tooltip et premières anecdotes.
- VS Code natif macOS/Windows et campagne historique complète non testés.
