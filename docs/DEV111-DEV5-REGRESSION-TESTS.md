# VWB V1.1.1-dev.5 — Catégories et console préservée

Base : **1.1.1-dev.4 corrigée** (option de centrage retirée). Aucun changement dans la branche V1.1.0 STABLE.

## Fonctionnalités

1. **Survol des catégories CSS** : tooltip descriptif, affiché après 500 ms, fermé au déplacement hors de l'onglet, au clic, à l'appui long et au scroll. Placement limité au viewport et rendu dans le Shadow DOM isolé.
2. **Clic droit sur une catégorie** : menu local « Déplacer à gauche », « Déplacer à droite », « Placer en première position », « Placer en dernière position », « Rétablir l'ordre d'origine ». Options non disponibles désactivées, support Échap et flèches, persistance dans le même ordre sauvegardé localement et via serveur. Le menu contextuel de la page HTML ne s'ouvre pas par erreur.
3. **Appui long** : dessin horaire conservé, puis curseur `grabbing` dès que le délai de prise est terminé (sans attendre les 7 px de mouvement). Tant que le déplacement actif n'a pas commencé, quitter les limites exactes de la catégorie d'origine annule le geste et le tracé. Une fois le glisser démarré, on peut aller vers d'autres catégories.
4. **Poignée de hauteur** : au seuil de réduction/déploiement, la barre elle-même devient verte et gigote au rythme du tooltip ; plus de contour, plus de halo autour du trait. Le texte du tooltip garde son indice visuel. `prefers-reduced-motion` respecté.
5. **HTML : duplication et suppression sans reload** : après écriture sur disque et réponse du serveur, VWB synchronise l'élément concerné dans le DOM de l'aperçu, réindexe les nœuds sources et met à jour les styles issus du HTML. Le JavaScript déjà exécuté, ses éléments dynamiques et ses styles ajoutés à l'exécution ne sont pas réinitialisés. Les déplacements par geste CSS conservent leur mise à jour sans reload des DEV précédentes. La sélection et l'historique restent gérés par les chemins existants.

## Limites et protections

- Une mutation impliquant du JavaScript réellement généré ou des sous-arbres contenant des `<script>` à réexécuter peut demander un rechargement : ne pas prétendre préserver les listeners/états de composants qui nécessitent une réinitialisation. Le code source est toujours sauvegardé avant synchronisation.
- Pour une duplication d'un nœud source, le clone est extrait du HTML *enregistré* (identifiants recalculés), sans relancer les scripts ; les nouveaux nœuds ne reçoivent donc pas automatiquement les listeners attribués uniquement par un script de démarrage. Relancer manuellement l'aperçu si ce comportement est indispensable.
- `Ctrl/Cmd+R` ou les scripts modifiés enregistrés continuent d'entraîner un rechargement intentionnel.
- Effectuer des essais sur le HTML/JS de projet sauvegardé ; tester sur macOS et Windows VS Code réels avant validation stable.

## Validation

- `node --check dist/extension.bundle.js` : syntaxe valide.
- Les 5 suites `tests/*.test.js` : 7+8+1+4+13 = 33 contrôles réussis.
- Test Chromium headless `python tests/dev5-browser-smoke.py` (avec Playwright et Chromium) : tooltip, menu, persistance des mouvements, appui long/annulation, main fermée, poignée verte sans halo, duplication puis suppression avec script utilisateur exécuté une seule fois, maintien des nœuds/styles JS, aucune erreur JavaScript observée.
- Test d'intégration en cours dans Chromium ; non équivalent à une validation sur des sites JS complexes, ou à un essai dans l'extension VS Code Windows/macOS.
