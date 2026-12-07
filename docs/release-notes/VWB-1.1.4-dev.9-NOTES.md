# VWB 1.1.4-dev.9 — Glissement et permutation des barres (privée)

Base : DEV.8 ; identifiant technique inchangé.

## Modifications
- Glissement : ancrage physique gauche/haut temporaire, conservation du point de saisie de la poignée, recalage après variation de largeur ou de géométrie. Le placement mémorisé ne change qu'au dépôt validé. La capture du pointeur est conservée pendant le geste.
- Lorsque les deux barres sont déjà en haut, la cible occupée devient une cible d'échange identifiable. Déposer l'une dans le coin de l'autre permute les deux positions ; si une barre est encore en position normale, les coins occupés restent interdits. Annulation avec Échap, conservation des préférences de largeur haute et normale et prise en compte du budget du bandeau DM.
- Animation de placement de 280 ms et fade de la barre déplacée automatiquement, avec changement de côté quand elle est transparente ; fade des poignées au dépôt, support des mouvements réduits. Focus temporaire pour garantir Échap, libéré après le geste souris.
- Le bouton double chevron et le bandeau DM restent inchangés.

## Validation
- Build 38 fragments, vérification de syntaxe et 27/27 tests Node.js réussis sur le code final.
- Chromium DM V3 : scénario HTML et PHP réussi avant le dernier ajustement de libération du focus ; 16 positions de souris par geste, erreur mesurée 0 px à l'échelle CSS, permutation dans les deux sens, annulation et conservation des préférences. Mode classique HTML : scénario de déplacement et annulation réussi après cet ajustement.
- Les relances complètes finales en parallèle ont dépassé le délai ; elles ne sont pas déclarées réussies. Pas de validation VS Code native, de garantie d'absence de chevauchement sur chaque frame d'animation, ni de retest DM V2 ou des suites exhaustives d'édition. Le DM V3 reste expérimental et PHP bêta.
