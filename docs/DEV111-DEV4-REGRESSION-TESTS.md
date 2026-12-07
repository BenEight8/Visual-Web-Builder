# VWB 1.1.1-dev.4 — Régression et vérifications

## Objectif

Base 1.1.1-dev.3. Aucun correctif ne touche à l'archive 1.1.0 STABLE.

### Menu contextuel
- Inspection et navigation : sélection, parent, explorer les enfants, propriétés HTML. Action « Afficher au centre de l’aperçu » retirée du menu à la demande de l’utilisateur.
- Copier : sélecteur / HTML / texte / styles / dimensions, inchangés.
- Modifier l’élément : « Modifier le texte » y apparaît pour les sources HTML éditables seulement, puis dupliquer et supprimer.
- Outils et affichage VWB : DevTools, reload, édition ON/OFF, masquer / afficher.

### Suppression : explication du refus précédent
Le message « un sélecteur positionnel VWB est trop complexe » provenait de la réécriture prudente des `:nth-of-type` créés par les gestes d'édition. Le parseur ne reconnaissait pas les `#id` et `.classes` présents dans des sélecteurs pourtant générés par `uniqueSelector()`. Le nouveau parseur prend en charge la suite de sélecteurs directs **tag, #id, .classe, :nth-of-type** et retrouve l'unique enregistrement HTML source avant d'effectuer une transaction atomique HTML + CSS. Il recale aussi les indices des **ancêtres** qui changent de rang et supprime les règles VWB devenues sans cible.

Sécurité conservée : pas de suppression si source modifiée depuis l'inspection, si sélecteur vraiment ambigu/extérieur au sous-ensemble sûr, si cible HTML dynamique JS, ou si une image body doit garder une position sans instantané fiable. La suppression ne réécrit pas les règles CSS de l'utilisateur non marquées `data-vwb-gesture-rules`.

### Poignée
- Dès pointerdown : `__vwb_grip_pressed`, `dragging` et état de capture `__vwb_menu_grabbing` sur HTML et host Shadow DOM.
- Le seuil de déplacement de 4px continue de différencier clic et drag, mais n'affecte plus l'**apparence** enfoncée.
- Après un mouvement latéral de 165px, la poignée reste bleue et le curseur `grabbing`.
- Lorsque le geste de déploiement / réduction atteint 40px : animation `__vwb_ready_shake` + halo vert sur le trait **et** le tooltip. L'animation porte sur le trait interne, jamais la zone de capture.
- `prefers-reduced-motion: reduce` coupe l'animation.
- Relâchement, annulation ou perte de focus : nettoyage de tous les états visuels et curseur.

## Tests exécutés

- Node.js 22 : `node --test tests/*.test.js` : **5 suites réussies**, 33 vérifications internes (8 régressions dédiées à la suppression, dont classe/id, indices de frères, indices d'ancêtres, ambiguïtés, images sous `body`).
- Chromium headless avec le **runtime client DEV.4 réellement injecté** dans une page de test : poignée `grab` puis `grabbing` au pointerdown, état stable après 165px sur l'axe horizontal, seuil 40px, animation synchronisée tooltip + trait, nettoyage après release. Aucune exception JS de page.
- Menu contextuel inspecté dans Chromium : ordre des quatre catégories, absence de l’action de centrage, autres callbacks préservés.
- `node --check dist/extension.bundle.js` : validé ; archives VSIX et sources vérifiées au packaging (structure, versions et empreintes).

## Points à vérifier dans VS Code Windows / macOS

1. Clic droit sur un paragraphe HTML (`<p>` avec `data-vwb-node`) : « Modifier le texte » est dans « MODIFIER L’ÉLÉMENT » ; aucune action « Afficher au centre de l’aperçu » / « Centrer l’élément » dans le menu.
2. Redimensionner un `h1` d'une `.hero`, puis supprimer le h1 : aucune erreur de sélecteur complexe. Tester Undo/Redo, les éléments voisins et le fichier source.
3. Faire plusieurs h1 dans le même parent, modifier leur taille, supprimer le premier : la règle du deuxième ne doit pas être appliquée au mauvais élément.
4. Faire un léger déplacement latéral de la souris, bouton enfoncé sur la poignée : état bleu + `grabbing` jusqu'au relâchement.
5. Au seuil de relâchement : halo vert et oscillation synchronisée avec le tooltip ; une fois relâché, aucun tremblement ne persiste.
6. Tester mode édition OFF, fenêtres réduites, double-clic, page HTML sous la poignée, DevTools, Zoom/URL, Undo/Redo.

Limite : les essais Chromium ne remplacent pas une validation sur une installation VS Code Windows ou macOS, ni une preuve de suppression de projets utilisateur réels. Faire un commit ou une copie avant les essais de suppression.
