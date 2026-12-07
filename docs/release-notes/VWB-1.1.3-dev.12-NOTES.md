# VWB 1.1.3-dev.12 — Poignées des barres URL et Zoom

Base : DEV.11. Correctif ciblé du moteur d'interface commun (classique / DM V3).

- La poignée reste visible pendant tout le déplacement, même sur une cible de placement valide.
- Au relâchement dans un nouvel emplacement valide uniquement : fondu de 150 ms ; l'ancien côté reste en place pendant 180 ms, puis l'inversion s'effectue lorsque la poignée est transparente. Le verrouillage visuel expire après 320 ms, comme en DEV.11.
- Sortie du hover sans glissement : fondu de 150 ms et déplacement interne de 3 px vers le bas. La zone interactive conserve sa position, le dessin est découpé aux limites de cette zone : plus de translation de la poignée entière à travers la barre. Entrée du hover : transition inverse courte.
- Annulation et retour au même emplacement : pas de fade de dépôt. Les préférences, la détection des cibles et l'exclusion mutuelle des coins ne sont pas modifiées.
- Les autres fonctionnalités et le protocole DM restent inchangés. Le DM V2 de secours n'a pas été retesté.
- Les mesures dans VS Code/Electron natif Windows et macOS restent à faire ; les tests navigateur utilisent Chromium headless et un relais simulé pour le DM.

## Validation

- 25/25 suites Node.js, compilation et syntaxe du bundle : OK.
- Chromium classique HTML : huit déplacements, absence de translation de la zone de poignée au mouseleave, annulation par Échap : OK.
- Chromium DM V3 HTML et PHP (tests ciblés --docks-only) : huit déplacements par mode, poignée visible jusqu’au relâchement, fondu de dépôt, fondu au mouseleave, exclusion mutuelle : OK.
- Les premiers tests complets DM V3 passent le zoom, les poignées du panneau, la recherche HTML et l’écriture CSS, puis s’arrêtent sur une assertion de mouseleave avec focus clavier actif. Le test ciblé corrigé distingue ce cas ; les suites complètes n’ont pas été relancées après cette correction du test.
