# Visual Web Builder — 1.1.2-dev.6

## Correctifs ciblés

- Échap HTML/PHP : dissociation de la désélection et du survol valide ; conservation du tooltip et des pointillés sans mouvement et sans redémarrage de l’animation. Les autres motifs de désélection conservent leur nettoyage.
- macOS local : contrôle complémentaire de la position réelle du curseur via AppKit (`NSEvent.mouseLocation`, processus système `osascript`, 10 mesures/s). Comparaison avec la géométrie de l’aperçu issue des événements souris, après concordance des repères. Deux mesures hors cadre déclenchent le nettoyage du survol seul ; aucune expiration d’immobilité. Les signaux DOM/Webview historiques restent actifs. En cas de repères non concordants ou d’échec du processus natif, retour aux signaux existants pour éviter les disparitions injustifiées. Aucun enregistrement de coordonnées, aucune transmission réseau. Arrêt du processus lors de fermeture, inactivation ou après fin du survol (2 s de garde pour éviter les redémarrages rapprochés). Le réglage `visualWebBuilderDev.macNativeHoverExit` permet de désactiver la détection (recharger VWB). Non activée sur Windows/Linux ni en environnement VS Code distant.
- Pas de changement volontaire de l’arborescence, du CSS de VWB, des animations du titre ni de l’écriture CSS/PHP.

## Tests et limites

- 12 suites Node.js réussies, dont tests de géométrie native simulée (immobilité, sorties, coordonnées négatives, réinitialisation, entrées invalides). Les 11 suites historiques ont réussi avant le dernier ajustement mineur de robustesse et de journalisation du moniteur ; test géométrique relancé après cet ajustement.
- Chromium : quatre cas HTML/PHP × 720/1350 px réussis, avec Échap sur même/autre cible, continuité de l’animation, immobilité >5 s, message hôte simulant une sortie native, réentrée et vraie sortie d’iframe.
- Compilation et syntaxe du bundle vérifiées. **Le processus AppKit réel, les événements VS Code/Electron, les écrans multiples et les repères Retina/macOS n’ont pas été testés sur Mac.** La correction native est expérimentale ; en particulier, elle ne peut pas confirmer une sortie tant que les repères ne concordent pas. Une validation réelle est indispensable avant de déclarer ce bug résolu.
- 1.1.1 STABLE inchangée. DEV.5 disponible pour retour arrière.

## 1.1.2-dev.5 — Survol persistant, arborescence animée, informations multilignes

- Retrait de l’expiration automatique de survol (4,5 s ou 1,5 s sans focus). Les pointillés restent présents lorsque le pointeur est immobile. Sorties de document/iframe, messages de l’hôte, changement de visibilité, perte de focus et invalidation géométrique continuent à nettoyer le survol sans désélectionner la cible. Ajout de signaux souris/pointeur complémentaires côté Webview.
- Explorateur HTML : développement et réduction animés en hauteur et opacité sur 220 ms ; les lignes sortantes sont inertes et exclues de la navigation clavier. État de branches et recherche de DEV.4 conservés ; respect de prefers-reduced-motion.
- Retour à la ligne des noms et détails de l’explorateur, des lignes enfants, du titre de leur panneau et du fil d’Ariane ; hauteur variable, défilement vertical si nécessaire. Suppression des limites de longueur des extraits de texte dans ces menus. Les infobulles restent limitées à la hauteur de la fenêtre.
- Tests : 11 suites Node.js, compilation et syntaxe ; test DEV.4 arbre/Échap réussi HTML/PHP aux deux tailles ; nouveau test Chromium avec iframe réelle à 720/1350 px dans les deux modes : immobilité >5 s, sortie réelle sans clic, retour, message hôte simulé, perte de focus, animation et retours à la ligne. Les tests de notification historiques sont adaptés à la nouvelle règle de survol (suite complète non réexécutée). Le petit ajustement CSS final du chevron a été recompilé mais non retesté en navigateur.
- Limite : validation native dans VS Code/macOS/Windows et Docker Desktop à faire. Si Electron ne transmet absolument aucun événement de sortie ou de perte de focus, le code ne peut pas savoir où se trouve le curseur hors Webview ; aucun délai arbitraire n’est réintroduit. Aucun changement de logique d’écriture CSS/PHP ni du titre animé ; STABLE 1.1.1 intacte.

## 1.1.2-dev.4 — Échap PHP, interface CSS simplifiée et explorateur hiérarchique (1 décembre 2026)

- Échap en inspection PHP désélectionne la cible comme en HTML, sans activer les raccourcis de modification HTML. Les champs CSS restent visibles mais inactifs sans cible. Les menus et contrôles de saisie gardent leurs propres raccourcis.
- Suppression du panneau de sélection de règle/propriété/valeur et du bandeau de lecture seule PHP. La règle locale active est vérifiée automatiquement côté serveur ; les champs CSS habituels l’éditent. Source ouvre cette règle et son infobulle précise le sélecteur et le nombre de correspondances si partagé. Les règles partagées peuvent affecter d’autres pages. Les protections PHP, HTML généré, sécurité, gestes et historique restent actives.
- La sélection manuelle d’une autre règle n’est plus disponible. Si aucune règle n’existe, un bouton explicite de création reste disponible uniquement lorsqu’une seule feuille locale et un sélecteur simple unique sur la page peuvent être identifiés ; sinon modifier le CSS source dans VS Code. Pas de création implicite.
- Explorateur HTML : hiérarchie DOM indentée, chevrons indépendants, branches imbriquées repliables, état mémorisé sur la page, filtre avec ancêtres contextuels et restauration des branches au retrait du filtre. La recherche clavier cible d’abord un résultat effectif. Survol et sélection conservés. Indentation visuelle plafonnée à 16 niveaux ; la structure logique reste complète. Le catalogue reste celui des éléments inspectables, pas des nœuds de script ou invisibles.
- Tests ciblés Chromium HTML/PHP (720 et 1350 px), parité 449 propriétés / 12 catégories, Échap souris/clavier après sélection explorateur, écriture CSS PHP avec serveur réel (transport CSSOM simulé), gestes, Undo/Redo, historique et actualisation ; 11 suites Node.js. Pas de validation VS Code native macOS/Windows ni Docker Desktop réel ; pas de campagne exhaustive des 59 animations (inchangées).

## 1.1.2-dev.3 — Parité des propriétés CSS PHP/HTML (1 décembre 2026)

- En PHP, Édition ON : toutes les catégories CSS affichent leurs propriétés même sans sélection, comme en HTML. Les champs et !important restent inactifs avec le motif de sélection habituel ; les favoris restent utilisables. Aucune règle CSS n’est créée ni modifiée sans sélection et règle locale vérifiée.
- Après désélection, le panneau revient à ces champs inactifs. Le mode lecture, les onglets HTML/Avancé protégés, l’historique PHP et l’inspecteur externe gardent leur fonctionnement précédent.
- Les 59 animations du titre, le Power Outage étendu et le reste du code hors correctif sont conservés. Version DEV privée ; STABLE 1.1.1 inchangée.
- Validation : 11/11 suites Node.js, comparaison Chromium à 720/1350 px de 449 entrées réparties dans 12 catégories CSS (HTML/PHP), favoris, sélection/désélection, mode lecture et isolation de l’inspecteur externe ; test PHP avec serveur réel, édition CSS, création de règle, redimensionnement, déplacement, Undo et protections. VS Code natif/macOS et Docker Desktop réel non testés ; pas de nouvelle campagne exhaustive des animations.

## DEV.2 — Power Outage étendu (1 décembre 2026)

- La famille Power Outage conserve la panne historique et comporte désormais des variantes localisées (1 à 5 lettres), par mot (un ou deux), globales courtes, globales à rétablissement progressif et dramatiques. Pondérations respectives : 35 %, 25 %, 20 %, 12 %, 8 %.
- Faux contacts, coupure franche, baisse de tension, clignotements avant coupure, extinction en chaîne et panne historique. Impulsions nouvelles de 45–105 ms en rythme rapide ou 150–330 ms en rythme lent, espacées d'au moins 350 ms entre départs ; rythme mixte possible. Extinction franche en 1 ms, retour instantané ou fondu, simultané, par mot, en chaîne ou aléatoire. Le logo accompagne les pannes globales. Pas de flash blanc ajouté.
- Les 58 autres familles, la cadence autonome (premier départ 1,5–3 s, pauses 4–28 s), la préférence de réduction des mouvements et la largeur du titre restent inchangées. Aucun autre contrôle modifié.
- Validation : 11 suites Node.js, les 59 familles Chromium, 440 déclenchements Power Outage réels via WAAPI à 720/1350 px avec vérification des keyframes et de l'opacité, des zones affectées, des modes, des vitesses, des rétablissements et de la géométrie. Démarrage en temps réel et récupération d'une animation bloquée vérifiés. VS Code natif/macOS non testé ; pas d'audit complet des autres fonctionnalités dans ce correctif ciblé.

## 1.1.2-dev.2 — édition CSS locale sur PHP (24 novembre 2026)

- Panneau de sélection explicite des règles CSS correspondantes au rendu PHP, propriétés et valeurs source, application sur fichier .css local et actualisation des styles.
- Indication du nombre d’éléments correspondants ; une règle partagée peut affecter d’autres pages. Règles conditionnelles identifiables prises en charge.
- Historique de session, Undo/Redo et refus si le fichier ne correspond plus à l’état attendu ; aucun changement PHP/HTML, pas de gestes directs en PHP.
- Routes CSS dédiées, contrôle du chemin réel, du jeton, de l’empreinte du fichier et des documents non enregistrés. Règles ambiguës et CSS complexe protégés.
- Tests : sept suites Node.js, PHP réel, Chromium avec relais CSS/HTTP hors VS Code. Validation native à faire.
- V1.1.1 STABLE et DEV.1 inchangées.

## 1.1.1-dev.9 — 4 novembre 2026
- Restauration d’un glissement léger (10 px) et d’un fondu (220 ms) lors de l’affichage des options après un changement réel de catégorie ; direction adaptée à l’ordre actuel des boutons.
- Le cadre de sélection mobile de la DEV.8 est conservé à l’identique (290 ms) : les deux animations sont simultanées et indépendantes.
- Pas d’animation sur les simples modifications/rafraîchissements des champs ; clics rapides gérés, option `prefers-reduced-motion` respectée.
- V1.1.0 STABLE intacte.

## 1.1.1-dev.8 — 4 novembre 2026
- Nouvelle version basée à l’identique sur la 1.1.1-dev.7 corrigée : glissement du cadre de sélection entre les boutons des catégories CSS (sans animation du panneau des options).
- Changement du numéro de version et des métadonnées de distribution uniquement, aucune modification de la logique fonctionnelle.
- La V1.1.0 STABLE reste intacte.

## 1.1.1-dev.7 — 4 novembre 2026

- Poignée de hauteur : tooltip stabilisé pendant l'appui, le déplacement et le relâchement sur la poignée. Correction de la détection du pointeur à travers le Shadow DOM (évite le flash instantané).
- Menu contextuel des catégories : centrage des titres de sections, du libellé de catégorie et des textes d'action, sans bouger les icônes de gauche ni le compteur de position.
- Fermeture du menu : sortie animée fade-down de 170 ms, contenu conservé jusqu'à la fin du fondu ; réouverture rapide sans animation résiduelle.
- Navigation entre les catégories : glissement horizontal directionnel sur 260 ms, léger fondu, annulation propre lors des clics rapides ; compatibilité `prefers-reduced-motion`.
- Régressions Chromium sur les interactions, en complément des cinq suites Node.js existantes.

## V1.1.1-dev.6 — 3 novembre 2026
- Menus contextuels réorganisés, BODY protégé, actions redondantes retirées.
- Tooltips de catégories centrés avec fade montée/descente.
- Transition visuelle en entrant/sortant de la sécurité responsive.
- Correction du toast de copie du sélecteur CSS dans les menus contextuels.
- Menu de catégories harmonisé avec les menus VWB.

# V1.1.0-dev.56 — Synchronisation du zoom racine sans flash (T064)

- En DEV.55, la compensation du `zoom` CSS sur `<html>` attendait un `requestAnimationFrame` après les mutations des styles : lors d’un commentaire/décommentaire, la page pouvait s’afficher une frame avec le nouveau zoom et VWB avec l’ancien facteur compensatoire.
- La compensation s’exécute maintenant immédiatement lors des mutations de `<style>`, `<link>` et des attributs du document racine, avant le prochain rendu.
- Un `ResizeObserver` sur `<html>` traite aussi les changements CSSOM et les feuilles externes sans patcher les méthodes natives du site.
- Conservation de la surveillance de secours à faible fréquence, du top layer, du Shadow DOM et des huit autres corrections d’isolation CSS.
- Aucune modification aux commandes, docks, menus, catégories ou raccourcis.

# V1.1.0-dev.55 — Isolation graphique globale (tests T064/065/067/078/108–112)

- Hôte Shadow DOM dans le top layer non modal (`popover=manual`), hors des transformations et compositions des ancêtres.
- Neutralisation sur l’hôte seulement des styles hostiles : transformations, filtres, backdrop-filter, mix-blend-mode, opacité ; la page HTML conserve son propre CSS.
- Compensation du zoom CSS de `<html>` sur l’hôte, synchronisée aux changements de styles (MutationObserver + surveillance CSSOM).
- Récupération de l’hôte après son éventuelle suppression et réactivation de son top layer.
- À confirmer dans VS Code macOS et Windows avant publication stable : top layer, focus, modales et interactions.

## 1.1.0-dev.54 — Sécurité compacte Zoom/URL (2026-11-02)

- Remplace le pseudo-élément rouge `::after`, qui n'encadrait qu'une partie du bouton compact, par une animation de `box-shadow` directement sur le bouton (`600 ms`), suivant son vrai `border-radius` et sa taille sans altérer le layout.
- En cas de tentative de déploiement impossible, le tooltip affiche seulement « Espace insuffisant », sans texte long coupé par le bord de la fenêtre.
- Aucun changement à l'état manuel des docks, à la sécurité responsive, aux tooltips ordinaires, à l'isolation CSS, au menu contextuel ni aux raccourcis.

## 1.1.0-dev.53 — Menu contextuel neutre (2026-11-02)

- Quand l'édition est désactivée ou que la sécurité responsive impose le menu minimal, l'en-tête affiche désormais « Commandes générales » au lieu du nom HTML et du sélecteur de l'élément sous la souris.
- Dans ces deux cas, le clic droit ne sélectionne plus implicitement l'élément sous le pointeur. Le contexte complet en Édition ON, hors sécurité, reste inchangé.
- Aucune modification des barres Zoom/URL, du centrage des catégories, des raccourcis, ni des mécanismes DevTools.

## 1.1.0-dev.52 — Catégories centrées et géométrie responsive (2026-11-02)

- Les catégories CSS sont **centrées horizontalement** si tous les boutons tiennent dans la largeur disponible ; sinon **alignées à gauche avec scroll horizontal**. Mesure par ResizeObserver et recalcul après glisser-déposer, sans altérer l'ordre sauvegardé ni les animations de réorganisation.
- En disposition Zoom/URL empilée, la barre URL est désormais **ancrée sur le bord droit** : ses changements de largeur ne déplacent plus le bouton compact. Les recalculs liés à la taille du viewport neutralisent uniquement la transition de largeur, sans désactiver les animations de clic normales ni le fondu de sécurité.
- Si la fenêtre est trop étroite **ou** trop basse pour éditer, le menu de clic droit devient le **menu minimal du mode Édition OFF**, y compris sur l'écran de garde. Le mode Édition enregistré ne change pas.
- Aucun changement aux raccourcis macOS, au nettoyage des logs, au reload sans flash et au mécanisme de DevTools de DEV.51.

## 1.1.0-dev.51 — DevTools et cycle de vie de l’extension (2026-11-02)

- La commande **VWB : Recharger uniquement l’aperçu (sans fermer DevTools)** est maintenant disponible dans la palette de commandes VS Code. `vwbReloadPreview()` est aussi disponible dans la console Chromium lorsque le contexte VWB ou iframe active est sélectionné : ce rechargement sûr préserve la fenêtre DevTools et emprunte la file de rechargement validée en DEV.50.
- Lors d'un arrêt normal de l'extension, chaque flux SSE actif reçoit **`vwb-shutdown`** avant la fermeture HTTP. Le client ferme EventSource et ses tentatives de reconnexion.
- Correction d’une source concrète de tentatives réseau persistantes : le minuteur de secours de 7 secondes pouvait réactiver le polling après un signal `extension-restarting`, malgré un `stream.close()` déjà exécuté. Il est désormais définitivement neutralisé à l’arrêt.
- En cas de coupure brutale ne permettant pas le signal d’arrêt, la reconnexion SSE s’arrête après deux erreurs suivant une connexion établie ; VWB indique la nécessité de récupérer l’aperçu.
- Le serveur laisse une courte fenêtre aux réponses SSE avant de fermer les connexions récalcitrantes et conserve un arrêt borné. Pas de changement aux docks, focus, raccourcis macOS, animations et isolation CSS.
- Limite native : le rechargement **du workbench VS Code depuis ses DevTools globaux** peut toujours fermer cette fenêtre. L'extension ne peut pas intercepter la commande dans les DevTools natifs ; utiliser le rechargement sûr pour ne rafraîchir que l'aperçu.

## 1.1.0-dev.50 — Reload clavier en rafale et focus robuste (2026-11-02)

- Les Cmd/Ctrl+R appuyés pendant une actualisation ne sont plus silencieusement perdus : VWB conserve **une demande supplémentaire** et l’exécute après le remplacement atomique de l’iframe. Une rafale très longue est regroupée pour ne pas saturer le serveur ni superposer des aperçus.
- Le bouton Recharger et les raccourcis dans la page passent tous les deux par cette demande différée. Le document Webview parent dispose d’un chemin direct et ne dépend plus d’un `postMessage` vers une iframe qui peut déjà avoir disparu.
- Le focus clavier est transféré à la nouvelle iframe **avant** la suppression de l’ancienne lorsque l’aperçu avait le focus, et n'est pas volé si l’utilisateur travaille dans un champ du parent ou une autre application.
- Les derniers messages clavier envoyés par l’ancienne iframe peuvent encore être reçus brièvement après son retrait, afin de ne pas perdre une frappe à la frontière du swap.
- Les champs éditables conservent leur comportement natif. Les touches auto-répétées peuvent demander un rechargement, mais une seule requête supplémentaire est gardée à la fois.
- Aucun changement dans l’isolation CSS, les barres responsive, les tooltips, l'option d'effacement de console ni le presse-papiers macOS.
- Tests Chromium avec iframe lente simulée : trois Cmd+R rapprochés -> chargement en cours + un deuxième à la suite ; nouvel Cmd+R après swap ; relais depuis la Webview parente ; priorité d'un input ; aucun pageerror. Nécessite confirmation dans VS Code macOS réel.

## 1.1.0-dev.49 — Raccourci de rechargement et focus (2026-11-02)

- Corrige la perte de focus après un rechargement **Cmd+R / Ctrl+R** : le système « seamless reload » mémorise si l'iframe de prévisualisation détenait le focus clavier, puis le transfère à la nouvelle iframe après son remplacement atomique.
- Ajoute un relais du raccourci dans la **Webview parente** : si Chromium laisse le focus dans le document parent après un remplacement, Cmd/Ctrl+R déclenche le mécanisme normal de rechargement au lieu d'être perdu.
- Pas de récupération forcée du focus lorsqu'un rechargement se produit en arrière-plan ou que l'utilisateur est passé vers un champ de saisie, les DevTools ou l'éditeur.
- Le relais ignore les champs, les modales de réparation, les combinaisons alt/shift et l'auto-répétition ; un seul reload peut être en préparation à la fois.
- Conserve les correctifs DEV.48 : docks responsive, Shadow DOM, nettoyage console en début de reload, presse-papiers macOS et barre VWB masquée persistante.
- Tests Chromium simulés : 3 Cmd+R de suite sans clic, reprise du raccourci depuis la Webview parente, non-interception dans input Édition OFF et conservation du focus d'un champ externe pendant un reload de fond. Tests dans VS Code macOS réels toujours nécessaires.

## 1.1.0-dev.48 — Docks URL/Zoom adaptatifs

- Docks URL et Zoom côte à côte quand la largeur le permet, puis empilement URL au-dessus du Zoom en fenêtre étroite.
- À largeur excessive­ment réduite : les deux docks deviennent automatiquement des boutons compacts, sans altérer les préférences manuelles enregistrées.
- Une tentative de déploiement pendant la sécurité affiche le même flash rouge discret que le reset Zoom déjà à 100 %, sans ouvrir la barre.
- Entrée et sortie du mode compact de sécurité avec un fondu court ; seuils d'hystérésis pour éviter les oscillations au redimensionnement.
- Les docks restent accessibles lorsque VWB présente le message de fenêtre étroite, contrairement aux versions précédentes.
- Conserve les correctifs DEV.47 du reload et de la console.

## V1.1.0-dev.47 — Reload, console et stabilité visuelle (2026-11-02)

- Effacement des DevTools Chromium **au début du reload**, AVANT les logs de la nouvelle page. Suppression des nettoyages tardifs sur `ready`, événement `load` de l’iframe et après la permutation des iframes. Les logs du nouveau JavaScript restent visibles. Aucun délai de limitation entre les reloads.
- Préchargement et remplacement « seamless » désormais utilisés aussi en **mode Édition ON**, pas seulement OFF : les anciens docks Zoom/URL restent visibles pendant la construction du nouvel aperçu.
- `ready` émis seulement après hydratation/positionnement du Shadow DOM puis cycles de rendu supplémentaires, pour ne plus révéler un aperçu aux docks non stabilisés.
- Préparation du calque iframe hors écran visuel via opacité quasi nulle et absence de transitions pendant le remplacement ; comportement des docks et tooltips inchangé.
- Aucun changement du réglage utilisateur `clearDevToolsConsoleOnReload`, des raccourcis, du presse-papiers ou du panneau masqué.

## 1.1.0-dev.46 — 2 novembre 2026

- **Console Chromium** : retrait du délai de blocage de 800 ms entre effacements ; nettoyage à chaque demande de rechargement, même rapide, puis après validation du nouvel aperçu. Le réglage désactivé est respecté.
- **Reload visuel** : basculement sans fondu entre deux iframes déjà prêtes, afin d’empêcher la superposition et le clignotement des docks Zoom / URL pendant les sauvegardes.
- **Panneau masqué** : état explicite persisté dans le stockage du projet et appliqué dès la première création du DOM. Un reload ou une modification de fichier ne doit plus réafficher le panneau sans action de l'utilisateur.
- **Bulle VWB** : tooltip dédié « Afficher Visual Web Builder », ancré au bouton flottant ; aucun déplacement, réduction ou redimensionnement au survol. Déplacement par glisser-déposer et clic pour afficher conservés.
- Les correctifs DEV.45, le Shadow DOM et les raccourcis macOS sont conservés.

## V1.1.0-dev.45 — Régressions DEV.44 (2 novembre 2026)

- **DevTools Chromium** : retour au déclencheur macOS confirmé en DEV.43 (`workbench.action.toggleDevTools`). La commande interne dédiée aux Webviews pouvait être reconnue mais ne pas ouvrir de fenêtre visible. Le rechargement du workbench depuis les DevTools reste une limite de VS Code.
- **Zoom et URL** : les tooltips des boutons compact/développé reprennent l'écart historique de **7 px au-dessus du bouton**. Ancre verticale commune aux deux états conservée pour éviter l'oscillation lors du clic sans déplacer la souris.
- **Chargement** : la capsule « VWB ~35% » et « Prêt 100% » gardent une largeur et une hauteur identiques ; le détail de chaque étape et les avertissements restent disponibles dans son tooltip au survol.
- Aucun changement sur Shadow DOM, raccourcis macOS, logs effacés au reload, ni animations des docks.

## V1.1.0-dev.44 — Stabilité des docks / DevTools (2026-11-02)

- Les docks URL et Zoom restent invisibles et sans transition jusqu’à la fin de leur positionnement initial, puis apparaissent dans leur état mémorisé.
- La largeur du Zoom compact est fixe (70 px), sans mesure instable lors des reloads.
- Le dock URL réserve l’espace cible du Zoom au lieu de suivre sa largeur animée frame par frame dans les petites fenêtres.
- Les tooltips des boutons d’ouverture/réduction s’ancrent sur la boîte de leur dock et ne suivent plus les variations subpixel de la transition.
- Le texte « Clique un élément » est typographié dès son premier rendu ; plus de remplacement visuel retardé.
- Priorité aux outils de développement dédiés aux Webviews lorsque VS Code fournit leur commande ; repli sur les outils partagés.
- Limite : une commande native de rechargement du **workbench VS Code entier** reste hors de portée de la Webview : elle peut fermer les DevTools natifs. Utiliser le bouton Recharger de VWB ou la commande Développeur : Recharger les Webviews.

## 1.1.0-dev.43 (2026-11-02) — Rechargements, DevTools et docks

- Docks Zoom et URL : les classes `compact` sont appliquées avant le premier montage dans le Shadow DOM, évitant le flash d’état développé au rechargement. Les actions du panneau sont limitées à leur zone et défilables si l’espace manque.
- Console Chromium : sur un reload initié par VWB (y compris iframe), `console.clear()` est envoyé depuis la Webview parente ; option configurable `clearDevToolsConsoleOnReload`, activée par défaut. VWB ne change pas `Preserve log` de DevTools et ne prétend pas contrôler sa fenêtre.
- Webview/DevTools : auto-récupération unique après perte de l’interface iframe, sans boucle ; ping Extension Host, avertissement de connexion temporairement perdue et retrait de l’avertissement lors du retour. À la désactivation de l’extension, avertissement préventif à la Webview, arrêt du flux SSE côté iframe, fermeture de toutes les connexions serveur pour ne pas bloquer le redémarrage. Conservation du serializer existant après reload de fenêtre VS Code.
- Ne pas fermer automatiquement les DevTools : l’API publique de VS Code ne permet pas de connaître avec certitude leur état ouvert/fermé, et une bascule aveugle pourrait les ouvrir.
- Tests Chromium simulés et vérifications statiques ; validation dans VS Code macOS requise.

## 1.1.0-dev.42 (2026-11-02) — Animation URL / tooltip du dock Zoom

- Barre d’URL : transitions d’ouverture et de réduction alignées sur la barre de zoom (largeur 250 ms, fondus et déplacement/échelle) avec animation miroir du côté gauche ; suppression du basculement instantané `display:none`.
- Tooltips des boutons de réduction/déploiement : point d’ancrage stable au bord fixe des docks, commun au survol ordinaire et au clic ; recalcul de la position avec le nouveau texte immédiatement après bascule et pendant la transition.
- Conservation de l’infobulle visible sous un pointeur immobile après le clic, sans besoin de quitter puis revenir sur le bouton.
- DEV.41 Shadow DOM, DEV.40 presse-papiers macOS, Flex/Grid, favoris, et autres fonctions inchangés.

## V1.1.0-dev.41 — Isolation du chrome VWB (phase 1)

- Le panneau, les docks, les fenêtres flottantes, les menus et les tooltips sont montés dans un Shadow DOM ouvert dédié. Les CSS du site ne traversent plus vers ces contrôles.
- Un hôte de balise distincte avec réinitialisation explicite limite les conflits de sélecteurs structurels (`html > div`) et de propriétés héritées.
- Les styles d’édition de la page (`body` zoom, sélection et animations de geste) restent dans le document réel.
- La gestion des événements `composedPath()`, les recherches d’identifiants UI et la restauration des composants ont été adaptées.
- Les classes d’état portées par `html` sont reflétées sur l’hôte isolé pour préserver l’affichage étroit et les curseurs.
- Les correctifs clavier et presse-papiers macOS de DEV.39/DEV.40 restent présents.
- Limites : l’hôte reste dans le document (des règles extrêmement agressives sur `html`, le top layer et les animations du navigateur exigent encore une protection particulière).

## V1.1.0-dev.40 — Presse-papiers macOS / Webview iframe

- Contournement ciblé du problème VS Code #129178 : Command+A/C/V/X dans les champs éditables d’une iframe imbriquée sur macOS.
- Sélection/copie de texte en mode Édition OFF ; interdiction d’assimiler les raccourcis au couper/coller de nœuds HTML.
- `execCommand` sur le document ayant le focus ; à défaut, copie via VS Code et collage sécurisé par permission navigateur ou consentement explicite via l’hôte.
- Garde du focus, restauration des sélections et fallback d’insertion de texte avec événement input.
- Aucun accès silencieux au presse-papiers par les scripts de pages inspectées.
- Raccourcis existants Delete/Undo/Redo/Zoom préservés.

## V1.1.0-dev.39 — Correctifs dock et clavier

- Correction du crash de `dockTipLabel` lorsque le curseur traverse une zone vide après zoom ou repli du dock.
- Préservation du survol épinglé et repli propre des tooltips si la cible disparaît.
- Raccourcis VWB (historique, suppression, navigation, zoom, rechargement) limités à la surface de page et non aux champs éditables ou à l’interface VWB.
- Sélection, copie, coupe, collage et annulation natifs conservés dans les champs du site en mode Édition OFF et dans les contrôles VWB.
- Les DevTools Chromium natifs conservent leur propre focus ; les raccourcis ne sont pas transférés automatiquement à la page.

## V1.1.0-dev.38 — Synchronisation Flex/Grid et application CSS

- Le bandeau Flex/Grid se met à jour après un changement de `display` sans changer d’onglet.
- Les propriétés conditionnelles se déverrouillent immédiatement lorsque `display: flex/grid` est prévisualisé, puis suivent la valeur calculée réelle après enregistrement.
- Si le CSS est enregistré mais que le navigateur calcule une autre valeur, VWB montre un avertissement précis au lieu d’annoncer une application réussie.
- Le reste de la DEV.37 est conservé.

## V1.1.0-dev.37 — Zoom reset simplifié

- Le tooltip du bouton de pourcentage indique toujours « Zoom actuel : N % » et se met à jour automatiquement.
- Un double-clic lorsque le zoom est déjà à 100 % déclenche uniquement un signal rouge discret sur la bordure et le fond du bouton, avec fondu entrant 300 ms et sortant 300 ms. Aucun nouveau texte, toast ou alerte.
- Un clic simple à 100 % ne déclenche rien, le bouton reste actif.
- Le double-clic de remise à 100 % depuis un autre niveau et toutes les corrections CSS/HTML de la DEV.36 sont préservés.

## V1.1.0-dev.36 — Infobulles et réinitialisation du zoom

- Le tooltip des propriétés CSS précise « État : inactif » et la raison (aucun élément sélectionné, propriété non applicable, etc.). Les pointillés et le grisement existants sont conservés.
- Les descriptions CSS/HTML gardent les retours à la ligne dans leur tooltip.
- Le bouton de zoom « 100 % » reste actif visuellement ; son tooltip standard indique « Zoom actuel : 100 % ».
- Au double-clic à 100 %, le même tooltip explique qu’il faut modifier le zoom avant de le réinitialiser, sans notification supplémentaire ni action de zoom.
- Hors de 100 %, la confirmation de réinitialisation, les limites et tous les autres contrôles de zoom restent inchangés.

## V1.1.0-dev.35 — Protection des styles VWB

- Empêche les règles globales du site visité, notamment `button { text-transform: uppercase; }`, de transformer les libellés des catégories, des boutons, des fenêtres flottantes et des menus VWB.
- Stabilise les propriétés des contrôles (`font`, `corner-shape`, `transition`) et la graisse des labels.
- Maintient le modèle de boîte et les focus visibles des panneaux et fenêtres flottantes de VWB.
- CSS du site HTML inspecté laissé intact. Pas de refonte du DOM VWB ni des outils d'édition.
- Note technique : ces protections couvrent les styles globaux ordinaires ; une séparation absolue contre tout CSS tiers hostile, y compris des sélecteurs `!important` arbitraires, demanderait de migrer toute l'interface vers Shadow DOM.

## V1.1.0-dev.34 — Harmonisation des intitulés VWB

- Correction de la casse des intitulés CSS introduits en DEV.33 (Title Case anglais remplacé par la casse de phrase historique de VWB).
- Aucun changement des identifiants de propriétés CSS, de leurs valeurs, des menus, de la logique de modification ou de la recherche.
- Conservation des sigles techniques et des axes X/Y dans les intitulés.
- Fonctionnalités DEV.33 et précédentes inchangées.

## V1.1.0-dev.33 — CSS/HTML complet et contrôles VWB

- Historique Undo/Redo lié à l'état réel du serveur, y compris après ON/OFF.
- Recherche disponible en mode édition OFF, sans activation des options et avec une infobulle explicative.
- Barre d'adresse locale : véritable chemin `file:///` du document.
- Large extension des propriétés CSS par catégories et attributs HTML manquants.
- Tooltip au survol du nom d'une propriété CSS ou d'un attribut HTML : syntaxe source exacte.

## 1.1.0-dev.32 — Nettoyage Éléments et maintien Favoris (28 octobre 2026)

- Retrait complet de la catégorie « Éléments » et du catalogue de nouvelles balises (interface, scripts, styles et fonction d'insertion serveur). La catégorie d'inspection/édition « HTML » reste intacte.
- L'ordre des catégories précédemment sauvegardé est automatiquement filtré sans réinitialiser l'ordre des catégories restantes.
- Étoile de l'onglet Favoris : fondu jaune entrant 400 ms, maintien 200 ms, fondu sortant 400 ms (1 000 ms). Aucun effet lors du retrait d'un favori ; un nouvel ajout relance l'animation.
- Le logo SVG du titre VWB et toutes les fonctionnalités d'inspection/édition existantes sont conservés.

## 1.1.0-dev.31 — Identité SVG et feedback Favoris (28 octobre 2026)

- Ajout d’un logo SVG inline à gauche du titre « Visual Web Builder » : cadre de sélection, code et coins d’inspection, net en petite taille.
- Le logo et le titre partagent le même changement aléatoire de couleur à chaque nouveau survol ; retour à la couleur d'origine en quittant le titre.
- Lors de l’ajout d’une propriété aux Favoris CSS, étoile de la catégorie Favoris jaune en fondu entrant 400 ms puis sortant 400 ms ; animation relancée proprement en cas d’ajouts rapides.
- Aucun effet déclenché par le retrait d’un favori ; ordre, persistance et écriture CSS inchangés.
- Aucune suppression des fonctionnalités DEV.30 ; autres outils et réglages préservés.

## 1.1.0-dev.30 — Catégorie « Éléments » (28 octobre 2026)

- Promotion de la DEV.29 révisée vers DEV.30 pour installation comme mise à jour dans VS Code.
- La catégorie **Éléments** et son icône + sont intégrées à la barre native des catégories ; aucun bouton « + HTML » ni fenêtre flottante.
- Catalogue HTML, insertion source, Undo/Redo, gestes de glisser-déposer et correctifs de zoom inchangés par rapport à la DEV.29 révisée.
- Aucune modification fonctionnelle : uniquement incrément du numéro de version et métadonnées de livraison.

## 1.1.0-dev.29 — Catégorie « Éléments » (révision du 28 octobre 2026)

- Le catalogue HTML est directement intégré à une catégorie **Éléments**, avec icône plus dans un carré, à proximité de la catégorie HTML existante.
- Catégorie compacte pour préserver la place dans la barre horizontale déjà défilante, sans toucher aux timings ni aux animations de réorganisation.
- Les familles, la recherche et les choix de balises sont accessibles dans le panneau VWB, pas une fenêtre flottante et pas un bouton + HTML dans l'en-tête.
- Le double-clic, le glisser-déposer et Échap conservent les validations du fichier source et Undo/Redo.
- Renommage rétrocompatible de l'ancien libellé provisoire « Ajouter HTML » dans les préférences d'ordre des catégories.

## 1.1.0-dev.29 révisée — Catalogue intégré aux catégories (28 octobre 2026)

- Suppression du bouton « + HTML » et de sa fenêtre flottante.
- Nouvelle catégorie native « Ajouter HTML », positionnée juste après la catégorie HTML existante ; compatible avec l’ordre personnalisable des catégories.
- Choix des familles, recherche, sélection des balises et insertion directement dans le panneau des champs VWB, sans fenêtre distincte.
- Double-clic et glisser-déposer conservent la validation serveur, la modification de la source et Undo/Redo de DEV.29.
- Zoom, Favoris CSS, scroll indépendant et corrections précédentes conservés.

## 1.1.0-dev.29 — Catalogue HTML et ergonomie du zoom

- Catalogue HTML par familles, recherche et sélection au clic ; insertion dans le fichier source par double-clic ou dépôt sur un élément source.
- Prévisualisation du placement et annulation (Échap ou retour au catalogue). Les modifications utilisent l’historique VWB pour Undo/Redo.
- Contrôle serveur des balises, du parent, du chemin DOM et de la signature du fichier ; aucun HTML arbitraire envoyé par le navigateur n’est écrit.
- Tooltips Zoom +/− persistants au clic ; messages actualisés aux limites ; reset grisé à 100 % avec explication, sinon double-clic pour revenir à 100 % sans afficher la valeur dans le tooltip.
- Tous les réglages et composants de la DEV.28 restent présents.

## 1.1.0-dev.28

- Correctif supplémentaire : molette sur VWB → défilement de VWB uniquement, y compris sur sa barre supérieure et en fin de liste. Molette sur la page HTML → défilement de la page uniquement. Les panneaux flottants et le réglage numérique à la molette restent indépendants.
- Ctrl/Cmd + molette sur la page HTML : zoom par pas de 10 % au lieu de 5 % (accumulation trackpad et limites de zoom inchangées).

- Nouvelle catégorie **Favoris** avec pictogramme assorti aux autres catégories.
- Étoile près de chaque bouton `!important` pour ajouter ou retirer les propriétés CSS favorites.
- Ordre personnalisable des favoris (glisser sur la poignée, flèches ou clavier).
- Sauvegarde globale persistante dans les préférences VS Code avec secours local.
- Contrôles identiques aux catégories d’origine : valeurs CSS et `!important` synchronisés sans doublons de déclarations.
- Préservation des icônes et de la correction de poignée de la DEV.27.

## V1.1.0-dev.27 — Icônes CSS et correctif de poignée (28/10/2026)
- Icônes SVG monochromes, 15 catégories, à gauche des libellés ; l'ordre sauvegardé et le glisser-déposer de DEV.26 restent inchangés.
- Interception des événements de souris générés par la poignée après capture du pointeur (clic, double-clic, appui et relâchement), pour ne pas cliquer ou sélectionner les éléments HTML derrière.
- Le délai de double-clic de la poignée reste à 1 000 ms et la gestion du zoom demeure inchangée.

## 1.1.0-dev.26
- Deux listes déroulantes dans Réglages VWB : maintien de sécurité et animation circulaire des catégories CSS, chacune de 50 à 1000 ms (pas de 50 ms), valeur par défaut 400 ms.
- Application des nouveaux délais aux aperçus ouverts, sans effacer leur historique.
- Logique de drag, Échap, curseurs, ordre CSS et correctif de zoom conservés.

## 1.1.0-dev.25
- Catégories CSS : maintien de sécurité de 400 ms sans animation ni changement de curseur.
- Puis tracé circulaire et halo bleu de 400 ms, avec main ouverte.
- Déplacement autorisé après 800 ms au total. Échap, sauvegarde de l’ordre, zoom et autres fonctions inchangés.

## 1.1.0-dev.24
- Catégories CSS : maintien de sécurité de 500 ms sans animation ni changement de curseur.
- Ensuite, animation de bordure circulaire et halo bleu de 500 ms, avec main ouverte.
- Déplacement autorisé après 1 000 ms au total. Échap, sauvegarde de l’ordre, zoom et toutes les autres fonctions inchangés.

## 1.1.0-dev.23
- Catégories CSS : maintien de sécurité de 600 ms sans animation ni changement de curseur.
- Ensuite, animation de bordure circulaire et halo bleu de 400 ms, avec main ouverte.
- Déplacement autorisé après 1 000 ms au total. Échap, sauvegarde de l’ordre, zoom et toutes les autres fonctions inchangés.

## 1.1.0-dev.22
- Catégories CSS : maintien de sécurité de 800 ms sans animation ni changement de curseur.
- Ensuite, bordure circulaire et lueur de 200 ms, avec curseur main ouverte durant cette animation.
- Déplacement possible après 1 000 ms au total, avec main fermée pendant le glissement.
- Clic simple, Échap, ordre sauvegardé, zoom et autres fonctions inchangés.

## 1.1.0-dev.21
- Catégories CSS : maintien du clic gauche pendant 1000 ms avant de déclencher le tour de bordure et sa lueur de 220 ms, inchangés.
- Aucune catégorie ne peut être déplacée avant 1220 ms ; clic court et Échap inchangés ; minuteries nettoyées au relâchement, à l’annulation ou à la perte de focus.
- Curseurs, persistance des catégories, sélection HTML, zoom et tous les autres comportements conservés.

## 1.1.0-dev.20
- Catégories CSS : curseur main de lien au survol, main ouverte pendant le maintien, main fermée pendant le déplacement.
- Animation circulaire de 220 ms avec halo bleu progressif inspiré du badge de version.
- Échap, ordre enregistré, clic simple, zoom et autres fonctions conservés.

## 1.1.0-dev.19
- Onglets de catégories CSS réorganisables par glisser-déposer, avec ordre mémorisé dans les préférences globales VS Code et sauvegarde locale de secours.
- Clic simple, onglet actif, défilement horizontal et comportement des propriétés CSS conservés.
- Correctifs de zoom et des contours de DEV.17 inchangés.

## 1.1.0-dev.17

- Correctif des cadres bleu et orange sous zoom CSS : normaliser la géométrie visuelle des éléments lorsque le navigateur renvoie des rectangles avant zoom.
- Appliquer la même conversion aux cadres de prévisualisation, aux contours de sélection multiple et aux indices de position HTML, sans toucher aux tooltips du panneau.
- Détection du comportement moteur : ne pas doubler le zoom lorsque les coordonnées natives sont déjà correctes.
- Conservation du système de clic natif, de la poignée et du zoom de la DEV.16.



- Sélection issue du vrai `pointerdown` navigateur : conserver la cible et le parcours des parents lorsque le zoom, un focus ou le défilement déplacent la page avant `click`.
- Survol natif prioritaire : éviter la désynchronisation des contours bleus avec `elementsFromPoint()` après zoom/défilement.
- Distinguer les fragments de texte et les rectangles englobants des labels longs.
- Aucune modification des fichiers HTML/CSS de la page, des gestes de poignée ou des tooltips validés.



- **DEV.15 — formulaire HTML réel** : clic statique sur les poignées orange transparent pour la sélection ; un véritable glissement continue de redimensionner. Correction du survol et du parcours bouton → parent à 105 % et sous 100 %.
- Réserve de défilement visuelle temporaire, extérieure au body zoomé, pour faire remonter les derniers éléments HTML au-dessus des barres flottantes et du panneau VWB, sans modifier les fichiers du site. Hauteur liée à celle du panneau et des barres.
- Tests Chromium avec la structure réelle du formulaire « HTML - 04 - Formulaires » : sélection du bouton S’Inscrire, textarea, checkbox sur 20, 50, 75, 100, 105, 125, 150, 200, 300 et 400 % ; surlignage explorateur et redimensionnement réel.
- **DEV.14 corrigée (même numéro)** : sélection et survol synchronisés après zoom ; poignées d’édition proportionnelles sous 90 % et neutralisées lorsque l’élément affiché est minuscule, pour éviter qu’elles interceptent ses clics.
- Tests Chromium de sélection et parcours enfant → parent à 20, 35, 50, 75, 100, 105, 125, 150, 200 et 400 % ; tests du rectangle, du redimensionnement et du surlignage bleu dans l’explorateur.
- Protection VWB également lorsque la fenêtre de prévisualisation est trop basse (seuils verticaux indépendants de la largeur).
- Avertissement adaptatif compact pour les aperçus de très faible hauteur, avec restauration automatique de l’interface.
- Zoom minimal à 20 % au lieu de 25 %. Boutons et raccourcis +/- alignés sur les paliers de 10 %, y compris après un niveau intermédiaire.
- Conserve toutes les corrections DEV.13, dont la poignée et les tooltips URL/zoom.

## 1.1.0-dev.13 — Aperçu étroit et infobulles de barres stabilisées

- Mode protection si l'aperçu VS Code est trop étroit : VWB affiche un message de redimensionnement à la place des commandes et restaure automatiquement l'interface en retrouvant suffisamment de largeur ; aucune sélection ni hauteur mémorisée n'est perdue.
- Les barres URL et zoom masquent leurs commandes flottantes pendant ce mode, puis les restaurent.
- Réduire/Afficher URL et zoom : l'infobulle conserve sa position affichée et son animation d'origine, avec mise à jour du libellé sans nouveau fade ni recadrage lorsqu'une barre change d'état.
- Corrections de poignée et autres fonctions de dev.12 conservées.

## 1.1.0-dev.12 — Capture de la poignée et navigation stable

- Capturer tous les glissements de la poignée sur la racine du document : elle reste stable même quand VWB change de hauteur ou d'état.
- Traiter un `pointerup` comme validation du geste, `pointercancel`/perte de focus comme annulation ; une simple perte de capture ne doit plus annuler la réduction ou le déploiement.
- Couvrir les relâchements rapides sur le document et la fenêtre, avec secours `mouseup`, et ne finaliser qu'une seule fois.
- Désactiver entièrement l'effet `translateY(-1px)` au survol des trois boutons de navigation Précédent, Suivant et Recharger, sans enlever les couleurs de survol.
- Conserver animations, tooltips, URL, zoom, largeur du bouton Édition, seuil de 40 px et STABLE 1.0.0 inchangés.

## 1.1.0-dev.11 — Poignée : continuité de hauteur et reprise fiable

- Supprimer le flash d’une image à l’activation du geste : la transition part de la hauteur réellement peinte avec l’effet élastique, sans étape de remise à zéro visible.
- Corriger la réactivité de la poignée pendant les transitions : elle n’est plus désactivée et un glissement initié très rapidement peut reprendre.
- Tolérance restreinte à la zone centrale de la poignée quand elle se déplace pendant une animation, avec capture sur le document pour éviter une perte de pointeur au premier mouvement.
- Conserver seuil réversible de 40 px, retour élastique, double-clic à 1 000 ms, largeur du bouton Édition et comportement des tooltips.
- Version expérimentale ; STABLE 1.0.0 inchangée.

## 1.1.0-dev.10 — Tooltips cohérents sur toutes les barres

- Barres d’adresse et de zoom : partager le moteur de survol, la bulle, et les animations des boutons principaux de VWB.
- Conserver les espacements de DEV.9 pour les boutons principaux et des docks pour leurs propres commandes.
- Harmoniser la gestion du survol rapide, des sorties, des changements de cible et du focus clavier.
- Ne pas réintroduire de délai d’apparition sur les barres URL/zoom ; ne pas afficher de tooltip sur le curseur de zoom.
- Conserver l’adresse complète uniquement quand réellement tronquée et le message de copie d’URL distinct sur 1,5 s.
- Ne modifier ni les gestes de redimensionnement ni la largeur fixe de 132 px du bouton Édition.
- Branche DEV exclusivement ; version publique STABLE inchangée.

## 1.1.0-dev.9 — Placement historique des tooltips, animations conservées

- Restaurer strictement le positionnement des infobulles du panneau de DEV.7 / V0.8 : ancrage commun au haut de la barre VWB, écart de 7 px.
- Supprimer le repositionnement de ces infobulles pour éviter artificiellement les barres URL et zoom ; conserver taille et hauteur naturelles.
- Conserver intégralement le comportement de survol et les animations de DEV.8 (pas de nouvelle animation entre deux boutons).
- Préserver le bouton Édition ON/OFF, Inspecteur et Navigateur à largeur fixe de 132 px ; aucune marge supplémentaire après Source.
- Version DEV uniquement, aucune modification de la branche STABLE.

## 1.1.0-dev.8 — Retouches des tooltips et largeur fixe du mode édition

- Rétablissement du comportement de survol et des transitions des infobulles antérieures à DEV.7 (DEV.6), sans modifier l’animation de base.
- Barre URL et zoom : même rendu de tooltip séparé qu’avant DEV.7, sans bulle sur le curseur de zoom ; comportement de l’URL tronquée préservé.
- Bouton de mode Édition ON/OFF, Inspecteur et Navigateur : largeur intérieure unique de 132 px, sans espacement additionnel entre Source et Édition.
- Branche DEV uniquement ; V1.0.0 STABLE inchangée.

## 1.1.0-dev.7 — UTS (test)

- Tooltips de la barre VWB, URL, zoom et poignée réunis dans le même moteur.
- Animation historique inchangée et espacement / ancrage V0.8 restaurés (7 px).
- Changement immédiat de cible : annulation instantanée de la disparition précédente.
- Pas de repositionnement automatique à cause de collisions avec les contrôles.
- Retrait du tooltip du curseur de zoom ; pourcentage conservé.
- URL complète au survol uniquement lorsqu’elle est tronquée.
- Mise à jour du tooltip Réduire/Afficher URL après changement d’état.
- Exceptions préservées : easter egg de version (8 s), confirmation de copie URL (1,5 s).

# VWB — Développement

## 1.1.0-dev.6

- Restaurer le rebond sur la hauteur du panneau lors des gestes sous le seuil de 40 px.
- Réduction/déploiement réversibles avant le relâchement ; retour animé sur 1–39 px.
- Infobulles des barres URL et zoom instantanées (animation VWB conservée).
- Barre URL : bouton de réduction déplacé à gauche ; infobulle uniquement sur URL tronquée.
- Empêcher les infobulles déclenchées automatiquement après déploiement sans mouvement de souris.
- Confirmation de copie centrée au-dessus de la barre URL, masquée si la barre est réduite.
- Espacement maintenu entre la commande Source et le bouton Édition ON/OFF.

# Changelog DEV

## 1.1.0-dev.5
- Rétablissement du geste réversible de la poignée avec hystérésis d’armement et retour élastique local (sans téléportation du panneau).
- Annulation possible pendant le même glissement en inversant la direction avant relâchement.
- Positionnement des infobulles sur la cible réelle, y compris à faible hauteur et pendant les animations.
- Repositionnement après changement de texte ou de géométrie ; conservation des dimensions naturelles des infobulles.
- Évitement des docks d’URL et de zoom par les infobulles du panneau réduit.
- Délai de double-clic de la poignée conservé à 1 000 ms.

## 1.1.0-dev.4
- Protection des couleurs VWB contre `* { color: red; }`.
- Correction des gestes de poignée (seuil de réduction après 40 px de dépassement réel, pas de saut).
- Correction du refus erroné sur les balises de formatage ajoutées par l’éditeur HTML.
- Barre URL sans pictogramme gauche, tooltip de copie 1,5 s et infobulles URL/zoom.
- Titre de VWB : couleur aléatoire au survol avec transition, blanc en sortie.

## 1.1.0-dev.3

- Isolation de l’UI face aux arrière-plans CSS universels du site.
- Correction du calcul du seuil et du saut de la poignée de réduction.
- Correction de la progression lumineuse du badge et du fondu à huit secondes.
- Conservation du correctif de ciblage au clic droit de la dev.1.

## 1.1.0-dev.1

- Correction du clic droit sur les conteneurs transparents.
- Identifiant d’extension distinct de la version publique.

### Nouveautés de dev.3

- Flux SSE persistant pour la surveillance des changements du projet ; suppression du polling réseau de 650 ms (repli à 5 secondes en cas d'incompatibilité).
- Barre d'URL flottante à gauche, alignée avec le zoom à droite et attachée au-dessus du panneau VWB.
- Barre d'adresse repliable indépendamment du zoom, URL locale ou distante affichée, sélection/copie de l'adresse.
- Conservation des correctifs DEV précédents : clic droit, isolation CSS globale, poignée et lueur du badge.


## DEV.2 — Coupure de courant, notifications et PHP (1 décembre 2026)

- Nouvelle famille Power Outage : 2 à 3 baisses de luminosité localisées au titre/logo, coupure commune puis rallumage des lettres à des moments et vitesses variables. 59 familles, cadence automatique inchangée, réduction des mouvements respectée.
- Notifications en haut au centre, une à la fois avec file d’attente bornée, slide entrée/sortie, couleurs information/avertissement/succès, minuteur et fermeture. Glisser le corps vers le haut pour écarter, retour animé si geste insuffisant. Position fixe ; les anciennes positions sauvegardées ne sont plus utilisées.
- Mode lecture PHP identique au HTML. Création explicite d’une règle CSS locale pour un élément sans règle identifiable, sur une feuille liée vérifiée et un sélecteur simple unique sur la page (ID, classe, balise), historique/Undo, puis contrôles CSS et gestes existants. Une règle peut affecter d’autres pages. Les modifications de structure, de texte dynamique, de logique PHP, les états simulés et les gestes sur règles partagées/conditionnelles restent limités/protégés.
- Survol : contrôle de la géométrie et de la fraîcheur des événements réels, gestion de la perte de focus/visibilité et sorties côté hôte, garde des mises à jour différées. En secours un survol non renouvelé expire après 4,5 s, ou 1,5 s lorsque le document n’a pas le focus. Même un pointeur immobile peut donc nécessiter un léger mouvement pour réafficher le tooltip. La sélection volontaire est conservée.
- Tests : 11 suites Node.js, 59 familles WAAPI et tirages, tests Chromium de création de règle CSS PHP avec serveur réel et API VS Code simulée, notifications/glissements et hover à 720/1350 px, tooltip reload et troncature URL. macOS/VS Code natif et Docker réel non validés.
