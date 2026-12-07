# VWB 1.1.4-dev.23 — privée

## PHP / Docker
- Régression `php02` : montage `./www:/var/www/html`, racine déclarée `WEB_DOCUMENT_ROOT="/var/www/html/public"` (webdevops/php-apache:8.3-alpine). VWB pouvait remplacer `www/public` par `www`, générant `/public/index.php` au lieu de `/index.php`.
- Priorité aux réglages manuels, puis à la variable WEB_DOCUMENT_ROOT lue dans le conteneur actif (`printenv` ciblé, sans dump des secrets). Normalisation des guillemets, chemin absolu et validation du mapping local, de l'existence du dossier et de l'appartenance du fichier ouvert.
- En l'absence de variable exploitable, interrogation de `apache2ctl`, `apachectl` ou `httpd`. Si la détection échoue, conservation de la racine `public` déjà inférée dans le montage reconnu. Si Apache indique une racine principale valide, elle reste respectée.
- Les VirtualHosts arbitraires sans variable WEB_DOCUMENT_ROOT ne sont pas analysés individuellement : ils peuvent encore nécessiter `phpDocumentRoot` et `phpExistingServerUrl`. Aucun lancement automatique de Docker ni changement des protections PHP.

## Validation
- Compilation des 38 fragments, vérification syntaxique, 33/33 tests Node.js réussis.
- Nouveau test : structure de php02 reproduite, variable avec ou sans guillemets, priorité sur Main DocumentRoot, commandes de secours, échec des sondes, réglage manuel, racines non mappables, montage direct de public. Passerelle HTTP réelle avec Docker CLI et serveur applicatif simulés : `/public/index.php` donne 404, la nouvelle URL `/index.php` donne 200.
- Aucun fichier du projet utilisateur inclus dans le pack. Projet Docker réel et VS Code natif non exécutés ici. Pas de nouvelle validation Chromium, interface inchangée depuis DEV.22. Version publique inchangée.
