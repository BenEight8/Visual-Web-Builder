# VWB 1.1.4-dev.18 — DM sans aperçu simplifié

Base : DEV.17. Identifiant, fonctions et préférences conservés ; DM V3 expérimental et PHP bêta.

## Modifications
- Sans aperçu associé, le contrôleur reste ouvert mais le moteur VWB n’est plus instancié dans son iframe ; le panneau, les poignées, le bouton flottant et les barres sont absents. Seuls le statut DM V3 et le bouton Fichiers web centré restent visibles. Rattacher, Afficher l’aperçu, chevron et épinglage sont masqués. Le bandeau reste disponible même si la préférence d’épinglage était désactivée, sans modifier cette préférence.
- Au changement de cible, la même Webview réinstancie le moteur original et restaure la disposition enregistrée. Le regroupement des aperçus et les protections du relais restent inchangés.
- Annulation de contextmenu sur le bandeau et les commandes/cartes de Fichiers web, avec data-vscode-context preventDefaultContextMenuItems pour supprimer les entrées natives VS Code. Le champ de recherche reste sélectionnable et éditable, et les menus de l’inspecteur ne sont pas modifiés.

## Validation
- Build 38 fragments et vérification de syntaxe : OK. 30/30 suites Node.js, dont fermeture et réassociation, disposition conservée et regroupement des aperçus.
- Chromium ciblé HTML/PHP : mode sans aperçu sans moteur, bouton centré et toujours visible même avec préférence désépinglée, requête ready unique, demande d’ouverture d’un fichier, fermeture par croix et infobulle, hauteur du panneau stable, SVG animés en mode associé. Test contextmenu HTML/PHP actif et inactif : événements annulés sur le bandeau et les cartes, clic gauche préservé, champ de recherche non bloqué, attributs de contexte vérifiés.
- VS Code natif Windows/macOS non testé : le menu contextuel réellement présenté par Electron et le focus des fenêtres restent à confirmer. DM V2, anti-flash et suites exhaustives Chromium d’édition non relancés. Pas de modification intentionnelle des barres ni des animations de permutation.
