# VWB 1.1.4-dev.48 — Historique des mises à jour

- Update Center affiche les notes de toutes les versions publiées entre la version installée (exclue) et la dernière version téléchargeable (incluse), du plus récent au plus ancien.
- Nombre de versions concernées affiché ; séparation par version, historique défilable et conservé après le téléchargement.
- Installation directe du dernier VSIX ; aucune installation intermédiaire nécessaire. Canaux DEV/Public séparés ; brouillons exclus, doublons éliminés et limites de taille explicites.
- Récapitulatif de compatibilité DEV.43 à DEV.47 dans les notes de la DEV.48 pour les anciens Update Centers (qui ne savent afficher que la dernière release). Le nouvel Update Center ignore ce récapitulatif pour éviter les répétitions.

- Interface Update Center : icône SVG identique au bouton de mise à jour, suppression des badges redondants, survol bleu animé de chaque note (montée/descente et transition de fond).
- Lorsque VWB est à jour, affichage des notes de la version installée, sans répétition du récapitulatif de compatibilité.
- Suppression du délai de 500 ms entre les ouvertures de l’Update Center ; gestion des réouvertures rapides pendant les animations, maintien de la protection des requêtes GitHub et des téléchargements.

- Update Center : historique dépliable par version, date réelle de publication quand disponible, recherche dans les notes et libellés indicatifs (correction, interface, optimisation, nouveauté). La version la plus récente est ouverte par défaut.

- Outils expérimentaux : responsive avec dimensions CSS réelles de l’iframe (smartphone, tablette, ordinateur, personnalisé, rotation ; limité à l’espace VS Code), accents et arrondis personnalisables dans Essentiel.
- Onglet Espacement : Box Model interactif et comparateur CSS avant/après de l’élément sélectionné, représentation simplifiée en lecture seule (pas une capture complète de la page). Les valeurs du Box Model passent par le moteur CSS existant.
- Pipette Chromium dans les champs couleur avec repli sur le sélecteur natif ; filtre de recherche dans les favoris CSS existants. Notifications et opacité existantes conservées.

- Nouveau centre de paramètres VWB : bouton sliders entre Update et le badge HTML/PHP, fenêtre isolée au style Update Center, catégories repliables, recherche, réinitialisation par réglage et application groupée. Les 22 réglages VS Code existants et les deux nouveaux réglages d’apparence sont réunis ; l’engrenage VS Code ouvre le même centre (onglet de secours sans aperçu actif).
- Couleur d’accent et arrondis déplacés depuis Essentiel vers les paramètres du workspace, communs aux aperçus. Les changements d’apparence sont relayés directement ; les autres options utilisent l’actualisation habituelle, les options serveur nécessitent une réouverture.

- Paramètres : catégories remplacées par une barre d’onglets horizontale, recherche transversale, transitions directionnelles et hauteur plafonnée avec contenu défilable. Responsive : menu et sélecteur de formats personnalisés avec animations d’ouverture/fermeture et navigation clavier.

- Boutons Update et Paramètres alignés sur les mêmes dimensions 23 × 19 px, sans déplacement au clic ni nouveau fond au survol ; infobulle masquée pendant l’ouverture de la popup et restaurée au second clic si le pointeur reste sur le bouton.

- Outils d’aperçu : Responsive et Logs PHP regroupés dans un lanceur discret en haut au centre, déployé au survol ou au focus ; les deux panneaux restent ouverts indépendamment. Disposition côte à côte sur les grands aperçus, empilée sur les petits, avec redimensionnement des logs adapté à la place disponible. Le contenu des logs reste dans la Webview de confiance.

- Responsive : fenêtre ancrée sous son bouton et disposition simultanée avec les logs sans chevauchement prévu.
- Paramètres : Apparence limitée à la couleur principale (presets et hex personnalisé), autres options déplacées dans Interface, annulation des modifications non appliquées et tooltip animé, menu contextuel natif bloqué. La couleur d’accent s’applique au contour animé de survol HTML.
- Fonds de l’Update Center, des paramètres et du sélecteur DM harmonisés avec les recherches CSS/HTML. Sélection des résultats bloquée ; les champs de recherche restent éditables.
- PIN développeur : quatre points de diamètre identique, sélection/copier/coller bloqués, trois erreurs complètes autorisées, Entrée incomplète sans consommation de tentative avec agitation progressive plafonnée. Troisième erreur : séquence HUD et fermeture, réouverture immédiate après l’animation, sans délai. Réduction des mouvements respectée. Les DevTools ne changent pas.

- Paramètres : suppression des quatre réglages de dimensions/opacité/arrondis du centre (les réglages VS Code natifs restent disponibles), aucune animation d’enfoncement, reset sans modification si déjà à la valeur par défaut, trois tooltips de pied de fenêtre harmonisés. Espacement inférieur des recherches et paramètres aligné sur l’Update Center.
- Clic droit : BODY conserve les commandes générales et ne prétend plus qu’aucun élément n’est sélectionné lorsqu’il l’est. Responsive et Logs PHP (aperçu PHP exécuté uniquement) accessibles dans les commandes de page ; suppression du lanceur permanent. Fenêtres indépendantes, déplaçables par le titre, redimensionnables par la poignée, fermables et superposables avec mise au premier plan au clic. Les logs restent dans la Webview de confiance.

- PIN développeur : suppression du délai après trois erreurs, nouvelle session à trois essais immédiatement après fermeture, animation de retour du titre interrompue au prochain clic. Fenêtre de survol HTML harmonisée avec les tooltips natifs de VWB.

## Historique de compatibilité (versions précédentes)

Récapitulatif DEV.43 à DEV.47 pour les versions antérieures à la DEV.48. Certaines versions peuvent déjà être installées sur ton ordinateur.

### VWB 1.1.4-dev.47 — Interface des logs PHP

- Animations fade/slide à l’ouverture et à la fermeture, y compris fermeture rapide et réouverture ; respect du réglage de mouvement réduit.
- Bouton d’accès et boutons Actualiser/Fermer avec les couleurs, hover et transitions du centre de mises à jour VWB.
- Texte non sélectionnable hors zone de logs ; sélection et copie des logs préservées pendant les actualisations.
- Poignée en bas à gauche : largeur et hauteur indépendantes, limites minimales 360 × 220 px (adaptées à la fenêtre), maximum selon la place disponible ; bord supérieur et droit fixes. Dimensions retenues lors de la fermeture et réouverture dans le même aperçu. Flèches clavier disponibles sur la poignée.
- Tests automatisés des gestes et des animations ; validation visuelle dans VS Code natif nécessaire.

### VWB 1.1.4-dev.46 — Logs PHP intégrés

- Bouton « PHP · Consulter les logs » dans le cadre natif des aperçus PHP exécutés, disponible même sur une erreur HTTP 502.
- Fenêtre VWB indépendante du site, actualisation automatique toutes les 2,5 s pendant son ouverture et bouton Actualiser.
- Logs du conteneur Docker reconnu (stdout et stderr), ou derniers messages du serveur PHP intégré ; indication explicite pour un serveur configuré manuellement.
- Limites de 200 lignes et 64 K caractères, pas de route HTTP donnant accès aux logs. Les logs restent locaux et peuvent contenir des données sensibles. Diagnostic VWB : délai, réponse trop volumineuse et erreur de connexion.
- Validation Docker réelle et VS Code natif à effectuer.

### VWB 1.1.4-dev.45 — Ouverture fiable des aperçus

- La commande utilise le fichier transmis par VS Code ou l’onglet actif, même si `activeTextEditor` disparaît pendant un changement de focus.
- Les clics répétés sur le même fichier sont regroupés pendant son ouverture ; un aperçu déjà visible est réutilisé sans changement de focus ni doublon.
- Lorsque VS Code est en arrière-plan, aucun faux message demandant d’ouvrir un fichier HTML/PHP. Les autres fichiers ne sont pas confondus avec le dernier aperçu.
- Tests automatisés des transitions de focus, du ciblage explicite et des ouvertures concurrentes ; validation native macOS/Windows à effectuer.

### VWB 1.1.4-dev.44 — Aperçus PHP internes et textes echo

- Les fichiers PHP privés dans un projet à racine public/index.php ont leur propre aperçu statique, sans redirection vers index.php, sans exécution arbitraire des méthodes, et sans dépendre de la détection Docker. Les pages publiques conservent leur vrai rendu Docker.
- Extraction conservative des chaînes littérales echo (sans interpolation ni expressions), affichage du fichier et des lignes ; absence de rendu expliquée pour les classes/interfaces sans echo littéral. Aucun changement de code source ni exposition du dossier src.
- Dans les vrais rendus PHP, les textes nus de body et des conteneurs mixtes sont encapsulés dans des spans de prévisualisation sélectionnables, recherchables et présents dans la ligne familiale (DM inclus via l’arbre existant). Des sorties adjacentes sans séparateur restent un même nœud de texte.
- Les éléments synthétiques ne sont pas éditables comme des balises source ; CSS/source protégés. Rendu natif Docker et comportement visuel à valider.

### VWB 1.1.4-dev.43 — Docker PHP : fichiers internes

- Détection du DocumentRoot Docker indépendante du fait que le fichier PHP sélectionné soit publiquement accessible.
- Depuis un fichier interne (par exemple www/src/App/Thief.php), ouverture du point d’entrée www/public/index.php du même projet si le montage et la racine web sont reconnus.
- Réutilisation de la session publique existante, sans doublons ; les pages PHP effectivement accessibles restent ouvertes directement.
- Prise en charge du montage du dossier www ou du dossier public seul. Aucun élargissement de la racine web ni URL de traversée de répertoires ; racines ambiguës ou non vérifiables restent refusées.
- Tests avec structure php02, Docker simulé et serveur HTTP réel. Test Docker natif nécessaire.
