# VWB 1.1.2 — DEV.40 · Developer Mode

## Activation secrète
- Cliquer dans l’ordre sur Visual, Web, Builder, puis maintenir le clic gauche sur le titre 1,5 s. Délai maximal entre les clics : 8 s. Un maintien interrompu ou un geste annulé ne change pas le mode. Le logo et les lettres rougissent progressivement de gauche à droite ; confirmation visuelle (tremblement et halo ~600 ms) puis apparition de Développeur en fondu (~220 ms).
- Le titre reste rouge ; animations aléatoires et arc-en-ciel suspendus. Un nouveau maintien de 1,5 s vide le rouge en sens inverse, désactive le mode et fait disparaître l’onglet. L’état est mémorisé dans la session de l’aperçu, pas globalement entre tous les projets. L’onglet est exclu de l’ordre personnalisable et du menu de réorganisation ; il est toujours le dernier. Il n’est pas indexé par la recherche CSS. Ce mécanisme est un easter egg, pas une frontière de sécurité.

## Laboratoire
- 34 diagnostics synchrones en lecture seule : interface, géométrie, barres, recherche, DOM, CSS, historique, notifications, infobulles, moteur. Résultats OK / échec / non applicable. Un test de présence ou de cohérence ne constitue pas un test complet de la fonctionnalité correspondante.
- Exercices déclenchés manuellement : véritables explorateurs CSS et HTML, opacité, barres, zoom, réduction du panneau, rechargement, notifications individuelles ou en pile, doublons, agrandissement, fermeture, infobulles, organisation des catégories, console. Échantillon isolé pour le slider, le focus, le sélecteur intelligent et l’animation. Les réglages visuels manuels peuvent être mémorisés comme d’habitude ; les notifications de test utilisent la file réelle.
- Checklist de tests manuels et projet de démonstration `examples/dev-lab` (HTML, PHP, CSS, formulaires, sessions/CSRF, dialogues JS, DOM dynamique, règles CSS partagées/uniques, scroll imbriqué, etc.). Utiliser une copie jetable pour tester les écritures, l’historique et la suppression. Aucun test automatique d’écriture ni action réseau de diagnostic.

## Vérifications
- 19/19 tests Node.js réussis sur le code final ; compilation et vérification syntaxique du bundle et du runtime réussies.
- Nouveau smoke test Chromium HTML et mode PHP simulé réussi : mauvais ordre refusé, maintien interrompu, progression rouge, activation, 33 diagnostics OK et 1 non applicable sans sélection, onglet fixe après réorganisation d’une autre catégorie et tentative de glissement, clic droit, recherche CSS, opacité, pile de notifications, désactivation et retour au mode normal.
- Syntaxe PHP du projet de démonstration validée. Les tests ne couvrent pas exhaustivement tous les gestes et toutes les fonctionnalités. Validation native VS Code macOS et Windows nécessaire ; le projet PHP complet et les écritures de fichiers n’ont pas été retestés dans cette passe.
