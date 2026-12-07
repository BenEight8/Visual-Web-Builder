# VWB 1.1.2-dev.37 — stabilisation de l’en-tête Source

- Base DEV.36. La mention `style.css:227` (ou tout fichier/ligne de dernière modification locale) n’occupe plus de place dans le bandeau HTML/PHP. Elle est reportée dans le tooltip de Source, sans modifier la recherche de source ni Shift + clic.
- Le texte interne reste disponible pour la catégorie Avancé. Le réglage `showSourceBadge` contrôle l’affichage de la mention dans le tooltip. Les indications de navigation externe ne sont pas modifiées.
- Le calcul de largeur et l’observateur de mutations du bandeau ne tiennent plus compte de cette mention en HTML/PHP.

## Vérification
- Nouveau test `dev37-source-layout-smoke.py` : échec sur DEV.36 (rétrécissement du fil d’Ariane dès la première annulation), réussite sur DEV.37 en HTML et PHP simulé, 4 largeurs (624, 900, 1350, 1720 px), annulation/rétablissement et texte de source de longueurs différentes, stabilité géométrique et du scroll, tooltip préservé.
- 19/19 fichiers de tests Node.js réussis.
- `dev35-php-history-smoke.py` : vrai proxy PHP, transport CSS et API VS Code simulés, trois cycles undo/redo et protections de déplacement réussis.
- `dev32-preview-scroll-smoke.py` : restauration du scroll de page et des conteneurs en HTML/PHP simulés réussie.
- Compilation et syntaxe du bundle/runtime vérifiées. Pas de validation VS Code native macOS/Windows. La cause exacte des sauts observés dans la vidéo n’est pas encore confirmée ; ce correctif élimine une variation de géométrie reproduite.
