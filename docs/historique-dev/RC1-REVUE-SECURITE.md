# VWB 1.1.0 RC.1 — Revue technique de prépublication

**État : candidate d'essai ; publication stable non autorisée par ce rapport.**

## Modifications limitées aux frontières de sécurité

1. `requestToken` (32 octets aléatoires) propre à la session. Le client ajoute `X-VWB-Session` aux appels POST JSON de VWB. Le serveur refuse toute mutation sans capacité valide.
2. Validation du `Host`, de l'`Origin` s'il est fourni, du `Content-Type`, de la méthode et de `Sec-Fetch-Site` pour les POST. Réponse de refus explicite `403`, `405` ou `415`. Pas de CORS permissif ajouté.
3. Les POST sont refusés pour les dossiers non approuvés dans VS Code (`workspace.isTrusted`). L'opération `applyDocumentMutation` vérifie l'appartenance du chemin logique ET du chemin réel (symlinks) au projet.
4. En cas de JSON invalide ou trop volumineux, réponse `400` ou `413` plutôt qu'une page HTML de secours.
5. Recours privilégié à `vscode.env.clipboard.writeText()` limité à une Webview active, identifiant valide, texte de taille contrôlée et autorisation explicite. Deux choix : copier une fois ou autoriser cet aperçu. Lecture du presse-papiers toujours confirmée.
6. CSP de la Webview parente limitée aux iframes `http://127.0.0.1:*` ; nonces cryptographiques ; `localResourceRoots: []`.

## Tests automatisés inclus

- `node tests/security-rc.test.js` : 13 cas HTTP (origine, jeton, Host/DNS rebinding, type JSON, workspace trust, rotation du jeton, etc.).
- `node tests/clipboard-rc.test.js` : 7 cas d'autorisation/refus du presse-papiers.
- `node tests/path-rc.test.js` : 4 cas de chemin de projet, symlink hors projet et confiance du workspace.
- `node tools/build.js` puis `node --check dist/extension.bundle.js`.

Tests effectués en Node avec des composants réels ou isolés de VWB. **Ils ne remplacent pas une exécution complète dans VS Code sur Mac et Windows.**

## Risque résiduel important avant publication publique

Le HTML local inspecté et l'overlay VWB sont exécutés dans le même document HTTP. Une page contenant du JavaScript malveillant, si l'utilisateur approuve ce dossier dans VS Code, peut théoriquement lire la configuration injectée, y compris le jeton, et émettre des requêtes POST comme le client VWB. L'authentification empêche essentiellement les requêtes aveugles et les attaques CSRF ; elle n'offre **pas** une isolation forte des scripts de la page. Pour une future version durcie, déplacer les opérations privilégiées dans une origine/realm contrôlé par l'extension et exiger une validation effective de provenance et de geste utilisateur. Ne pas prétendre que ce point est réglé par Shadow DOM ou par le jeton.

## Régressions possibles à vérifier avant stable

- Sur macOS, la première copie sollicitant le secours VS Code affichera désormais une confirmation ; vérifier que **Copier une fois** et **Autoriser pour cet aperçu** fonctionnent sur input, textarea, contenteditable, et avec Couper. Le copier-coller natif ne doit pas provoquer de confirmation inutile.
- L'édition dans des dossiers non approuvés est désormais refusée explicitement. L'inspection en lecture reste possible.
- Les liens symboliques vers des fichiers en dehors du dossier du projet sont bloqués même s'ils figuraient auparavant dans la feuille de style.
- Les opérations de modifier CSS/HTML, Undo/Redo, Favoris, réglages, DevTools et rechargements doivent passer les sept tests rapides de la DEV.56.

## Points qui restent à décider / à faire

- Sélection de la **licence** par le propriétaire : aucune licence ne peut être choisie arbitrairement en son nom.
- Test d'installation sur un VS Code propre et contrôle du chemin de mise à jour depuis DEV.56.
- Revalidation des sept fonctionnalités essentielles et des confirmations presse-papiers sur macOS et Windows.
- Audit de sécurité plus large (scripts adverses réellement exécutés, plusieurs sessions simultanées, accès au serveur depuis un autre processus) avant une mise en ligne grand public.
- Comportements connus des DevTools natifs macOS / des déconnexions SSE pendant mise à jour : documentés, non promis corrigés.
