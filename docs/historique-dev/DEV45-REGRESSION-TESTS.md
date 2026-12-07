# DEV.45 — Tests et limites

1. Appel DevTools testé par simulation de la commande VS Code : une seule exécution de `workbench.action.toggleDevTools` ; vérifier sur un véritable VS Code Mac que la fenêtre s’ouvre. Aucune fermeture automatique ni interception d’un reload du workbench.
2. Géométrie Chromium : comparer un bouton de dock ordinaire et un bouton compact/deplié. Écart vertical de 7 px par rapport à la référence de bouton ; les états utilisent une ancre stable et le tooltip ne saute pas pendant la transition.
3. Capsule de progression : largeur/hauteur égales (88×22 px ; Annuler superposé au spinner uniquement sur hover/focus) durant 35 %, 70 %, 95 % et « Prêt 100 % », libellé abrégé à l’écran, phase complète conservée dans le tooltip.
4. Les scénarios de référence DEV.44 sur docks, iframe et CSS restent à vérifier lors de la validation sur macOS ; tests intégrés au paquet via sources.
