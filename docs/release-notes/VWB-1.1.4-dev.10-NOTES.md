# VWB 1.1.4-dev.10 — Permutation animée des barres (privée)

Base : DEV.9 ; identifiant technique inchangé.

## Modifications
- La cible d’échange conserve sa zone de dépôt, mais n’affiche plus de texte ni de cadre lumineux derrière la barre. La barre occupante reçoit un léger contour bleu lorsque la permutation est proposée. Le libellé autonome « ⇄ Échanger les barres » s'affiche au-dessous des barres et de la poignée, dans la couche supérieure, uniquement lorsque la cible de permutation est approchée.
- Aucun cadre de focus pendant la manipulation souris. Le focus temporaire nécessaire à Échap est conservé ; le focus clavier reste visible en bleu.
- Permutation : animation des deux rectangles physiques sur 400 ms, avec interpolation de leur largeur et de leur position. La barre automatiquement déplacée emprunte une trajectoire légèrement plus basse, sans fade de l'ensemble de la barre ni téléportation. Les préférences de largeur ne sont pas modifiées. Les poignées gardent leur fade de dépôt. Respect de prefers-reduced-motion, nettoyage des styles temporaires à la fin ou au redimensionnement de la fenêtre.
- Les emplacements libres, le bouton double chevron et le bandeau DM restent inchangés.

## Validation
- Build 38 fragments, syntaxe JavaScript vérifiée et 27/27 tests Node.js réussis.
- Chromium DM V3 HTML et PHP : test de glissement réel dans les deux sens, annulation avec Échap, interdiction du coin occupé depuis la position normale, préférences intactes et clavier ; erreur de suivi maximale mesurée 0 px CSS sur les positions échantillonnées. Nouveau contrôle : pas de contour de focus souris, libellé visible sans intersection avec les barres et la poignée aux points testés, positions intermédiaires horizontales et verticales et absence de fade de la barre déplacée automatiquement.
- Chromium mode classique HTML : déplacements vers les coins et position normale, permutation, fade des poignées et annulation validés.
- Les tests ciblés n'équivalent pas à une validation de chaque frame à toutes les tailles de fenêtre. La trajectoire transitoire peut croiser du contenu si l'espace est très restreint. Pas de validation VS Code native Windows/macOS, ni de retest DM V2, des suites exhaustives d'édition ou du correctif anti-flash. DM V3 expérimental et PHP bêta.
