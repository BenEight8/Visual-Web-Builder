# VWB DEV.41 — Isolation CSS Shadow DOM, phase 1

Cette version part de **DEV.40** et garde le correctif presse-papiers macOS confirmé par l’utilisateur.

## Changements
- Hôte `vwb-isolated-root` + ShadowRoot ouvert, contenant la feuille CSS du chrome VWB.
- Les composants UI (panneau, docks, tooltips, popup, boutons flottants, surlignages, lasso, alertes et notifications) sont montés dans le ShadowRoot ; les styles d’inspection de la page restent dans le document.
- Adaptation des recherches DOM internes, des événements retargetés (`composedPath`), des gestes, de la molette, des champs texte et de la restauration après suppression accidentelle.
- Synchronisation des classes document/host pour affichage étroit, gestes Alt et réorganisation des catégories.
- Conservation des correctifs DEV.38–DEV.40 et des animations de zoom.

## Tests automatiques Chromium
- 22 scénarios d’hostile CSS injectés après VWB (button, `html *`, resets, `all:unset`, `!important`, RTL, SVG, pseudo-éléments, couches CSS, styles directs de l’hôte). **Aucune différence** dans les styles calculés et les dimensions suivies de huit composants représentatifs, comparés avant/après chaque injection.
- Chargement et rendu sans erreur JavaScript, changement d’onglet, sélection d’un paragraphe, recherche DOM, tooltips de barre, menu contextuel.
- Molette au-dessus du bandeau VWB : seul le tiroir VWB défile ; la page inspectée ne défile pas.
- Glisser-déposer de catégorie : déplacement confirmé sans erreur JavaScript.
- Redimensionnement de panneau : hauteur modifiée de 599 à 669 px dans le test.
- Dock zoom compact/déployé + survol de zones vides : aucun crash `closest`.
- Restauration de l’hôte après suppression, et macOS simulé dans une iframe : Command+A, Command+V (pont hôte simulé), et Command+A dans la recherche VWB validés.

## Limites de validation
- Tests exécutés en **Chromium headless** avec hôte VS Code et presse-papiers simulés ; aucune installation réelle de DEV.41 dans VS Code macOS n’a été effectuée.
- Shadow DOM constitue une isolation de cascade CSS, **pas une sandbox de sécurité pour JavaScript**. Un script du site peut toujours inspecter un ShadowRoot ouvert.
- Le chrome reste descendant du document `<html>` : `filter`, `transform`, `opacity`, `zoom` sur `<html>`, les fenêtres natives et le top layer peuvent toujours affecter sa géométrie ou ses pixels.
- Le style original reste injecté dans le document pour la sélection, le zoom et les indications de gestes ; il n’est pas intégralement supprimé.
- Les 179 scénarios manuels d’ATLAS LAB ne sont pas tous exécutés par ces tests automatiques.

## Vérification manuelle prioritaire dans VS Code
1. Sur le formulaire de référence, ajouter `button{text-transform:uppercase}` et `*{font:30px serif!important}` : boutons, champs, favoris et tooltips VWB doivent garder leurs dimensions et leurs polices.
2. Inspecter/éditer un `<fieldset>` avec Display `flex` / `grid` et enregistrer la modification.
3. Tester sur le panneau : scroll au trackpad, glisser-déposer des catégories (> 1 s), déplacer et redimensionner le panneau, le réduire et le masquer/afficher.
4. Vérifier le dock zoom (100 % et autres valeurs), l’URL, le clic droit, l’historique, les outils de recherche et les favoris.
5. En mode OFF, tester sur macOS ⌘A, ⌘C, ⌘V, ⌘X dans un input/textarea ; tester aussi recherche CSS et édition de texte VWB.
6. En cas de régression, réinstaller la DEV.40 conservée comme sauvegarde.
