# DEV.51 — Dernière tentative ciblée DevTools et mises à jour

## Objectif

Deux points restaient ouverts sur macOS dans le bilan utilisateur DEV.50 :
1. Un rechargement lancé depuis les **DevTools Chromium natifs** peut fermer leur fenêtre ou interrompre l'onglet VWB.
2. La mise à jour de la VSIX interrompt le serveur local VWB et affiche des erreurs réseau dans les DevTools.

## Modifications ciblées

- Ajout de la commande `Visual Web Builder DEV: Recharger uniquement l’aperçu (sans fermer DevTools)` via la palette de VS Code et de `vwbReloadPreview()` depuis la console Chromium lorsque le contexte de la Webview parente ou de l'iframe est sélectionné.
- L'API de rechargement sûr utilise le rechargement seamless déjà validé dans la DEV.50, avec file d'attente lorsqu'une mise à jour de l'iframe est en cours. Elle ne recharge jamais la fenêtre principale VS Code.
- Un registre `session.sseStreams` référence les flux `EventSource` ouverts. Lors de la désactivation, VWB émet `event: vwb-shutdown` puis ferme proprement le flux et la socket, avec une limite de temps de 400 ms pour les connexions bloquées.
- Le script VWB ferme immédiatement son `EventSource` sur `vwb-shutdown` ou `extension-restarting`, **et désactive le minuteur de secours de 7 secondes** qui pouvait réactiver la scrutation réseau après `stream.close()`.
- Après une coupure imprévue de l'Extension Host, deux erreurs SSE consécutives après une connexion réussie arrêtent les tentatives infinies et affichent une consigne de récupération.

## Tests exécutés

1. **Node + VM serveur SSE :** ouverture du flux, émission de `vwb-state`, transmission du nouvel événement `vwb-shutdown`, fermeture des ressources et suppression du registre : PASS.
2. **Node + VM client :** signal `extension-restarting`, puis exécution du minuteur de secours simulé : zéro requête de repli : PASS.
3. **Node + VM client :** événement SSE `vwb-shutdown` et minuterie de secours : flux fermé et zéro reprise réseau : PASS.
4. **Chromium + Playwright :** trois `Cmd+R` rapprochés avec iframe lente simulée → deux swaps successifs ; nouveau raccourci après swap, fallback depuis la Webview parente et champ de saisie prioritaire : PASS.
5. **Chromium + Playwright :** `window.vwbReloadPreview()` depuis le contexte Webview → swap de l'iframe sans recréer le document parent : PASS.
6. **Node + VM extension :** commande `visualWebBuilderDev.reloadPreview` envoie `safePreviewReload` à la Webview active : PASS.
7. **Compilation Node :** 36 fragments assemblés et `node --check` : PASS ; intégrité ZIP et version manifest : PASS.

## Limites honnêtes

- **Non testé directement dans VS Code sur macOS.** Une vraie mise à jour de l'extension ou un rechargement du workbench dans les DevTools natifs n'est pas simulable ici.
- Lorsqu'on recharge **les DevTools de VS Code / le workbench**, Electron peut fermer sa fenêtre de développement. Le rechargement sûr contourne ce chemin, mais **ne modifie pas** cette limitation de VS Code.
- Un arrêt violent du processus ou la fermeture d'une socket sans `deactivate()` peut encore afficher une première erreur réseau native ; VWB limite les tentatives ultérieures sans prétendre contrôler tous les logs de Chromium.
- Les 27 correctifs validés en DEV.50 n'ont pas été modifiés et restent la base de référence ; leur validation macOS n'a pas été répétée dans cette version.

## Étape publique envisagée

Si les deux limites subsistent dans VS Code, ne pas multiplier les contournements expérimentaux. Préparer la 1.1.0 stable avec une documentation des limites, tester l'isolation CSS et faire un audit de publication (nom, manifeste, README, licence, dépendances et VSIX propre).
