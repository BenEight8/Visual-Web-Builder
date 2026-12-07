# VWB 1.1.4-dev.26 — développement privé

Base : DEV.25.

## Stabilité du panneau
- Suppression du padding vertical superflu de 4 px du fil familial. Hauteur minimale commune de 31 px, espacement vertical de 4 px seulement entre les lignes effectivement nécessaires. Les chemins longs restent adaptatifs.
- Suppression du gap de 4 px du champ de recherche CSS fermé et vide, même lorsqu’il est déplacé dans le popup. La recherche ouverte conserve son comportement.

## Animations du titre
- Capture du caractère original avant création des glyphes temporaires. RGB glitch et ghost-writing n’utilisent plus le texte agrégé de la lettre et de ses décorations.
- Les glyphes Matrix et Binary se succèdent sans superposition temporelle.
- Nettoyage des décorations renforcé lors de l’arrêt du moteur. Les 59 familles existantes sont conservées.

## Validation
- Compilation des 38 fragments et vérification syntaxique : OK.
- Node.js : 33/33.
- Chromium : 24/24 configurations de sélection/désélection (HTML/PHP, classique/DM V3, réduit/déployé, 560/650/1300 px). Géométrie stable à moins de 0,6 px à disposition identique.
- Test du seuil de largeur adaptatif HTML : OK, y compris les 2 px de marge.
- Les 59 animations du titre, la vérification des glyphes RGB, le nettoyage, le calendrier aléatoire et le mode de mouvement réduit passent.
- Le test PHP a été relancé après un délai insuffisant de réception du premier snapshot dans le banc de test.
- Vérification native VS Code, DM V2 et suites exhaustives d’édition non effectuées.
