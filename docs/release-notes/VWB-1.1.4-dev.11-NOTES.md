# VWB 1.1.4-dev.11 — Permutation adaptative (privée)

Base : DEV.10 ; identifiant technique inchangé.

## Modifications
- Le libellé et le contour de permutation ne s’affichent qu’une fois le dépôt valide. La zone de permutation se concentre sur le point d’arrivée de la poignée de la barre déplacée ; sa tolérance tient compte de la largeur réelle de la barre occupante et des deux rectangles cibles. En quittant la zone, le libellé disparaît immédiatement. Le relâchement est validé par le même calcul ; Échap conserve les positions initiales.
- Un solveur commun calcule les deux futurs emplacements et la disposition effective : largeur URL préférée, Zoom normal/compact, marges, taille de la fenêtre, bandeau DM et disponibilité des rangées. L’espace inutilisé par Zoom peut profiter à l’URL. Les permutations qui ne rentrent pas dans la fenêtre ou qui chevauchent la zone DM sont refusées. Les préférences enregistrées ne sont pas écrasées.
- Le slide de 400 ms de la DEV.10 est conservé, avec interpolation des rectangles réellement mesurés après permutation. Le suivi de la poignée et le fade de dépôt restent inchangés.

## Validation
- Build 38 fragments, vérification syntaxique et 27/27 tests Node.js réussis.
- Chromium DM V3 HTML et PHP : scénario DEV.10 de glissement, permutation, annulation et clavier réussi ; 0 px d’erreur de suivi de la poignée aux points échantillonnés. Mode classique HTML : déplacements et permutation réussis.
- Nouveau test `tests/dm114-dock-swap-ready-smoke.py` : 24 permutations réelles (12 HTML, 12 PHP) avec fenêtres de 920, 1200 et 1740 px, URL préférée de 460 à 1600 px, barres normales et compactes. Indication absente avant et après la zone valide, présente au dépôt valide, rectangles cibles conformes aux rectangles finaux à moins de 3 px, préférences intactes et rejet d’une géométrie impossible simulée.
- `tests/dm114-header-smoke.py` : 60 configurations géométriques stabilisées et bandeau automatique/DMMP testés en HTML et PHP.
- Les tests ne couvrent pas chaque frame de la permutation ni toutes les dimensions possibles, notamment les fenêtres très courtes. Le slide peut encore croiser du contenu transitoirement. VS Code natif Windows/macOS, DM V2, les suites exhaustives d’édition et le test anti-flash n’ont pas été retestés. DM V3 expérimental et PHP bêta.
