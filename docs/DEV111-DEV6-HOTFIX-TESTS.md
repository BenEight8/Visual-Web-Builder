# VWB 1.1.1-dev.6 — correctif sans nouvelle version

- `python tests/dev6-hotfix-smoke.py`: pointeur effectif sur la poignée, séquence grab/grabbing, mouvement de 145 x 62 px hors de la poignée, persistance de la position, édition texte toujours active.
- Vérification de la suppression des deux indications HTML devenues superflues, sans supprimer les actions des menus.
- Tooltip Fond: 16 propriétés. Comptage catalogué pour les catégories CSS ; HTML calculé depuis le catalogue, Avancé 4 contrôles, Modifs 1 ; Favoris dynamique.
- Labels HTML Balise/Texte simple et Avancé HTML interne: curseur help et survol bleu.
- `python tests/dev6_chromium_smoke.py`: non-régression pour menu des catégories, menu BODY, tooltip, protection responsive.
- Cinq suites Node.js existantes.
- Vérification manuelle sous VS Code Windows/macOS encore nécessaire.
