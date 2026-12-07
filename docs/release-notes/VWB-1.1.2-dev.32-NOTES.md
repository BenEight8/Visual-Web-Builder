# VWB 1.1.2-dev.32 — défilement temporaire des aperçus

- L’explorateur HTML, le fil d’Ariane et sa liste d’enfants utilisent une sauvegarde commune des positions de défilement avant chaque aperçu : fenêtre (X/Y) et conteneurs ancêtres, y compris les positions à zéro.
- Sortir de la cible, revenir sur le champ de recherche, annuler ou fermer l’explorateur restaure les positions mémorisées. Cliquer sur un élément valide sa position et annule la restauration ; le centrage est effectué sur la cible effectivement sélectionnée. Les options sans rectangle visible peuvent utiliser leur select comme cible de défilement.
- La restauration est immédiate, sans animation supplémentaire ; elle n’intervient pas sur la sélection HTML réelle. Le scroll de la liste reste indépendant. Le déplacement de la loupe DEV.31 est conservé.

## Vérifications
- 19/19 fichiers de tests Node.js réussis ; compilation et syntaxe du bundle/runtime vérifiées.
- Nouveau test Chromium dev32-preview-scroll-smoke.py réussi en HTML et mode PHP simulé : survol, changement de cible, zone imbriquée à scroll initial nul, retour vers le champ, sortie, Échap, clic validant, fil d’Ariane et liste enfants.
- Test DEV.31 réussi en HTML/PHP sur sept largeurs.
- Ancien test DEV.22 : échec à l’assertion de largeur du fil d’Ariane (ligne 28), strictement identique sur la DEV.31 originale ; les assertions de survol précédentes passent en HTML. Pas de modification de mise en page pour le corriger.
- Pas de test dans VS Code natif macOS/Windows ni de campagne visuelle exhaustive. Les tests de navigateur emploient une API VS Code simulée.
