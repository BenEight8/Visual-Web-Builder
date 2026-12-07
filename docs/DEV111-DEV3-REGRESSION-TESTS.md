# VWB 1.1.1-dev.3 — Vérifications et limites

## Points à vérifier à la souris

1. Sélectionner un élément grand (y compris partiellement hors viewport) : les huit points orange sont centrés sur les traits avant, pendant et après le drag, à 100 %, 75 % et 50 % de zoom.
2. Survoler le bord inférieur loin du point médian (exemple : la zone encadrée en rouge) : le point médian inférieur doit s'illuminer et grandir sans clic.
3. Un simple clic immobile sur un bord ou un rond ne doit jamais choisir d'élément HTML dessous. Le drag reste possible et n'altère ni lasso ni Alt+déplacement.
4. Redimensionner la hauteur VWB avec un élément HTML sous la poignée : aucun contour bleu ni fiche noire de survol HTML durant le geste. Le tooltip propre à la poignée reste autorisé.
5. Poignée du panneau : main ouverte `grab` au repos, fermée `grabbing` pendant le geste.
6. Tooltips Zoom à droite et URL à gauche à 320, 690, 1280 px et lors des animations compact/expand : toujours entièrement dans le viewport, sans décalage ni texte coupé.
7. Refaire les tests de DEV.2 sur l'écriture CSS, la console, Undo/Redo et le menu contextuel en espace réduit.

Tests automatisés détaillés et limites de simulation à consigner après exécution.

## Exécution automatisée du 3 novembre 2026

- **Node.js 22** : `node --check dist/extension.bundle.js` et `node --test tests/*.test.js` : 4 suites exécutées, dont 13 contrôles HTTP, 7 du presse-papiers, 4 des chemins et 1 du retour CSS (25 scénarios) : OK.
- **Chromium headless + runtime réel dans un document de laboratoire simulé** : sélection d'un `section.hero` partiellement hors du viewport, 8/8 centres des points alignés sur le centre de la bordure orange, mesurés de 100 % à 50 % de zoom (100, 90, 80, 70, 60, 50 %) : erreur maximale inférieure à 0,1 px.
- Survol d'une portion du bord inférieur à 120 px du rond central : grossissement du rond médian à 1,45× ; fond orange éclairci ; redimensionnement actif au `pointerdown` et coordonnées du rond immobiles : OK.
- Clic immobile sur segment et clic immobile sur rond : sélection HTML conservée ; aucune erreur JavaScript : OK.
- Poignée de hauteur VWB : `grab` avant pression, `grabbing` dès `pointerdown` ; fiche de survol HTML visible avant prise, masquée pendant la manipulation et après relâchement : OK.
- Tooltips Zoom à droite et URL à gauche : à 1280, 690, 520 et 320 px de largeur, toutes les bulles effectivement affichées ont un bord gauche supérieur ou égal à 8 px et un bord droit inférieur ou égal à (largeur de viewport − 8 px) ; aucune erreur JS. Les boutons cachés par le garde responsive ne sont pas considérés affichables.

## Limites

Les tests Chromium sont réalisés sur un document et des stockages simulés, hors installation VS Code. Les effets de l'intégration VS Code sur macOS / Windows, les vrais enregistrements d'un geste et la totalité des cas responsive restent à tester sur les machines cible. Aucun test automatisé ne prétend valider la V1.1.0 stable, qui n'a pas été modifiée.
