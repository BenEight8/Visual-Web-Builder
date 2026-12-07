# DEV.47 — Tests exécutés

- Chromium headless (document injecté et stockage simulé) : initialisation Shadow DOM + Zoom/URL **ON** et **OFF** sans pageerror.
- Dans les deux modes, le clic « Recharger » émet une demande `seamless-reload` ; ce n’est donc plus une navigation brutale en Édition ON.
- Hôte isolé avec iframe `srcdoc` : 12 événements `preview-reloading` rapprochés provoquent 12 `console.clear()`.
- 8 signaux `ready` après chargement + un événement `load` d’iframe n’envoient aucun `console.clear()` supplémentaire.
- Option `clearDevToolsConsoleOnReload=false` : zéro effacement supplémentaire.
- Bundle JS et code client généré validés par `node --check`.

Limites : les navigations HTTP locales, `file://` et `data:` sont bloquées dans cet environnement Chromium. Le remplacement réel de deux iframes sous VS Code macOS et la capture frame-par-frame des docks n’ont pas été validés ; seul le routage, les gardes et les géométries au bootstrap sont testés ici.
