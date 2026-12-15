# Visual Web Builder — 1.1.6 PUBLIC

Inspecteur et éditeur visuel HTML/CSS pour Visual Studio Code. Inspectez votre projet dans l’éditeur, ajustez son apparence et retrouvez le code source correspondant. Cette version stable est issue de la 1.1.6-dev.13, publiée à la demande du mainteneur (voir les limites dans le changelog), avec DM V3 expérimental et DM V2 de secours. Le PHP reste en bêta.

## Installation

- VS Code 1.95 ou supérieur ; installation locale depuis **Extensions → … → Installer à partir d’un VSIX**.
- Ou `code --install-extension visual-web-builder-1.1.6.vsix --force`.
- L’identifiant technique `local-ben.visual-web-builder-dev` est conservé pour la compatibilité des commandes, réglages et installations précédentes. La version `1.1.6` remplace la version installée. Depuis la 1.1.5 PUBLIC ou la 1.1.6 DEV, ouvrez Update Center et choisissez Public si nécessaire, puis téléchargez, installez et rechargez VS Code. Pour une ancienne version dépourvue d’Update Center compatible, installez le VSIX manuellement. Aucun retour vers une version antérieure n’est proposé par Update Center.
- Ouvrez uniquement un espace de travail de confiance, puis un fichier HTML ou PHP. Lancez **Visual Web Builder : Ouvrir l’aperçu dans VS Code** (Ctrl/Cmd + Alt + B).

## Detached Mode V3 (expérimental)

1. Ouvrir un aperçu local HTML/PHP dans VWB, dans un espace de travail de confiance.
2. Lancer **Visual Web Builder: Détacher le panneau (DM V3 expérimental)** dans la palette de commandes. Le bouton « Détacher VWB de [nom de la page] » (flèche sortante), entre Source et Édition, ouvre directement le DM V3 sans confirmation.
3. Le panneau s'ouvre dans un groupe voisin. Clic droit sur son onglet → **Move into New Window**, puis déplacer la fenêtre sur le second écran. VS Code gère les fenêtres.
4. Le moteur d'interface original est exécuté localement dans le DM ; l'aperçu reste responsable du DOM et des modifications du site. La recherche HTML, le fil d'Ariane et le zoom sont reliés au DOM distant.
5. **Afficher l’aperçu dans VS Code** retrouve l'onglet associé ; **Rattacher**, le bouton « Rattacher VWB à [nom de la page] » (flèche entrante) dans le menu ou fermer le DM restaure le panneau intégré. Le DM V2 de secours reste disponible dans la palette.

6. Fermer l’aperçu conserve le contrôleur DM dans le même onglet, en attente (sans moteur d’interface, sans panneau ni barres URL/Zoom, seul Fichiers web reste accessible dans le bandeau). **Fichiers web** permet de le réassocier à un autre aperçu. Fermer le contrôleur DM rattache uniquement son aperçu, s’il existe. La croix dans Fichiers web ferme l’aperçu, pas le fichier source. Les autres DM ne sont pas activés automatiquement. La fermeture de la fenêtre native elle-même reste gérée par VS Code.

Les nouveaux aperçus privilégient un groupe VS Code contenant déjà des aperçus VWB, en évitant les groupes DM. Le groupe existant le plus fourni est choisi ; les onglets déjà ouverts ne sont pas déplacés automatiquement. Si aucun aperçu n’existe, le réglage de placement initial reste applicable. Depuis un DM sans cible, un groupe non-DM existant est préféré à un nouveau split. Les trois commandes du bandeau ont des icônes SVG animées au survol et au focus clavier. Le bandeau sans aperçu reste visible sans modifier la préférence d’épinglage. Le menu contextuel natif est bloqué dans le bandeau et les commandes Fichiers web, sauf dans le champ de recherche.

Le DM V3 est expérimental : la catégorie HTML est désormais raccordée pour les éléments statiques à source identifiable ; en PHP, inspection HTML en lecture seule. Avancé, les pseudo-états et les breakpoints restent à porter. Modifs et l’URL locale sont raccordés (voir limites). Utilisez le mode classique pour ces opérations. La recherche HTML distante est limitée à 2 000 éléments et le menu contextuel avancé du fil d’Ariane reste incomplet. Pas de mode détaché pour les sites externes. Validation native VS Code requise.

Les deux barres peuvent être déplacées vers les coins supérieurs libres ou leur position normale. Lorsque les deux sont en haut, glissez l’une vers la zone de dépôt de l’autre : le libellé et les tirets animés indiquent l’approche ; le libellé actif sans tirets confirme que le dépôt est prêt. La détection utilise les rectangles visibles des barres, avec la même tolérance pour les places libres ou occupées. Le guide utilise une droite ou une courbe adaptative centrée sur les deux barres ; il est rouge lorsqu’une destination interdite est réellement visée. Le relâchement confirme l’échange animé ; Échap l’annule. Les dimensions préférées restent enregistrées. Clic droit sur Précédent/Suivant/Annuler/Rétablir pour ouvrir les historiques animés.

## DM Multi-Preview

Le bandeau conserve uniquement **Rattacher**, **Afficher l’aperçu dans VS Code** et **Fichiers web**. La punaise apparaît au survol du bandeau (ou au focus clavier). En mode automatique, survoler le bouton SVG à double chevron vers le bas pour faire glisser le bandeau ; le contrôle Épingler / Épinglé apparaît lorsque le curseur rejoint le menu ; les glissements avec un bouton de souris enfoncé ne le déclenchent pas. La barre URL retrouve sa largeur préférée par transition de 280 ms après la fermeture. Les Options DM, profils, verrouillage de cible, plein espace, animations réduites, diagnostic FPS/RTT, raccourcis DM et l’ancienne restauration automatique expérimentale ont été retirés. La restauration native actuelle est décrite ci-dessous.

- **Fichiers web** : liste des onglets HTML/HTM/PHP locaux ouverts et des sessions VWB, sans doublons par chemin, avec le fichier actif en premier, les autres triés par nom et chemin, et leur état. **Contrôler ici** transfère le contrôleur actuel vers un aperçu classique. **Regrouper ici (ferme son DM)** transfère le contrôleur actuel vers un aperçu déjà détaché et ferme explicitement son ancien contrôleur, sans fermer le site ni effacer son historique. **Ouvrir son DM** conserve les deux contrôleurs et révèle l’autre onglet. La disposition du contrôleur courant est conservée ; les champs et la sélection sont resynchronisés. Une seule cible à la fois, aucune édition simultanée. La liste s’ouvre normalement même si elle est vide. Recherche par titre/nom/chemin, filtres Tous/HTML/PHP, sections aperçu courant/aperçus ouverts/fichiers sans aperçu. Un clic sur un fichier sans aperçu ouvre son aperçu dans le groupe du site (si possible), sans ouvrir de DM supplémentaire. Aucun serveur lancé par la simple liste. Les titres non chargés sont issus du document disponible ou du nom du fichier. Actualisation automatique pendant l’ouverture de la liste.
- Les cartes des aperçus sont directement cliquables (le regroupement ferme explicitement le contrôleur cible). Ouverture/fermeture animée et apparition en cascade. Le titre de la page actuelle apparaît dans l’onglet DM et dans le lien « Clique un élément depuis … », qui révèle l’aperçu associé.
- Premier clic de détachement : une demande provenant d’un aperçu visible peut attendre brièvement la confirmation de focus de VS Code, sans ouverture en arrière-plan.
- La mémorisation automatique de la disposition DM (indépendante du mode classique) et la reconnexion automatique par heartbeat restent actives, sans panneau d’options.
- **Édition** : les valeurs CSS valides peuvent être prévisualisées à distance avant validation. Une prévisualisation abandonnée expire après 4 secondes ; priorité inline `!important` et cas complexes peuvent limiter le rendu. Modifs affiche jusqu’à 60 entrées récentes (30 actives et 30 annulées), avec commandes d’historique ; saisie d’URL limitée aux pages locales du projet.

Les tests natifs VS Code Windows/macOS restent nécessaires. Le transfert est expérimental. Cette version conserve les protections PHP ou le modèle de confiance du workspace.

## Persistance des sessions

Les réglages d’interface autorisés sont sauvegardés par projet et fichier d’entrée dans le stockage VS Code : dimensions, opacité, disposition, zoom, mode d’édition, catégorie et préférences DM. L’ordre des catégories et les favoris CSS sont globaux. La restauration native est activée par défaut : VWB et DM se reconnectent dans les groupes et fenêtres restaurés par VS Code avec de nouveaux ports et jetons. L’ancien mode de recréation des aperçus reste disponible en secours ; les aperçus fermés volontairement ne sont pas rouverts. Les sélections, modifications temporaires et l’historique Annuler/Rétablir ne sont pas restaurés. La restauration des fenêtres natives, du focus et des écrans doit encore être validée sur VS Code réel.

## Fonctionnalités

- Inspection visuelle, survol, sélection multiple, lasso, déplacement, redimensionnement, édition du texte et des attributs HTML statiques.
- Propriétés CSS classées par catégorie, favoris, recherche, explorateurs DOM et famille, historique Annuler/Rétablir et accès Source au code.
- Panneau adaptable, poignées de largeur et de hauteur, opacité réglable, option « 100 % au survol » et notifications empilées avec détails.
- Barres URL et Zoom : navigation locale, historique, suggestions d’adresses, copie, rechargement, zoom et mémorisation de leurs dimensions et positions. Survolez une barre pour afficher sa poignée et la placer dans un coin supérieur libre (gauche ou droit) ou revenir à sa position normale. L’URL haute peut avoir une largeur indépendante. Les barres se réattachent lorsque VWB dispose de suffisamment de place.
- DevTools Chromium natifs : Ctrl/Cmd + Alt + Maj + D ou menu contextuel. Navigation externe : inspecteur statique, navigateur VWB en bac à sable, navigateur VS Code et navigateur système.
- Animations, easter eggs et laboratoire Développeur caché avec diagnostics, audits en lecture seule et prototypes expérimentaux. Le verrou du laboratoire n’est pas une protection de sécurité ; les prototypes ne constituent pas des fonctionnalités garanties.

## Centre de mise à jour et paramètres

Le centre de mise à jour permet de choisir les canaux DEV et Public, avec confirmation avant le passage en DEV et avertissement expérimental. Les notes de la version installée sont repliées par défaut lorsque VWB est à jour. La taille et le SHA-256 du paquet sont vérifiés avant installation explicite. Le centre de paramètres VWB regroupe les réglages accessibles, avec recherche et réinitialisation. Responsive et les logs PHP disposent de fenêtres flottantes ; le Box Model et le comparateur CSS sont temporairement masqués, leur implémentation est conservée.

## PHP — bêta

PHP 8+ dans le PATH, ou `visualWebBuilderDev.phpExecutable`. VWB peut également utiliser un serveur local PHP/Apache/Docker existant selon sa configuration. Le mode Édition OFF permet d’interagir avec la page ; Édition ON permet d’inspecter le HTML généré et de modifier des règles CSS locales vérifiées. Le bouton Source peut identifier la balise PHP/HTML d’origine, et Shift + clic accéder à la règle CSS lorsqu’elle est identifiée.

Les fichiers PHP internes peuvent afficher les chaînes `echo` littérales en lecture seule, sans exécuter les méthodes. Si Docker est nécessaire mais indisponible, VWB propose un aperçu HTML statique interactif avec édition verrouillée OFF, exploration HTML et recherche CSS consultatives. Les données générées côté serveur restent indisponibles ; le rechargement retente la connexion.

Les règles ambiguës ou partagées peuvent être refusées. VWB ne réécrit pas le code PHP généré. La compatibilité avec tous les frameworks, configurations Apache, cookies et applications n’est pas garantie.

## Sécurité et limites

**Utiliser exclusivement des projets locaux de confiance.** L’aperçu PHP exécute réellement le code du projet et le runtime injecté partage encore le contexte JavaScript de la page locale. Le navigateur externe reste expérimental ; privilégier le navigateur système pour les sites non fiables. Voir [SECURITE-ET-LIMITES.md](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/SECURITE-ET-LIMITES.md) pour les restrictions, les données conservées et les précautions à prendre. Une sauvegarde ou un contrôle de version du projet est recommandé avant l’édition.

## Documentation et crédits

Voir [CHANGELOG.md](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/CHANGELOG.md) pour les nouveautés. Le paquet installé n’inclut pas les tests, les outils de compilation ni les archives de développement. Distribution directe par VSIX ; aucune publication Marketplace n’est impliquée par ce paquet.

**Crédits :** Ben’ — fondateur et mainteneur ; ChatGPT (OpenAI) — assistance au développement, à l’architecture, au débogage et aux tests. Voir [CONTRIBUTORS.md](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/CONTRIBUTORS.md).

[English overview](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/README.en.md) · [Guide de développement](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/docs/DEVELOPMENT.md) · [Contributions](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/CONTRIBUTING.md) · [Sécurité](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/SECURITY.md)

**Licence :** aucune licence open source générale n’a encore été choisie pour VWB. La visibilité du dépôt n’accorde pas en elle-même de droit de redistribution. Les dépendances tierces conservent leurs licences, notamment [Acorn](https://github.com/BenEight8/Visual-Web-Builder/blob/v1.1.6/vendor/ACORN-LICENSE.txt).
