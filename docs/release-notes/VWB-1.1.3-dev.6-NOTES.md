# VWB 1.1.3-dev.6 — DM V2 : hover, visibilité et transitions

Base : DEV.5 privée, identifiant `local-ben.visual-web-builder-dev` conservé.

## Correctifs
- Infobulles d’action, de catégorie, de champ CSS/HTML, de famille, du bouton flottant et de retour des docks : le moteur original transmet l’identifiant du contrôle d’ancrage, la fenêtre DM calcule sa position réelle et la contraint à son viewport. Les délais et contenus originaux sont conservés. Les événements de survol sont rebasés sur le contrôle source ; l’identité de survol distante est utilisée pour les contrôles d’environnement, de version, d’opacité et de famille. Le survol passif d’un DM visible mais inactif est accepté ; les actions d’édition restent soumises à l’activation.
- Le bouton flottant VWB est contraint à la zone visible de la fenêtre DM. Un bouton « Afficher VWB » apparaît également dans l’en-tête du DM quand l’interface est masquée.
- La réduction, le déploiement et le retour élastique sont animés dans la fenêtre DM, avec le même timing général de 320 ms et les mêmes courbes que le mode classique. Les barres suivent la géométrie animée. Le moteur source valide immédiatement l’état final et les instantanés intermédiaires ne remplacent pas le rendu local durant la transition. Les gestes de hauteur transmettent explicitement leur état armé.
- « Afficher l’aperçu dans VS Code » révèle l’onglet d’aperçu associé à cette session par `WebviewPanel.reveal(undefined,false)`, sans fermer le DM. L’en-tête peut revenir à la ligne et la zone réservée s’adapte à sa hauteur.
- Pas de changement volontaire du comportement du mode classique, ni de suppression d’animation ou de fonctionnalité.

## Limites
Le banc de test Chromium simule VS Code et son relais : il ne mesure ni les FPS ni la consommation CPU réelle des fenêtres Electron natives. Les transitions locales reproduisent les durées et courbes originales mais leur parité visuelle exhaustive, les autres popups et le focus multi-fenêtres restent à vérifier. Version privée expérimentale.

## Installation
Windows : `code --install-extension "$env:USERPROFILE\Downloads\Visual-Web-Builder-1.1.3-dev.6.vsix" --force`

macOS : `code --install-extension "$HOME/Downloads/Visual-Web-Builder-1.1.3-dev.6.vsix" --force`

Fermer les aperçus et recharger VS Code. Réinstaller DEV.5 avec `--force` en cas de régression.
