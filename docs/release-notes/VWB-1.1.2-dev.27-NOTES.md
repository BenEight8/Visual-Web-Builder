# VWB 1.1.2-dev.27 — correctifs Source PHP et en-tête

Base : DEV.26, conservée intacte.

- Source PHP : résolution bornée de la route dans la racine web et, pour un serveur existant sans racine explicitement configurée, dans les racines `public` locales rattachées à l’aperçu. Correction du cas Apache/Docker où Main DocumentRoot pointe sur www au lieu de www/public. Refus des chemins hors du workspace et des correspondances multiples ; aucun changement du projet PHP ni du raccourci Shift + clic CSS. Une racine explicitement configurée reste prioritaire et exclusive.
- En-tête : mesure des largeurs des commandes et des éléments familiaux, réserve supplémentaire avant retour à la ligne, commandes non compressibles et passage sur plusieurs lignes dans l’état empilé. Image 2 interprétée comme un débordement horizontal / commandes coupées ; la cause exacte sur la Webview native n’a pas été reproduite.

## Vérifications
- 18/18 suites Node.js, y compris le nouveau test racine PHP erronée, inclusions, ambiguïté, configuration explicite, serveur intégré et traversée de chemins.
- Test statique du vrai projet MiniCoin avec racine www simulée : h1 dans www/public/index.php:8, bouton Déconnexion dans www/public/includes/header.php:40, notification p.flash dans www/public/includes/header.php:54. API éditeur simulée ; pas de serveur Docker/MariaDB réel.
- Chromium Linux : dev27-header-smoke.py (sept largeurs, HTML/PHP, limites de tous les boutons), dev26-ui-smoke.py (non-régression HTML/PHP) réussis. Pas de reproduction exacte de la deuxième capture ni de validation VS Code native macOS/Windows. Pas de campagne complète des autres tests visuels.
- Compilation et syntaxe du bundle/runtime contrôlées.
