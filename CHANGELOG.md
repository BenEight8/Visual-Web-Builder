## VWB 1.1.7-dev.4

- Infobulle de l’easter egg : texte non sélectionnable, clic droit et clics non principaux neutralisés, glisser-déposer désactivé. Lien GitHub toujours activable au clic gauche ou au clavier.
- Paramètres et Update Center : maintien de l’opacité du panneau à 100 % lorsqu’une fenêtre est ouverte et que « 100 % au survol » est actif, comme les recherches HTML et CSS. Prise en compte du focus dans la fenêtre hôte, retour à l’opacité configurée à la fermeture hors survol, sans modifier l’opacité des docks.
- Canal DEV uniquement. PUBLIC 1.1.6 inchangé.

## VWB 1.1.7-dev.3

- Infobulle de célébration : couleurs plus douces et moins saturées, fond et halo assombris, teinte toujours synchronisée ; le badge conserve sa luminosité.
- Compteur local durable, partagé entre les aperçus et DM V3 via globalState de VS Code. Première découverte : message seul. Dès la deuxième : « Tu as retrouvé l’easter egg ! » et petit compteur discret juste en dessous.
- Aucun compteur ni nouvel indice au survol. Le comportement historique du badge au survol reste inchangé. Les découvertes antérieures non enregistrées ne peuvent pas être récupérées.
- Durée, fondu et lien GitHub conservés. Canal DEV uniquement.

## VWB 1.1.7-dev.2

- Easter egg du badge de version : au huitième clic, une infobulle animée reprend les couleurs du badge, reste visible pendant les quatre secondes de célébration même hors survol, puis disparaît en fondu.
- Message de découverte et lien cliquable vers le dépôt GitHub de VWB, ouvert dans le navigateur système via le pont de l’extension (aperçu classique et DM V3).
- Le tooltip de survol habituel du badge ne remplace pas celui de célébration ; confettis et délai existants conservés.
- Canal DEV uniquement. PUBLIC 1.1.6 inchangé.

## VWB 1.1.7-dev.1

- Aperçu CSS et PHP statique : identité VWB sobre, sans carte décorative ; message spécifique au type de page. Édition OFF conservée.
- CSS Preview : chaque compteur identifie explicitement le composant réellement compté (balise, classe, ID ou attribut), même à zéro. L’analyse statique ne compte pas les états pseudo-classe.
- Menu contextuel de la ligne familiale : en-tête défilable borné à 100 px, actions accessibles et position bornée au viewport. Sélecteur complet copiable.
- Deux assertions Node anciennes adaptées au code actuel (restauration et libellé PHP), sans supprimer la vérification.
- Canal DEV uniquement. PUBLIC 1.1.6 inchangé.

## VWB 1.1.6 PUBLIC

Promotion de la 1.1.6-dev.13, à la demande du mainteneur, sans ajout de fonctionnalités au runtime.

## Nouveautés et corrections cumulées
- CSS Preview : aperçu direct des feuilles CSS, exemples visuels isolés, recherche instantanée, accès à la source, usages HTML/PHP du projet et compteurs. Analyse statique et bornée ; les sélecteurs complexes restent simulés et les usages dynamiques ne sont pas garantis.
- PHP/Docker : meilleure détection du DocumentRoot Apache, diagnostics en lecture seule et gestion de la priorité CSS locale.
- Favoris : réorganisation par glisser-déposer, commandes de tri, repères et animations ; recherche CSS et filtres de favoris.
- Aperçu et DM : restauration native, reconnexion par chemin exact, raccourcis Ctrl+Tab, Maj+clic pour retrouver l’aperçu associé et navigation vers le fichier source.
- Mode lecture : destination des liens affichée près du pointeur, survol non mutatif dans l’explorateur.
- Interface : opacité commune ou indépendante, barres URL/Zoom, zones de survol, ligne familiale adaptative, pagination et explorateur HTML progressif ; récupération différée au démarrage.

## Installation
- Canal Public dans Update Center, puis télécharger, installer et recharger VS Code.
- VSIX manuel : visual-web-builder-1.1.6.vsix. Identifiant historique et réglages conservés ; VS Code 1.95 minimum.

## Limites et validation
- Publication demandée sur la base de la DEV.13. La validation DEV a signalé 2 échecs Node (restauration et sélection PHP) et 2 échecs Chromium (alignement DOM et animation de barre). Voir https://github.com/BenEight8/Visual-Web-Builder/actions/runs/49639873448. Ces échecs ne sont pas présentés comme résolus.
- PHP reste en bêta ; DM V3 expérimental et DM V2 de secours. Fenêtre secondaire noire sous Windows également observée dans le navigateur intégré de VS Code ; protection CSS/PHP renforcée reportée.

## VWB 1.1.6-dev.5

- Restauration native : aucune création de fenêtre de secours, aucun déplacement ou affichage forcé. Reconnexion par les serializers existants, sans minuteur de réouverture ; les onglets masqués non encore chargés restent en attente.
- DM : Maj + clic sur Rattacher revient à l’aperçu associé, avec indication contextuelle.
- Favoris : étoile et commandes de tri restent lisibles même quand la propriété CSS est inapplicable. Déplacement par glisser-déposer dans le Shadow DOM, indication avant/après, aperçu flottant et animation des déplacements par les trois commandes. Commandes de tri regroupées dans l’en-tête du paramètre.

## VWB 1.1.6-dev.4

- Recherche CSS : filtre Favoris dynamique, sans doublons ; ordre des catégories identique au menu principal.
- PHP : activation et retrait de !important dans une règle CSS locale vérifiée, avec conservation de la priorité lors des autres changements.
- Restauration : réinitialisation de tous les aperçus mémorisés avant reconnexion DM, récupération par chemin exact et priorité aux panneaux natifs.

## VWB 1.1.6-dev.3

- Ctrl+Tab / Ctrl+Maj+Tab : raccourcis natifs déclarés pour les sélecteurs globaux VS Code, limités aux aperçus VWB et DM. Le sélecteur natif peut ainsi utiliser le relâchement du modificateur Ctrl.
- Restauration DM : récupération de la session associée au chemin exact même si son onglet d'aperçu est encore masqué et n'a pas été désérialisé ; priorité à la restauration native, déduplication des aperçus.
- Inventaire des aperçus natifs mémorisé par espace de travail et fusionné avec les fichiers HTML/PHP ouverts dans le sélecteur DM, sans démarrer tous les serveurs au lancement.

## VWB 1.1.6-dev.2

- DM V3 : bandeau masqué pendant les recherches HTML/CSS pour ne pas recouvrir les résultats.
- Ctrl+Tab et Ctrl+Maj+Tab : sélection native des éditeurs VS Code, tous groupes confondus.
- Paramètres : hauteur utilisable conservée et position de secours en superposition.
- Restauration : mémorisation de l’association native DM et récupération des contrôleurs manquants.
- DM V3 : verrouillage partagé lorsque l’une des deux fenêtres est trop petite.
- Animation verticale des barres lors des changements de hauteur du bandeau DM.
- Fil d’Ariane et exploration des enfants : œil barré violet et motif d’invisibilité au survol, comme dans la recherche HTML.
- Harmonisation des formulations au vouvoiement dans les menus concernés.

## VWB 1.1.6-dev.1

Corrections
- Performances avec les DevTools Chromium : regroupement du survol et des recalculs de géométrie par image, suppression des écritures DOM et dimensions redondantes.
- Séparation de la hauteur préférée et de la hauteur affichée, limite géométrique des barres et animation automatique de redimensionnement.
- Transmission de Ctrl+Tab et Ctrl+Maj+Tab au groupe d'éditeurs VS Code depuis l'aperçu.
- Motif de l'indisponibilité de Source transmis au Detached Mode.

Interface
- Filtres Tous / Visibles / Invisibles dans la recherche HTML, motif et icône des éléments masqués.
- Sélection des éléments masqués sans changement de leur visibilité ni cadre de rendu fictif.

## VWB 1.1.5 PUBLIC

Version stable issue de la DEV 3 validée par le mainteneur. Mise à jour cumulative des DEV 1 à 3.

### Corrections
- Déplacement des barres URL et Zoom : détection plus fiable des emplacements libres et des échanges, y compris les gestes rapides.
- Respect de la destination validée à l'écran malgré les recalculs de disposition, les petits mouvements du curseur et la perte de capture du pointeur.
- Reprise d'une barre pendant la fin d'une animation, avec conservation des positions mémorisées et des protections contre les placements interdits.
- Réactivation d'un aperçu HTML/PHP déjà ouvert dans son groupe ou sa fenêtre VS Code, sans doublon. Notification avec le nom du fichier et action Afficher l'aperçu ; limitation des notifications répétées.

### Interface
- Lors d'un échange interdit, la barre ciblée oscille légèrement. Si le placement est forcé, la barre déplacée s'agite sur place puis revient à sa position initiale.
- Respect du réglage système de réduction des animations.
- Update Center : notes de la version installée repliées par défaut lorsque VWB est à jour ; suppression de l'enfoncement des boutons, effets de survol conservés.

### Nouveautés
- Choix du canal Public ou DEV dans l'Update Center.
- Confirmation avant le passage de Public à DEV, avertissement sur les versions expérimentales et retour en Public uniquement vers une version stable au moins aussi récente.
- Téléchargement et installation explicites, avec vérification de taille et SHA-256.

### Installation
- Depuis la 1.1.4 PUBLIC ou la 1.1.5 DEV : Update Center, canal Public, Télécharger, Installer, puis recharger VS Code.
- Depuis une ancienne version sans Update Center compatible : installer visual-web-builder-1.1.5.vsix.
- Identifiant d'extension et réglages existants conservés. VS Code 1.95 ou supérieur.
- PHP reste en bêta et Detached Mode V3 expérimental ; DM V2 demeure disponible en secours.

## VWB 1.1.5-dev.3

Corrections
- Maintien de la destination validée à l'écran malgré les recalculs de disposition et les petits mouvements du curseur au relâchement. Gestion du relâchement même si la poignée perd la capture du pointeur.

Interface
- Lors d'un échange interdit, la barre relâchée s'agite à l'endroit du refus, puis seulement revient à sa position mémorisée.
- Conservation de la petite réaction de la barre occupée et du réglage système de réduction des animations.

## VWB 1.1.5-dev.2

Corrections
- Déplacement rapide des barres URL et Zoom : détection directe des cibles, traitement des dernières coordonnées au relâchement et reprise possible pendant la fin d’une animation.

Interface
- Petite oscillation rotative de la barre occupée lorsqu’un échange est interdit.
- Oscillation plus prononcée de la barre relâchée sur une cible occupée interdite, sans modifier les positions mémorisées.
- Respect de la réduction des animations du système.

## VWB 1.1.5-dev.1 — Placement des barres et aperçu existant

- Correction du choix de destination au relâchement des barres URL et Zoom : conserver la décision affichée sans autoriser de placement interdit.
- Réactivation de l’aperçu HTML/PHP déjà ouvert dans son groupe ou sa fenêtre native VS Code, sans créer de doublon.
- Notification VS Code indiquant le nom du fichier déjà ouvert, avec une action pour afficher l’aperçu et protection contre les notifications répétées.
- Conservation de la transition DEV vers Public de la DEV 50, sans retour vers une version antérieure.

- Choix du canal Public ou DEV dans l’Update Center, avec confirmation explicite avant de passer de Public à DEV et avertissement visible en DEV.
- Notes de la version installée repliées par défaut lorsque VWB est à jour.
- Suppression de l’animation d’enfoncement de tous les boutons de l’Update Center, sans supprimer les effets de survol.

## 1.1.4 — PUBLIC

Version stable issue de la DEV 49 validée. Cette mise à jour conserve l'identifiant de l'extension et les réglages existants.

### Nouveautés

- **Detached Mode V3 et gestion multi-aperçus :** contrôleur détachable dans une fenêtre VS Code, liste Fichiers web, changement d'aperçu associé, restauration des fenêtres et des onglets via VS Code et reconnexion avec de nouvelles sessions. DM V2 demeure disponible en secours.
- **PHP et Docker (bêta) :** meilleure détection de Compose et des racines web, consultation des chaînes echo littérales, mode de secours HTML interactif sans exécution PHP lorsque Docker est indisponible, reconnexion au rechargement et fenêtre de logs PHP.
- **Centre de mise à jour :** canaux DEV et Public séparés, notes cumulées avec recherche, téléchargement explicite et vérification de taille et SHA-256 avant installation.
- **Centre de paramètres :** recherche, réglages groupés, réinitialisation, personnalisation et synchronisation des préférences.
- **Responsive :** aperçu aux dimensions CSS choisies, rotation et formats personnalisés, dans les limites de l'espace VS Code.

### Interface et corrections

- Explorateur HTML organisé autour de BODY, avec les descendants et fragments de texte visibles ; consultation en lecture seule et survol temporaire lorsque l'édition est verrouillée.
- Harmonisation HTML/PHP/DM des menus, infobulles, couleurs, animations, poignées et barres URL/Zoom ; recherche CSS et favoris améliorés.
- Amélioration du focus clavier, notamment Tab, et restauration native des aperçus ; ancien mode de restauration conservé.
- Nettoyage conservateur du code, sans suppression volontaire de fonctionnalité active. Box Model et comparateur CSS conservés en réserve.

### Installation et limites

VS Code 1.95 ou supérieur. Installer le fichier `visual-web-builder-1.1.4.vsix` depuis **Extensions → … → Installer à partir d'un VSIX**. Une installation DEV doit passer manuellement au VSIX stable : les canaux ne se remplacent pas automatiquement.

Le PHP et DM V3 restent expérimentaux/bêta. Utiliser uniquement des espaces de travail de confiance. Voir le README et SECURITE-ET-LIMITES.md. Les tests Node et Chromium ne constituent pas une certification de sécurité ni une garantie de toutes les configurations natives.

**Crédits :** Ben’ — fondateur et mainteneur ; ChatGPT (OpenAI) — assistance au développement, à l'architecture, au débogage et aux tests.

---

## 1.1.4-dev.49 — privée · validation finale

- Nettoyage conservateur : import inutilisé, variables sans lecture, fonction de persistance vide et appels sans effet, fonctions orphelines et identifiants de minuteurs inutilisés. Les minuteurs et leurs callbacks restent actifs.
- Conservation de tous les outils, mécanismes de secours, paramètres, protections, styles et comportements de la DEV 48.
- README actualisé ; version du paquet et du manifeste alignée sur 1.1.4-dev.49.
- Validation locale avant publication ; aucune mise à jour automatique déclenchée.

## 1.1.4-dev.48 — privée

- Consultation Docker hors ligne : fragments de texte HTML visibles dans l’arbre, cadre temporaire en pointillés au survol (y compris DM), recherche CSS consultative avec le message de refus existant et tooltip Source commun aux aperçus statiques. Les iframes VWB/DM sont exclues de la navigation Tab séquentielle du conteneur ; Tab reste local à la page ou au DM et ne se rejoue plus entre fenêtres.

- Édition OFF verrouillée : survol sans animation et retour visuel rouge identique au refus du reset zoom ; recherche HTML consultable hors ligne sans sélection ni modification ; bouton de reconnexion et boutons des fenêtres de mise à jour et paramètres harmonisés avec la palette neutre VWB.

- Docker indisponible : aperçu HTML statique en mode navigateur, édition et inspection verrouillées (VWB/DM), aucune exécution PHP hors Docker. Les ressources publiques locales restent accessibles, les requêtes POST sont refusées. Nouvelle tentative au rechargement et reprise du rendu PHP dans le même onglet si la racine web correspond.

- Menu contextuel HTML/PHP harmonisé : actions générales de BODY, libellés Édition communs, retrait du masquage du panneau et infobulle de survol suspendue pendant le menu.
- Aperçu statique des chaînes echo PHP : édition verrouillée OFF (y compris DM), consultation seule.
- Recherche DOM : BODY devient la racine visible, avec ses descendants et les ancêtres des résultats filtrés, également en DM.

- Infobulles de catégories : typographie, largeur et contraste d’origine, centrage conservé et fond commun aux actions.
- PHP/Docker : recherche du CLI et de Compose renforcée, délai augmenté, diagnostic explicite et compatibilité avec les sorties Compose anciennes.
- Texte brut HTML et PHP : inspection des fragments après parsing complet, y compris le texte après `</body>`, sans identité de balise source artificielle.

- Restauration native VWB et DM activée par défaut : conserve les groupes et fenêtres restaurés par VS Code, renouvelle les sessions, ports et canaux ; DM attend son aperçu même si son onglet est chargé tardivement. Mode de recréation précédent conservé en secours.

- Révision locale : les infobulles des catégories partagent le style des actions VWB, sans largeur fixe, avec titre et description centrés.
- Recherche HTML et paramètres VWB : même ancrage et espacement inférieur que la recherche CSS (y compris les petits aperçus).
- Favoris CSS : ajout, retrait et réorganisation possibles en PHP même sans règle CSS source modifiable ; protections d’écriture CSS conservées.
- Box Model et comparateur CSS avant/après temporairement masqués dans Espacement, implémentation conservée pour réactivation ultérieure.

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

## 1.1.4-dev.47 — privée

- Animations fade/slide à l’ouverture et à la fermeture, y compris fermeture rapide et réouverture ; respect du réglage de mouvement réduit.
- Bouton d’accès et boutons Actualiser/Fermer avec les couleurs, hover et transitions du centre de mises à jour VWB.
- Texte non sélectionnable hors zone de logs ; sélection et copie des logs préservées pendant les actualisations.
- Poignée en bas à gauche : largeur et hauteur indépendantes, limites minimales 360 × 220 px (adaptées à la fenêtre), maximum selon la place disponible ; bord supérieur et droit fixes. Dimensions retenues lors de la fermeture et réouverture dans le même aperçu. Flèches clavier disponibles sur la poignée.
- Tests automatisés des gestes et des animations ; validation visuelle dans VS Code natif nécessaire.

## 1.1.4-dev.46 — privée

- Bouton « PHP · Consulter les logs » dans le cadre natif des aperçus PHP exécutés, disponible même sur une erreur HTTP 502.
- Fenêtre VWB indépendante du site, actualisation automatique toutes les 2,5 s pendant son ouverture et bouton Actualiser.
- Logs du conteneur Docker reconnu (stdout et stderr), ou derniers messages du serveur PHP intégré ; indication explicite pour un serveur configuré manuellement.
- Limites de 200 lignes et 64 K caractères, pas de route HTTP donnant accès aux logs. Les logs restent locaux et peuvent contenir des données sensibles. Diagnostic VWB : délai, réponse trop volumineuse et erreur de connexion.
- Validation Docker réelle et VS Code natif à effectuer.

## 1.1.4-dev.45 — privée

- La commande utilise le fichier transmis par VS Code ou l’onglet actif, même si `activeTextEditor` disparaît pendant un changement de focus.
- Les clics répétés sur le même fichier sont regroupés pendant son ouverture ; un aperçu déjà visible est réutilisé sans changement de focus ni doublon.
- Lorsque VS Code est en arrière-plan, aucun faux message demandant d’ouvrir un fichier HTML/PHP. Les autres fichiers ne sont pas confondus avec le dernier aperçu.
- Tests automatisés des transitions de focus, du ciblage explicite et des ouvertures concurrentes ; validation native macOS/Windows à effectuer.

## 1.1.4-dev.44 — privée

- Les fichiers PHP privés dans un projet à racine public/index.php ont leur propre aperçu statique, sans redirection vers index.php, sans exécution arbitraire des méthodes, et sans dépendre de la détection Docker. Les pages publiques conservent leur vrai rendu Docker.
- Extraction conservative des chaînes littérales echo (sans interpolation ni expressions), affichage du fichier et des lignes ; absence de rendu expliquée pour les classes/interfaces sans echo littéral. Aucun changement de code source ni exposition du dossier src.
- Dans les vrais rendus PHP, les textes nus de body et des conteneurs mixtes sont encapsulés dans des spans de prévisualisation sélectionnables, recherchables et présents dans la ligne familiale (DM inclus via l’arbre existant). Des sorties adjacentes sans séparateur restent un même nœud de texte.
- Les éléments synthétiques ne sont pas éditables comme des balises source ; CSS/source protégés. Rendu natif Docker et comportement visuel à valider.

## 1.1.4-dev.43 — privée

- Détection du DocumentRoot Docker indépendante du fait que le fichier PHP sélectionné soit publiquement accessible.
- Depuis un fichier interne (par exemple www/src/App/Thief.php), ouverture du point d’entrée www/public/index.php du même projet si le montage et la racine web sont reconnus.
- Réutilisation de la session publique existante, sans doublons ; les pages PHP effectivement accessibles restent ouvertes directement.
- Prise en charge du montage du dossier www ou du dossier public seul. Aucun élargissement de la racine web ni URL de traversée de répertoires ; racines ambiguës ou non vérifiables restent refusées.
- Tests avec structure php02, Docker simulé et serveur HTTP réel. Test Docker natif nécessaire.

# Historique — Visual Web Builder

## 1.1.4-dev.42 — privée

- Mémorisation locale des fichiers HTML/PHP dont les aperçus sont ouverts, mise à jour lors des ouvertures et fermetures volontaires et sauvegarde avant arrêt.
- Au démarrage, fermeture des anciennes Webviews comme en DEV.41 puis création de nouvelles sessions via le chemin d’ouverture normal, dans un groupe d’éditeur source sûr, sans voler le focus ni restaurer le DM.
- Les fichiers absents, les groupes non sûrs et les workspaces non approuvés ne sont pas restaurés. Déduplication des ouvertures concurrentes et limite de 40 aperçus mémorisés.
- Préférences conservées ; aucune restauration des ports, tokens, historique d’annulation ni fenêtres natives. Option `visualWebBuilderDev.restoreFreshPreviewsOnReload` activée par défaut, restauration native expérimentale prioritaire si explicitement activée.
- La première mise à jour depuis DEV.41 ne peut pas récupérer un inventaire que l’ancienne version n’enregistrait pas. Ouvrir les aperçus en DEV.42 puis tester Reload VSC.
- Validation Windows/VS Code natif à effectuer.

## 1.1.4-dev.41 — privée

- Les aperçus et contrôleurs DM des anciennes sessions ne sont plus restaurés automatiquement par défaut : seuls les onglets appartenant à VWB sont fermés, les fichiers de code et réglages persistants restent intacts. Ouvrir un aperçu depuis un fichier crée une nouvelle session locale.
- Restauration automatique réactivable dans les réglages VS Code (`visualWebBuilderDev.restoreWebviewsOnReload`, expérimental).
- Une ouverture ordinaire ne choisit plus un groupe d’éditeur uniquement à partir d’anciens onglets VWB non initialisés. Les groupes d’aperçus vivants et le placement explicite DM restent pris en charge.
- Retrait de la réécriture automatique de la Webview ajoutée en DEV.40 ; conservation du watchdog de récupération de l’iframe et du raccordement des écouteurs avant le démarrage.
- Les fonctionnalités Avancé en DM V3 et Source Sync sont conservées. Validation native Windows nécessaire : VS Code reste propriétaire des fenêtres auxiliaires.

## 1.1.4-dev.40 — privée

- Restauration des aperçus HTML/PHP : sérialisation des ouvertures concurrentes pour le même fichier, message de restauration, initialisation des écouteurs avant le démarrage du renderer.
- Réparation de la Webview existante si son script parent ne répond pas après réouverture ; pas de remplacement des onglets ni de rechargement si un dialogue JavaScript est actif.
- DM : rattachement automatique réservé aux véritables paires restaurées par VS Code ; un ancien contrôleur sans aperçu restauré reste en attente puis devient inactif, sans rouvrir ni activer un aperçu à lui seul.
- Catégorie Avancé en DM V3 : CSS libre, sélecteur, source et HTML interne ; CSS de groupe, garde-fous de document/sélection, HTML interne limité au contenu source modifiable (PHP protégé).
- Vérification automatisée ; redémarrage natif et focus des fenêtres à tester dans VS Code.

## 1.1.4-dev.39 — privée

- Source Sync ouvre automatiquement un aperçu HTML/PHP manquant dans un groupe voisin, attend son rendu puis localise la sélection ; un aperçu existant périmé est actualisé si nécessaire. Les fichiers inclus déjà identifiables restent associés à leur aperçu.
- Un simple clic droit suffit : le curseur désigne la balise ; sur l’indentation ou en fin de ligne, VWB cherche la balise la plus proche sur cette ligne uniquement. Sélections partielles et multiples conservées, ambiguïtés et commentaires non interprétés.
- Les actualisations HTML sans rechargement complet transmettent le nouvel identifiant de rendu au moteur Source Sync.
- Le mode Édition/Inspecteur s’active lors d’une localisation explicite valide si nécessaire.
- Commande contextuelle : 🎯 Localiser dans l’aperçu VWB.
- Tests ciblés sur le texte du lien Source Sync Lab, les fins de ligne et les sélections partielles ; validation native VS Code à effectuer.

## 1.1.4-dev.38 — privée

- Mode Développeur : petit bump avant de chaque mot lorsque sa première lettre commence à perdre le rouge à la désactivation ; mouvement réduit respecté.
- Organisation des catégories : restauration de la seule catégorie choisie à son indice initial ; libellé position actuelle → position d’origine.
- DM V3 : notifications sous le bandeau, déplacement animé lorsque le bandeau auto-masqué change de hauteur ; réserve de hauteur accrue pour le bouton Épingler et le tooltip de poignée.
- Navigation externe : le backdrop reste présent jusqu’au clic complet, sans transmission du clic à la page inspectée ni désélection involontaire.
- PHP local : résolution de secours d’un chemin CSS relatif cassé vers un sous-chemin unique de la racine web, seulement après un 404 de stylesheet ; aucun changement de fichier PHP, aucun contournement Apache/Docker, refus des ambiguïtés et chemins hors racine.
- DM V3 : éviter de révéler de nouveau un aperçu déjà visible ; redonner le focus au contrôleur après un transfert explicite si nécessaire. Comportement des fenêtres natives à vérifier.
- Suppression du raccourci Update Center dans la barre de titre de l’éditeur VS Code ; commande palette et bouton VWB conservés.
- Source Sync (expérimental) : clic droit dans un fichier HTML/PHP enregistré → Localiser la sélection dans l’aperçu. Curseur, sélections partielles, multilignes et multicurseurs ; repérage des balises complètes, sélection multiple et défilement. PHP : inclusions littérales et occurrences rendues identifiables (boucles), correspondance structurelle prudente ; refus des ambiguïtés et des aperçus périmés. Maximum 120 éléments, aperçu ouvert en mode Édition/Inspecteur.

## 1.1.4-dev.37 — privée

- Update Center : le mouvement vertical du contenu est isolé dans un conteneur de taille naturelle, sans créer de débordement défilable pendant le fondu d’ouverture ou un changement d’état. Le défilement réel des notes reste disponible.
- Interface des catégories : le débordement horizontal du glissement est masqué uniquement pendant la transition, dans les deux sens. Le défilement vertical et les animations existantes sont conservés.
- Vérifications Node et test Chromium ciblé ; validation native VS Code à effectuer.

## 1.1.4-dev.36 — privée

- Vérification silencieuse toutes les 20 secondes en DEV connecté à GitHub, même sans ouvrir la popup ; point et bordure bleus diffusés automatiquement en classique et DM V3. Les vérifications anonymes sont espacées de 2 minutes et les limites GitHub sont respectées.
- Popup dimensionnée à la hauteur utile, sans plafond artificiel de 520 px. Priorité au placement près du bouton si la hauteur le permet, sinon utilisation de l’espace disponible dans la fenêtre.
- En-tête et boutons fixes, seule la partie centrale défile lorsque nécessaire, avec barre de défilement fine et discrète. Animations et blocage du clic droit conservés.
- Pas de réinitialisation de la popup si une vérification automatique retrouve exactement la même version. Téléchargement et installation restent explicites.
- Tests automatisés ; contrôle visuel natif VS Code à effectuer.

## 1.1.4-dev.35 — privée

- Recherche d’options CSS : suppression du contour de focus natif orange, conservation de la bordure et du halo bleus existants, en mode flottant et intégré.
- Clic droit bloqué dans toute la popup de mise à jour (classique et DM V3), y compris le menu natif Couper/Copier/Coller de VS Code.
- Aucun blocage ajouté hors de la popup ; sélection de texte déjà désactivée, boutons, défilement et animations conservés.
- Test de régression du gestionnaire d’événement ; validation native VS Code à effectuer.

## 1.1.4-dev.34 — privée

- Point bleu animé : nouvelle version disponible au téléchargement ; point vert animé : VSIX téléchargé et vérifié, prêt à installer. Le vert persiste après installation jusqu'au rechargement, avec tooltip adapté.
- Téléchargement et installation deviennent deux actions explicites dans l'Update Center. Aucune installation automatique. Le changelog reste visible dans les deux états.
- Le paquet vérifié est conservé en mémoire dans la session de l'extension : fermer la popup ne le perd pas, redémarrer VS Code avant installation nécessite un nouveau téléchargement.
- Vérification de l'intégrité SHA-256 avant la préparation et avant installation ; synchronisation du point et du tooltip en classique et DM V3. Les animations existantes restent inchangées.
- Tests automatisés ; validation native à effectuer.

## 1.1.4-dev.33 — privée

- Infobulle Update native au style VWB : affichage au survol réel, libellé actualisé si une nouvelle version est disponible.
- Aucun tooltip pendant l’ouverture de la popup ou lors d’un simple retour du focus. Le survol réel réactive l’infobulle après fermeture.
- Sélection de texte désactivée sur toute la popup Update Center, y compris les boutons, badges et notes. Défilement et actions clavier habituelles préservés.
- Correctifs communs aux modes classique et DM V3 ; validation visuelle dans VS Code à effectuer.

## 1.1.4-dev.32 — privée

- L’Update Center s’ouvre désormais en popup flottante directement dans l’aperçu VWB ou DM V3, sans nouvel onglet VS Code ni fond plein écran.
- Ancrage près du bouton Update, priorité au-dessus du panneau, adaptation à la place disponible, notes défilantes et animations d’ouverture/fermeture.
- Fermeture par croix, Plus tard, Échap, clic extérieur ou second clic sur Update. L’aperçu reste ouvert.
- Détection et point animé de la DEV.31 conservés ; téléchargement, vérification, installation et rechargement dans la même popup.
- Interface hébergée dans la webview parente de confiance, actions liées à une instance et au panneau actif ; aucune donnée de connexion envoyée à la page inspectée.
- Validation visuelle native à effectuer dans VS Code.

## 1.1.4-dev.31 — privée

- Nouveau centre de mise à jour VWB : interface dédiée, version installée et disponible, notes de version, téléchargement et progression, vérification, installation, erreurs et Reload VSC.
- Détection silencieuse au démarrage puis toutes les 30 minutes ; point bleu animé en haut à droite du bouton Update, synchronisé entre aperçu classique et DM V3.
- Centre isolé dans une webview VS Code distincte de la page inspectée. Seule la saisie du jeton GitHub privé reste native et sécurisée.
- Aucun jeton demandé lors de la recherche automatique. Canaux Public et DEV séparés ; installation seulement après un clic explicite dans le centre.
- Tests automatisés des états et du transport ; validation visuelle native à effectuer.

## 1.1.4-dev.30 — privée

- Redimensionnement horizontal : regroupement des mouvements par frame, largeur mise à jour en temps réel, sauvegarde unique au relâchement.
- Suppression des recalculs concurrents du bandeau et des docks pendant le glissement ; recalcul final, préservation du double-clic et des raccourcis.
- Tooltip Update : disparition au clic et à la perte de focus ; le retour de focus natif ne déclenche plus l’infobulle sans mouvement réel de la souris sur le bouton.
- Tests automatisés ; fluidité et comportement des fenêtres modales à valider dans VS Code natif sur macOS/Windows.

## 1.1.4-dev.29 — privée

- Bouton Update déplacé entre le numéro de version et le badge HTML/PHP ; trois hauteurs identiques de 19 px. La barre d’actions retrouve sa place pour Masquer.
- Tooltips des recherches CSS et DOM : restauration après fermeture si le pointeur est toujours sur le bouton, après stabilisation du layout. L’opacité conserve le même comportement.
- Les trois boutons de popup affichent un contour actif cohérent tant que leur menu est ouvert.
- Canaux DEV et Public séparés : versions et VSIX distincts, accès anonyme prioritaire, jeton uniquement pour le canal DEV si le dépôt est privé. Les versions publiques ne demandent jamais de jeton.
- Tests Node et validation du bundle automatisés. Vérification visuelle native et installation réelle à effectuer sur macOS/Windows.

## 1.1.4-dev.28 — privée · Update Manager

- Bouton de vérification des mises à jour DEV dans VWB (classique et DM V3), avec commande de secours dans la barre VS Code.
- Confirmation native, comparaison des versions DEV, notes de version et téléchargement avec progression.
- GitHub privé : jeton de lecture limité, enregistré dans SecretStorage. Aucun jeton dans le code ou les aperçus.
- Vérification de la taille et du SHA-256 du VSIX, installation via VS Code et proposition Reload VSC.
- Aucune mise à jour automatique ni publication Marketplace. La DEV.28 doit être installée manuellement une première fois.
- Validation native macOS/Windows et installation d’une release privée restent à effectuer avant diffusion.

## 1.1.4-dev.27 — privée

- Persistance automatique des préférences autorisées par projet/fichier d’entrée, avec disposition DM indépendante et préférences CSS globales.
- Restauration des aperçus et DM que VS Code restaure, sans réouverture forcée des onglets fermés ; nouveaux ports et jetons.
- Pas de restauration des sélections, changements temporaires ou de l’historique Annuler/Rétablir. Validation native VS Code encore nécessaire.

## 1.1.4-dev.26 — privée

- Stabilisation de la hauteur de la ligne familiale courte, même sans sélection.
- Correction des glyphes du titre RGB glitch, séquencement des glyphes Matrix et Binary et nettoyage renforcé des décorations.

## 1.1.4-dev.25 — privée

- Déplacement des barres : glissement neutre hors cible, avertissement rouge limité à une cible interdite réellement visée (coin inférieur opposé, même vide, ou permutation impossible) ; guide bleu et tooltip pour les emplacements libres, disparition du guide au seuil de dépôt.

## 1.1.4-dev.24 — privée

- Explorateur HTML : repositionnement pendant les animations de branches, mesure de la taille hors transformation, maintien dans la fenêtre et défilement interne.

## 1.1.4-dev.23 — privée

- PHP/Docker : priorité au WEB_DOCUMENT_ROOT du conteneur, guillemets pris en charge ; secours Apache Debian/Alpine et conservation du dossier public local si la détection échoue.

## 1.1.4-dev.22 — privée

- Explorateur HTML : en Édition OFF, survol temporaire conservé, clic et Entrée sans validation ni fermeture de la liste ; contrôle côté relais DM et aperçu.
- Aucun changement des chemins PHP/Docker.

## 1.1.4-dev.21 — privée

- DM V3 : catégorie HTML raccordée au moteur de mutation HTML statique (attributs, texte, balise, duplication, suppression avec confirmation). En PHP, affichage des champs HTML en lecture seule ; protection du code généré conservée.
- Panneau : réserve verticale supplémentaire de 12 px sous le bandeau DM, stable en mode épinglé et automatique.

## 1.1.4-dev.20 — privée

- En-tête : mesure réelle du fil familial et de la loupe, suppression de la réserve fixe de 220 px pour les sélections courtes.

## 1.1.4-dev.19 — privée

- DMMP : ouverture normale même sans fichier web ni aperçu ; état vide intégré, actualisation conservée, aucune notification pour une liste vide.

- Indication rouge de placement impossible : même géométrie, guide animé et tooltip pour les coins occupés interdits, retour à la position précédente au relâchement.
- Indication sans guide hors des emplacements disponibles ; aucune modification des règles de placement.

## 1.1.4-dev.18 — privée

- DM sans aperçu : aucun moteur d’interface ni panneau VWB, seul Fichiers web reste disponible sous le statut ; restauration de la disposition au rattachement.
- Menu contextuel natif supprimé sur le bandeau et les commandes Fichiers web, saisie de recherche conservée.

## 1.1.4-dev.17 — privée

- Regroupement des nouveaux aperçus dans un groupe existant, y compris depuis un DM sans cible ; respect du focus demandé.
- Trois icônes SVG animées dans le bandeau DM (rattacher, aperçu, fichiers web).

## 1.1.4-dev.16 — privée

- DM V3 : contrôleur persistant après fermeture de son aperçu, état compact sans cible, réassociation par Fichiers web.
- DMMP : croix de fermeture par aperçu ouvert, infobulle animée et isolation du clic.
- Hauteur du panneau stable lors de l’ouverture/fermeture du bandeau automatique.

## 1.1.4-dev.15 — privée

- Guide de permutation adaptatif : segment vertical/diagonal ou courbe progressive, selon la géométrie des deux barres ; seuils, animation directionnelle et ancrages conservés.

## 1.1.4-dev.14 — privée

- Détection commune libre/occupé à partir des rectangles visibles, guide Bézier centré et validation identique au relâchement.

## 1.1.4-dev.13 — privée

- Permutation : approche élargie, calcul sur les rectangles réels, guide directionnel ancré aux barres et tooltip au-dessus du dock déplacé si possible.

## 1.1.4-dev.12 — privée

- Permutation : zone de dépôt basée aussi sur la barre occupée réelle, indication progressive et guide directionnel en tirets animés ; validation géométrique et slide conservés.

## 1.1.4-dev.11 — privée

- Permutation : zone de dépôt précise et validation des deux rectangles cibles avant affichage du tooltip ; allocation de largeur commune, respect de la zone DM et conservation des préférences.

## 1.1.4-dev.10 — privée

- Permutation : indication indépendante, suppression du cadre de focus souris et slide coordonné des deux barres avec interpolation des largeurs.

## 1.1.4-dev.9 — privée

- Barre URL : ancrage physique au point saisi pendant le déplacement, même quand sa largeur varie.
- Échange des deux coins supérieurs lorsque les deux barres sont déjà en haut, avec cible dédiée et animation. Les largeurs préférées restent intactes.
- Annulation du déplacement et comportement clavier conservés. Le bandeau DM est inchangé.

## 1.1.4-dev.8 — privée

- DM : double chevron SVG vers le bas, bouton d’épinglage au survol et zone logique anti-clignotement.

## 1.1.4-dev.7 — privée

- DM : punaise discrète au survol, déclencheur compact, slide du bandeau et transition de largeur URL identique au double-clic.

## 1.1.4-dev.6 — privée

- DM : état PHP publié après vérification, bandeau épinglable superposé et budgets de géométrie des barres.

## 1.1.4-dev.5 — 5 décembre 2026 (privée)

- DMMP : inventaire des onglets locaux HTML/HTM/PHP ouverts, dédoublonnage, recherche et filtres, regroupement par état.
- Création à la demande d’un aperçu manquant dans le DM courant ; contrôle de la cible et protections existantes conservés. Liste actualisée pendant son ouverture.

## 1.1.4-dev.4 — 5 décembre 2026 (privée)

- Cartes DMMP cliquables, fade up/down et cascade de 22 ms (délai plafonné).
- Titre dynamique de la page dans l’onglet DM et le message de sélection ; lien vers l’aperçu.

## 1.1.4-dev.3 — 5 décembre 2026 (privée)

- Notification locale dans le DM à l’origine de la demande d’aperçus.
- Demande de détachement en attente du focus, limitée à 1,5 s et à l’aperçu visible ; doublons ignorés.
- Liste d’aperçus intégrée au DM, cible courante en premier ; transfert de contrôleur et regroupement explicite des DM existants, sans fermer les sites.

## 1.1.4-dev.2 — 5 décembre 2026 (privée)

- Retrait des Options DM et de leurs commandes, du diagnostic, des deux raccourcis DM et de la restauration expérimentale automatique.
- Changer d’aperçu directement dans le bandeau : inclut les aperçus déjà détachés, révèle leur DM existant sans fermer les sessions ; transfert conservé pour un aperçu libre.
- Mémorisation automatique de la disposition et heartbeat conservés. Édition CSS temporaire, URL locale et Modifs inchangés.

## 1.1.4-dev.1 — 5 décembre 2026 (privée)

- Laboratoire DM : options repliables, état de connexion et page cible, profils persistants, plein espace, animations réduites, diagnostic FPS/RTT, reconnexion, transfert explicite d’aperçu et verrouillage, raccourcis et restauration opt-in.
- Aperçu CSS temporaire, navigation locale saisie manuellement et onglet Modifs raccordé à l’historique distant.
- Tests ciblés HTML/PHP et anti-flash ; parité avancée et validation native encore incomplètes.

## 1.1.3 — 4 décembre 2026

### Detached Mode V3 (expérimental)
- Interface originale de VWB exécutée dans une Webview indépendante ; aperçu du site associé dans une autre fenêtre ou un autre groupe de VS Code.
- Bouton SVG DM ON/OFF entre Source et Édition : ouverture directe sans confirmation, rattachement, infobulles courtes « Détacher VWB de [nom de la page] » / « Rattacher VWB à [nom de la page] », et raccourci pour retrouver l’aperçu.
- Interactions visuelles locales : poignées, animations, survols et infobulles, opacité, réduction/déploiement et bouton flottant.
- Sélection distante, recherche HTML, fil d’Ariane familial et explorateur des enfants ; modification CSS, zoom continu et navigation avec historiques reliés au site.
- Réduction des traitements redondants et des échanges pour le zoom et la sélection.
- Correctif de démarrage (5 décembre 2026) : lors des rechargements de l’aperçu en DM, l’interface source reste invisible et non interactive jusqu’à la confirmation du mode par la Webview parente.
- DM V2 conservé comme repli ; certaines opérations avancées restent disponibles uniquement en mode classique ou DM V2. Pas de parité exhaustive certifiée.

### Ergonomie commune
- Finition du bandeau responsive (5 décembre 2026) : largeur minimale de 560 px, commandes sur une rangée, recherche HTML et ligne familiale intercalées entre le type de fichier et les commandes dès que la place le permet. En DM V3, le libellé de sélection indique le nom du fichier de l’aperçu.
- Barres URL et Zoom déplaçables dans chacun des deux coins supérieurs libres, ou à leur position normale ; exclusion des emplacements occupés.
- Fondu des poignées à la sortie du survol et au dépôt validé, sans disparition anticipée pendant le glissement.
- Animations fade up / fade down des fenêtres Précédent, Suivant, Annuler et Rétablir.
- Correctifs de géométrie, de focus, du bouton d’opacité aux zooms élevés et de l’indicateur de chargement.

### Compatibilité et distribution
- Base : 1.1.3-dev.15 ; identifiant et réglages existants conservés, PHP toujours en bêta.
- Distribution directe par VSIX. Le DM V3 reste expérimental : voir README et SECURITE-ET-LIMITES.

## 1.1.2 — 4 décembre 2026

### PHP (bêta)
- Aperçu PHP local, détection de racines web `public`, serveur local existant et Docker Compose selon configuration.
- Inspection du HTML généré, édition CSS locale vérifiée, gestes de déplacement et redimensionnement, accès Source PHP/HTML et règle CSS, historique des écritures CSS.
- Prise en charge améliorée des formulaires, sessions, cookies, redirections locales et dialogues JavaScript ; protections conservées avec limites documentées.

### Interface et navigation
- Barre URL éditable, suggestions, historique, copie, rechargement et continuité visuelle lors des navigations.
- Barre Zoom améliorée : paliers, curseur, animations numériques et réinitialisation.
- Panneau redimensionnable en largeur et hauteur, poignée gauche à attraction visuelle progressive et disposition adaptative de l’en-tête.
- Barres détachables haut/bas, positions indépendantes mémorisées, poignées inversées et zones de dépôt animées. Largeur indépendante de l’URL haute et interpolation à l’approche d’une destination.
- Option « 100 % au survol » ; maintien pendant les gestes, rechargements et menus associés.
- Recherche CSS et DOM enrichies, explorateurs d’enfants, fil d’Ariane, restauration du défilement, favoris et organisation des catégories.

### Édition, historique et notifications
- Améliorations de la sélection, de l’édition HTML/CSS, de l’annulation/rétablissement et du suivi des sources.
- Tooltip Source multiligne, halo à la modification et stabilisation des tooltips de catégories.
- Notifications dédupliquées, empilées, promotion des cartes, compteur unique, mode agrandi et gestes plus sensibles. Explications contextualisées.

### Développement, animations et maintenance
- Laboratoire Développeur caché : 169 diagnostics, expériences interactives, audits et accès à code fixe. Les diagnostics et prototypes restent expérimentaux.
- Animations, easter eggs et crédits conservés. DevTools Chromium natifs conservés ; ancienne console JavaScript maison supprimée.
- Renforcement du récupérateur externe (validation DNS et redirections, limites de durée et taille), filtrage de certains fichiers locaux sensibles, nettoyage ciblé du code et de la documentation. Voir les limites de sécurité.

## 1.1.1
Version publique stable précédente. L’historique détaillé des développements intermédiaires est conservé dans les sources complètes.
