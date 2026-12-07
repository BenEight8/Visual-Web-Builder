# DEV.49 — Focus et raccourci Cmd/Ctrl+R

## Symptôme

Le premier Cmd+R reload l'aperçu, mais les suivants ne fonctionnent pas sans recliquer. Le gestionnaire de raccourci était placé uniquement dans la page enfant. Après son remplacement, l'ancienne iframe disparaissait avec son focus ; le document parent ne réacheminait pas le raccourci.

## Correctif

- `02-panel-geometry.part.jsfrag` : signale si le document aperçu possédait le focus avant le rechargement. Fournit un point d'entrée `keyboard-reload` venant de la Webview parente.
- `40-panel-lifecycle.part.js` : enregistre la demande de retour de focus, vérifie que l'utilisateur est resté dans la Webview puis focalise la nouvelle iframe après le swap ; routage de secours des raccourcis Cmd/Ctrl+R depuis le document parent quand l'iframe a perdu le focus. Ne détourne pas les champs ni les dialogues.

## Tests Chromium headless (`/usr/bin/chromium` + Playwright)

1. Webview réelle générée par le code hôte, document enfant simulé dans une iframe : **3 Cmd+R successifs** -> 3 nouveaux iframes et focus conservé ; zéro exception JavaScript.
2. Focus forcé sur le document parent puis Cmd+R : relais actif et focus de la nouvelle iframe restauré.
3. Champ texte sur le parent avec Cmd+R : aucun nouveau reload, focus du champ préservé.
4. Reload démarré alors qu'un champ du parent possède le focus : champ encore focalisé après remplacement.
5. Script client VWB complet : dans un `input` en Édition OFF, Cmd+R ne lance aucun reload ; dans l'aperçu hors champ, la requête de reload inclut `restoreKeyboardFocus:true` ; zéro erreur JavaScript.
6. Compilation du bundle via 36 fragments et vérification syntaxique Node, puis vérification des archives VSIX/ZIP.

## Limites

Les tests utilisent `srcdoc` et une Webview simulée car les navigations réseau locales sont bloquées dans l'environnement de test. La priorité réelle des raccourcis VS Code et des DevTools Chromium natifs, ainsi que les mises à jour VSIX sur macOS, nécessitent une validation dans l'installation de l'utilisateur. Aucune fonctionnalité d'édition CSS/HTML n'a été changée.
