# VWB 1.1.1-dev.2 — Vérifications ciblées

## Périmètre

1. Enregistrement d’un déplacement ou redimensionnement dans un bloc CSS `<style>` : synchronisation de la feuille du document actif **sans reload automatique** et sans `console.clear()`. Le serveur renvoie le contenu réel du bloc enregistré, après sauvegarde. Le CSS externe conserve son rafraîchissement atomique.
2. Les 8 points de redimensionnement et les 4 segments de bord gardent leur effet de survol et l'effet actif jusqu’au relâchement ; les points du milieu conservent leur ancrage.
3. Les tooltips Zoom et URL utilisent `width:max-content` plafonné à la largeur disponible, pour éviter leur contraction à une largeur de quelques caractères sur Chromium/Windows en fenêtre étroite.
4. En sécurité responsive, l'option du clic droit `Activer/Désactiver l’édition (espace réduit)` est grisée et inactive, sans modifier la préférence Édition ON/OFF.

## Tests exécutés

- `node --check dist/extension.bundle.js` : OK.
- `node --test tests/*.test.js` : 13 HTTP + 7 presse-papiers + 4 protection chemins + 1 test de retour CSS après sauvegarde : OK.
- Chromium headless, runtime complet VWB : redimensionnement sur canvas, poignée du bord droit active et agrandie après déplacement du pointeur ; aucune erreur JS.
- Chromium headless, runtime complet VWB : déplacement Alt + glisser ; le POST `/__vwb/gesture` est émis, règles CSS intégrées à l'aperçu, **0 clear**, aucun message de reload, aucune erreur JS.
- Chromium headless, runtime complet VWB : les huit poignées accessibles sont agrandies au survol (4 coins + 4 milieux) ; aucune erreur JS. Les poignées physiquement masquées par le panneau VWB restent volontairement non cliquables.
- Chromium headless : infobulle complète « Réduire la barre de zoom » sur une fenêtre de 690 px, largeur mesurée ~148 px sans découpage lettre par lettre ; bulle « Espace insuffisant » lisible sur 320 px.
- Chromium headless : bouton de bascule d'édition grisé et inactif en mode restreint, autres actions de menu conservées.

## Limites de validation

Les tests du serveur de sauvegarde emploient une simulation de l'API VS Code et ceux du navigateur un serveur de requêtes simulé. L'installation et les comportements macOS/Windows réels après reconstruction ne sont pas testés dans ce laboratoire. Tester les sauvegardes HTML et CSS, le presse-papiers et le mode restreint sur les machines cible avant diffusion élargie. Certains éléments déjà dotés d'un style inline plus prioritaire peuvent toujours demander un ajustement CSS propre à la page inspectée ; la DEV.2 ne change pas les règles de cascade du site.
