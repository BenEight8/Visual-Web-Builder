# VWB 1.1.4-dev.7 — Finitions du bandeau DM (privée)

Base : 1.1.4-dev.6 ; identifiant technique inchangé.

## Modifications
- Punaise sous le bandeau, invisible au repos, apparition au survol du bandeau ou au focus clavier ; fondu 150 ms et déplacement de 3 px. Elle ne capte pas les clics quand elle est masquée.
- Mode automatique : déclencheur compact DM V3, sans ancienne zone de proximité élargie. Pas d'ouverture au passage avec un bouton de souris enfoncé. Le bandeau apparaît et disparaît par slide vertical de 14 px (220 ms) avec fondu. Fermeture après 170 ms hors du bandeau ; maintien pendant l'utilisation de Fichiers web et le focus clavier. Le bouton d'épinglage reste utilisable au clavier.
- Ouverture : réservation de la géométrie finale avant l'affichage ; attente de 300 ms si une barre ou le panneau occupe encore l'espace demandé. Fermeture : libération de l'espace après le slide. La barre URL en position haute reprend la transition de largeur du double-clic (280 ms, cubic-bezier(.22,.8,.25,1)), dans les deux sens. La largeur préférée reste mémorisée. Les déplacements manuels conservent leurs règles sans inertie.
- Le mode classique et les fonctionnalités d'édition ne sont pas modifiés volontairement. Préférence d'activation du bandeau conservée dans l'état Webview lorsqu'il est disponible. Respect de prefers-reduced-motion.

## Validation
- Build 38 fragments, syntaxe JavaScript vérifiée ; 27/27 tests Node.js réussis.
- Chromium avec relais simulé : nouveau test ciblé HTML/PHP (punaise invisible/visible et fondu intermédiaire, déclencheur étroit, passage avec bouton enfoncé, slide de fermeture, largeur intermédiaire, courbe de transition, maintien pendant Fichiers web).
- 30 configurations géométriques en HTML et 30 en PHP, sans chevauchement après stabilisation ; glissement réel de la poignée URL et masquage automatique testés.
- DMMP : tests 20 fichiers, recherche, filtres, scroll, cascade, mise à jour et clic validés en HTML/PHP.
- Limites : pas de validation exhaustive image par image pendant les transitions, ni dans VS Code natif Windows/macOS. Les suites longues d'édition CSS, DM V2 et anti-flash au rechargement n'ont pas été relancées. Les correctifs correspondants de la DEV.6 sont conservés. Le délai de 300 ms peut être perceptible en présence d'un obstacle ; vérifier le ressenti en conditions réelles. DM V3 expérimental et PHP bêta.
