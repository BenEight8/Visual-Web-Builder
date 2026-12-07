# VWB 1.1.4-dev.12 — Guide de permutation (privée)

Base : DEV.11 ; identifiant technique inchangé.

## Modifications
- La zone de dépôt d’une permutation inclut désormais le rectangle réel de la barre occupée, en plus de la zone d’arrivée prospective. Cela permet notamment de déposer le Zoom sur une URL longue sans viser un centre invisible. L’inset horizontal est limité à 16 px, avec une tolérance verticale de -12/+32 px ; la validation des deux rectangles cibles reste obligatoire.
- Jusqu’à 145 px de la zone valide, une indication « Échanger les barres · Rapprocher » et un guide en tirets animés indiquent le rapprochement. Le contour de validation et le libellé actif n’apparaissent qu’à l’état prêt. Le relâchement utilise le même calcul. Les indications se nettoient en sortant de la zone, au dépôt, à l’annulation ou à la perte de focus.
- Guide SVG local, non interactif, animation directionnelle des tirets de 480 ms, désactivée si l’utilisateur préfère les mouvements réduits. Pas de recouvrement volontaire des barres par le libellé ; dans une fenêtre trop courte, l’indication peut être masquée.
- Solveur adaptatif, préférences de largeur, suivi du curseur, slide de 400 ms et fade des poignées conservés. Aucun changement de fonctionnalité annexe.

## Validation
- Build 38 fragments, syntaxe du bundle et 27/27 tests Node.js réussis.
- Chromium HTML et PHP : 24/24 permutations adaptatives avec fenêtres de 920, 1200 et 1740 px, largeurs préférées de 460 à 1600 px, barres normales et compactes. Indication d’approche, tirets animés, activation sur la barre occupée, nettoyage à la sortie et au dépôt, correspondance des rectangles finaux à moins de 3 px et refus de la géométrie impossible vérifiés.
- Le scénario de suivi du pointeur passe en HTML et PHP (écart maximal échantillonné de 0 px), ainsi que la permutation dans les deux sens, Échap, clavier et conservation des préférences.
- Mode classique HTML : déplacements et permutation réussis, annulation sans fade de dépôt. Premier essai de temporisation du fade en échec lors de l’exécution concurrente, puis relance réussie sans changement du code.
- Les tests Chromium utilisent un environnement simulé ; VS Code natif Windows/macOS, DM V2, les suites exhaustives d’édition, le test anti-flash et la totalité des images intermédiaires n’ont pas été retestés. DM V3 expérimental et PHP bêta.
