# DEV.50 — Command/Ctrl+R répété rapidement

## Cause vérifiée dans DEV.49

- Dans `02-panel-geometry.part.jsfrag`, `backgroundRefreshInProgress` arrêtait les demandes pendant un rechargement.
- Dans `40-panel-lifecycle.part.js`, `pendingFrame` interrompait également tout nouveau reload.
- Les écouteurs rejetaient `event.repeat`; le relais parent visait parfois l’ancienne iframe avec un message asynchrone.

## Correction

- Un rechargement en cours ne peut toujours pas être exécuté en parallèle, mais **un rechargement ultérieur est mémorisé** (coalescence). Le nouvel aperçu est le point de départ du rechargement suivant.
- Le relais clavier de la Webview appelle désormais directement la logique de reload plutôt que de renvoyer les touches dans une iframe déjà détachée.
- Transfert conditionnel de focus vers l’iframe prête avant destruction de l’ancienne.
- Les messages en vol de l’iframe détachée sont acceptés brièvement, et uniquement pour la demande de reload utilisateur.
- Pas d’interception dans les champs `input`, `textarea`, `contenteditable`.

## Résultats Chromium / Playwright (srcdoc, host généré)

1. Trois Cmd+R en 40 ms d’intervalle pendant un reload lent : exactement deux nouvelles iframes successives (un reload en cours et un différé), focus conservé.
2. Nouveau Cmd+R immédiatement après le deuxième swap : troisième reload réussi sans clic.
3. Focus sur la Webview parente : Cmd+R déclenche le reload sans devoir cliquer dans l’iframe.
4. Champ éditable du parent : pas de reload intercepté.
5. Script VWB réel injecté en mode OFF : Cmd+R dans un input ne recharge pas ; Cmd+R sur la page envoie la requête.
6. Aucun JavaScript pageerror dans les scénarios exécutés.

## Limites

- Les tests portent sur des iframes srcdoc avec temps de chargement simulé. La réception exacte des raccourcis par VS Code/macOS et les vrais refresh réseaux restent à vérifier en installation réelle.
- La file est volontairement limitée à **une demande supplémentaire** : ce n’est pas une promesse d’exécuter une nouvelle navigation pour chacun de centaines d’appuis très rapides.
