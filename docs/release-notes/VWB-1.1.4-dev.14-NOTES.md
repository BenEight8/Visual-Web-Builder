# VWB 1.1.4-dev.14 — Détection par les barres et guide courbe

Base : 1.1.4-dev.13, même identifiant d’extension. DM V3 expérimental ; PHP bêta.

- Détection commune pour les emplacements libres et occupés à partir du rectangle réel de la barre déplacée. La souris sert uniquement à déplacer la barre, plus à déterminer la proximité.
- Tolérance de dépôt identique : 35 px horizontalement et 48 px verticalement entre les bords, avec une zone d’approche de 300 px au-delà de cette tolérance. Une petite progression dans la direction de la cible (jusqu’à 24 px) évite les échanges accidentels au départ. En cas de cibles concurrentes, l’alignement des centres et la proximité départagent les emplacements.
- Courbe de Bézier cubique en pointillés animés, début et fin centrés horizontalement sur les deux barres réelles. Courbe extérieure lorsque les barres sont côte à côte ; animation directionnelle existante conservée.
- Tooltip au-dessus de la barre déplacée, près de la cible si l’espace le permet, sinon sur le côté ou en dessous. Les dimensions finales sont toujours validées avant l’échange ; slide de 400 ms et préférences conservés.
- Validation au relâchement sur la même géométrie que le feedback visuel. Le code est partagé entre mode classique et DM V3.

## Validation
- Build 38 fragments et vérification syntaxique ; 28/28 tests Node.js (dont un test de géométrie : 25 paires de largeurs et 4 tracés cubiques).
- Chromium : 24/24 permutations adaptatives HTML/PHP (fenêtres 920–1740 px, tailles normales/compactes, largeur URL préférée jusqu’à 1600 px). Ancrages centraux, tracé cubique, approche à distance, tooltip, positions finales et géométrie impossible vérifiés.
- Test classique Chromium HTML : déplacements, échange et annulation réussis.
- Tests Chromium DM sur déplacement et échange réels : voir résultats ci-dessous.
- Pas de validation exhaustive de l’édition, du DM V2 ou de l’anti-flash. VS Code natif Windows/macOS non testé.

- Relance finale du test de déplacement DM HTML/PHP : réussie, décalage maximal poignée/curseur de 0 px aux points échantillonnés.
