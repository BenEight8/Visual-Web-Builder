# VWB 1.1.2-dev.28 — champ de recherche et source PHP

Base DEV.27 inchangée.

- Recherche CSS : calcul de la largeur sur la disposition de l’en-tête sans champ optionnel ; champ intégré de 220 à 370 px si la place suffit, sinon transfert du même champ vers la fenêtre de résultats. Hystérésis de 12 px. Le champ ne force plus une nouvelle rangée. Position et hauteur du popup bornées à la fenêtre ; en très faible hauteur, un chevauchement peut être nécessaire pour conserver une zone utilisable.
- Source PHP : en cas d’absence de correspondance dans une route locale valide d’un serveur existant, recherche de secours bornée aux index et au fichier d’entrée de l’aperçu (et leurs inclusions). Exige texte statique identique, ID ou classe statique, au moins deux parents concordants et résultat unique ; conserve la priorité de la route, les racines explicites, les protections de chemins, le refus d’ambiguïté et Shift + clic CSS. Ce mécanisme reste une heuristique de résolution, pas une preuve de provenance du rendu PHP.
- Le ZIP MiniCoin reçu précédemment contient un ancien index.php (h1 Bienvenue), sans les liens hero des captures. Les deux liens ont été reproduits dans une fixture, pas testés sur le nouveau projet ni dans Docker réel. La route visible sur les captures semble correspondre à l’inscription tandis que le rendu est l’accueil ; la cause de ce décalage n’est pas confirmée.

## Vérifications
- 19/19 suites Node.js, y compris les nouveaux tests de secours et de refus de correspondances faibles/ambiguës.
- Chromium : dev28-search-minimum-smoke.py, HTML et PHP, sept largeurs de panneau, champ réellement ouvert, disposition stable, fenêtre dans le viewport, saisie et commandes accessibles. dev20-layout-smoke.py passé dans les deux modes. dev18-php-source-smoke.py passé via HTTP avec API VS Code simulée.
- dev26-ui-smoke.py : HTML passé ; la campagne PHP n’a pas terminé avant la limite de temps. Pas de validation native VS Code macOS/Windows.
- Compilation et syntaxe du bundle/runtime contrôlées.
