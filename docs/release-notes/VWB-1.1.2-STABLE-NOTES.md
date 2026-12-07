# Visual Web Builder 1.1.2 STABLE — livraison publique

**Date :** 4 décembre 2026. **Base :** 1.1.2-dev.51 (PIN fixe).

La 1.1.2 reprend intégralement le moteur de la DEV.51. Le bundle, les styles, les scripts clients et les modules d’édition sont identiques octet pour octet au VSIX DEV.51. Seuls le manifeste de distribution, la version, la description et les documents destinés aux utilisateurs sont actualisés. Le mode Développeur, ses 169 diagnostics, le verrou fixe, le navigateur externe et les easter eggs restent présents. Le PHP reste en bêta. L’ancienne console personnalisée, supprimée précédemment, ne revient pas.

## Installation

`code --install-extension Visual-Web-Builder-1.1.2-STABLE.vsix --force`

Ou via le menu Extensions > Installer à partir d’un VSIX. L’identifiant `local-ben.visual-web-builder-dev` et les espaces de noms existants sont conservés. Le précédent VSIX 1.1.1 n’était pas disponible dans cet environnement ; son identifiant est confirmé par l’historique de livraison, pas par une réinstallation native. Aucun changement de licence : `UNLICENSED` et la protection npm `private: true` sont conservés. Distribution directe par VSIX, aucune publication sur Marketplace effectuée.

## Validation de livraison

- Recompilation du bundle et génération du runtime de test ; vérification syntaxique.
- 20/20 fichiers de tests Node.js réussis, dont protections HTTP, fichiers, navigateur externe, historique et PHP.
- Chromium : badge V1.1.2, laboratoire caché au démarrage (HTML et PHP simulé).
- `dev41-developer-smoke.py` : 168 diagnostics réussis, 0 échec, 1 non applicable sans sélection, dans les deux modes ; activation, catégories, recherche et opacité.
- `dev50-pin-promotion-smoke.py` : PIN fixe, refus, annulation et promotion de pile en HTML et PHP simulé. Le premier essai parallèle a expiré sur une mesure intermédiaire de carte ; relancé isolément, le scénario complet réussit dans les deux modes.
- `dev51-notice-grip-smoke.py` : gestes courts, minuterie, FIFO, poignée intérieure/extérieure, HTML et PHP simulé.
- `dev48-dock-opacity-smoke.py`, `dev49-opacity-reload-smoke.py` : dispositions, largeur, dépôt, opacité et remplacement de document, HTML et PHP simulé.
- `dev35-php-history-smoke.py` : serveur PHP réel, CSS et historique, transport navigateur/VS Code simulé.
- Le paquet installé contient les mêmes 15 entrées que DEV.51. Les sources complètes conservent tous les fichiers précédents, les anciens documents étant également archivés ; tests, exemples et docs ne sont pas dans le VSIX.

Les tests natifs VS Code/macOS/Windows et la migration d’une installation réelle 1.1.1 ne sont pas effectués ici. La version n’est pas certifiée sûre contre des pages hostiles : voir SECURITE-ET-LIMITES.md. Tous les anciens tests ne sont pas relancés. Les sources complètes sont livrées séparément du pack public d’installation pour éviter de distribuer les archives de travail par inadvertance. La DEV.51 originale reste inchangée.
