# VWB 1.1.4-dev.16 — Cycle de vie du DM V3

Base : DEV.15. Identifiant conservé ; DM V3 expérimental et PHP bêta.

## Modifications
- La fermeture du contrôleur DM continue de rattacher l'aperçu sans le fermer. La fermeture de l'aperçu associé conserve son contrôleur DM dans le même onglet (sans appel de révélation ou de focus). Les autres sessions DM ne sont pas fermées ni activées automatiquement.
- Mode sans aperçu : largeur minimale de 560 px (ou largeur disponible), panneau réduit et inerte, commandes, poignées et barres URL/Zoom masquées. Le bandeau DM affiche « Aucun aperçu associé » ; les commandes Rattacher et Afficher l'aperçu sont désactivées. Fichiers web permet de réutiliser le contrôleur. La disposition précédente n'est pas écrasée par le mode sans aperçu. Les sessions sans cible sont nettoyées à la fermeture du contrôleur ou à la désactivation de l'extension.
- Fichiers web : croix sur chaque aperçu existant, y compris le courant. Elle ferme l'aperçu et non le fichier source ; un fichier de code encore ouvert reste proposé sans aperçu. La croix a son propre clic et une infobulle locale au style VWB (fade up/down 170 ms). La liste reste disponible même avec le seul aperçu courant pour permettre sa fermeture.
- La hauteur maximale du panneau réserve la géométrie du bandeau déployé, même lorsqu'il est replié. Les barres conservent leur adaptation horizontale/verticale au bandeau réellement visible. Ce choix réserve un petit espace vertical en permanence afin d'éviter le saut de hauteur.
- Le guide de permutation de la DEV.15 reste inchangé.

## Validation
- Build 38 fragments et syntaxe du bundle : OK. 29/29 suites Node.js réussies, dont nouveau test cycle de vie, fermeture indépendante, réassociation du même contrôleur, préservation de la disposition, absence de révélation d'un autre DM, nettoyage et rejet d'un identifiant non valide. Le test du menu avec un seul aperçu a été adapté à la nouvelle possibilité de le fermer.
- Chromium ciblé HTML/PHP : état compact 560 px, deux barres cachées, panneau inerte, choix d'un nouveau fichier, croix et fade up/down, clic indépendant et hauteur stable après apparition/disparition du bandeau dans 3 dispositions par mode.
- VS Code natif Windows/macOS non testé : le système de fenêtres et le focus OS sont gérés par VS Code ; fermer explicitement la fenêtre native DM peut fermer son contrôleur. La fermeture d'un onglet aperçu est distincte de la fermeture du contrôleur. Pas de garantie de continuité du focus OS en fermeture native. Les suites exhaustives d'édition, DM V2 et anti-flash n'ont pas été relancées. La conservation du DM sans aperçu concerne DM V3.
