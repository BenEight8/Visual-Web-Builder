# VWB 1.1.4-dev.22 — privée

## Explorateur HTML
- Édition OFF : survol temporaire avec centrage provisoire conservé, aucun clic sur un résultat ne sélectionne, ne ferme la liste ou ne valide le défilement. Entrée ne valide pas non plus ; les flèches restent utilisables pour la navigation clavier et son aperçu temporaire.
- Recherche, développement/réduction des branches et Échap conservés. Édition ON : sélection normale.
- DM V3 : contrôle supplémentaire du relais et du moteur d’aperçu contre les actions de sélection en mode OFF.
- PHP/Docker : aucun changement de routage ; le 404 rapporté peut provenir d’un décalage entre le montage Docker et DocumentRoot. À confirmer avec la configuration du projet.

## Validation
- Compilation (38 fragments), syntaxe Node, 32/32 tests Node réussis, contrôle de sélection OFF ajouté au test du relais.
- Chromium : 4 cas réussis (HTML/PHP × classique/DM V3 avec relais simulé) : survol, clic/Entrée sans validation, disparition au départ, retour à ON. Test de branches en classique ; commande tardive ignorée en DM.
- Tests natifs VS Code, Docker du projet utilisateur, DM V2 et suites exhaustives d’édition non relancés. Version publique inchangée.
