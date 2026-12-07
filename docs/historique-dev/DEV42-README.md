# Visual Web Builder — 1.1.2-dev.42

## DEV.42 — menu contextuel PHP en lecture
- En Édition OFF, le menu contextuel affiche uniquement « Commandes générales », y compris sur le fond de page. Le mode inspection reste inchangé.

## DEV.41 — laboratoire étendu
- 169 diagnostics, filtre par groupe, rapport texte et tests ciblés.
- Prototypes isolés (responsive, grille, cascade, historique, comparaison) et audits en lecture seule.
- Cas limites HTML/PHP et correction de l’ancrage des infobulles de catégories.

## DEV.40 — mode Développeur privé
- Séquence Visual → Web → Builder, maintien 1,5 s : titre rouge, tremblement/halo, catégorie fixe en dernière position. Maintien inverse pour désactiver.
- Laboratoire de 34 diagnostics sans écriture, exercices sur les interfaces réelles et démonstration HTML/PHP `examples/dev-lab`.

## DEV.39 — pile de notifications
- File FIFO : jusqu’à trois cartes passives visibles derrière la notification active, compteur des notifications en attente ; seule la notification au premier plan possède un minuteur.
- La pile s’efface pendant le glissement et le mode détaillé, puis revient après la réduction. Les doublons actifs réinitialisent le minuteur ; les doublons en attente ne s’accumulent pas.

## DEV.38 — tooltip Source et notifications
- Tooltip Source multiligne, raccourci et dernière modification distincts ; couleur de la dernière modification et halo temporaire assorti.
- Une notification identique encore affichée réinitialise son compteur, sans doublon dans la file.

## DEV.37 — stabilisation du bandeau Source
- Le fichier et la ligne modifiés sont affichés dans le tooltip de Source, sans créer de rangée ni modifier la largeur de l’en-tête HTML/PHP.
- Le réglage showSourceBadge conserve son rôle pour cette information.

## DEV.36 — poignée, recherche et tooltip familial
- Slide d’approche unique de 160 ms, suivi direct ensuite ; taille et zone de détection inchangées.
- Recherche CSS ancrée au-dessus de VWB, sans réserver les docks URL/Zoom.
- Tooltip des enfants restauré au clic de fermeture si le pointeur reste sur le bouton.

## DEV.35 — recherche CSS, poignée et stabilité de l’historique
- Zone passive de la poignée réduite de 56 à 32 px (12 px de part et d’autre de la hitbox de 8 px). Marque de 3 px inchangée.
- Champ CSS immédiatement focalisable à l’ouverture, focus conservé lors du passage dans la fenêtre flottante, position bornée au viewport réellement visible.
- Annulation/rétablissement : une opération en cours à la fois, annulation du survol temporaire avant la sauvegarde du scroll et restauration immédiate, sans rappels différés pour les mises à jour en place. Les gestes CSS ne démarrent pas pendant une opération d’historique ; une entrée de pointeur due au layout ne provoque plus de scroll familial.
- Vidéo native : les sauts de position sont visibles, mais leur cause exacte sur macOS reste à confirmer. Les protections corrigent des conflits reproductibles en test.

## DEV.34 — poignée latérale
- Indicateur de 3 px constant, hitbox transparente ; suivi vertical direct par transform et retour au centre animé.

## DEV.33 — navigation familiale et poignée anticipative
- Enfant unique visible directement après la cible ; menu contextuel conservé pendant le défilement temporaire.
- Détection passive du pointeur à 24 px de chaque côté de la poignée ; seul son indicateur est cliquable.

## DEV.32 — défilement temporaire des aperçus
- Explorateur HTML, fil d’Ariane et liste des enfants : mémorisation des positions de scroll (page et conteneurs ancêtres), restauration à la sortie du survol ou à l’annulation ; validation de la position au clic.
- Le cadre bleu reste lié à la cible prévisualisée pendant le défilement.

## DEV.31 — explorateur dans la ligne familiale
- Bouton de recherche DOM placé à gauche du fil d’Ariane, dans un groupe commun conservé à toutes les largeurs ; ancrage de la fenêtre lors des changements de disposition.


## DEV.30 — réactivité de la poignée
- Suivi vertical 24 ms pendant le survol et le drag ; retour au centre 160 ms. Zone de saisie et animations horizontales inchangées.

## DEV.29 — poignée latérale réactive
- Indicateur de largeur animé verticalement selon le pointeur, y compris pendant le glissement ; retour au centre en sortie, zone interactive inchangée.

## DEV.28 — recherche CSS et source PHP
- Champ de recherche intégré seulement à partir de 220 px disponibles, sinon champ dans les résultats ; disposition de l’en-tête préservée.
- Secours Source PHP borné aux index/entrée pour les routes réécrites, avec correspondance statique forte et unique.

## DEV.27 — correctifs ciblés
- Source PHP : résolution de www/public pour serveur existant, sans écrasement de la racine explicite ; refus des ambiguïtés.
- En-tête : répartition des commandes sans débordement horizontal, retour à la ligne adaptatif.


## DEV.26 — finitions et fluidité
- Easter egg : 32 anecdotes (contre 14), crédits après 5,2 s de salut, 6,5 s par message, texte centré. Redimensionnement animé du contenu et repositionnement de la bulle (280 ms), réduction des mouvements respectée.
- Explorateur : balises du body y compris options et éléments masqués, hors éléments techniques exclus comme dans la liste familiale. Recherche conserve ancêtres et descendants des correspondances. Les éléments sans rectangle sont indiqués ; les options utilisent le select comme aperçu visuel.
- Recherche des options CSS : construction en lots de 8 à 28 par image (budget indicatif 6 ms), interruption lors de la fermeture ou d'une nouvelle recherche. Navigation clavier peut créer les lignes nécessaires immédiatement.
- En-tête empilé : centrage des commandes, du titre et du fil d'Ariane ; défilement horizontal préservé si nécessaire.
- Boutons d'arborescence plus visibles (25 px, fond et contour, chevrons renforcés) dans les deux explorateurs.
- Tooltip familial : contrôle du pointeur et réconciliation après défilement, informations sur le nombre d'enfants directs et de descendants pour le bouton enfants.
- Liste familiale : état des branches conservé en mémoire et sessionStorage, par chemin de page et position structurelle du nœud (500 branches maximum). Une modification de structure DOM peut changer la correspondance après reload.
- Menu contextuel des catégories : fond, contour, rayon, ombre et flou harmonisés avec la recherche HTML.
- Poignée latérale : transition de 200 ms à l'entrée/sortie du panneau.
- Image 8 interprétée comme chevauchement de la recherche avec les barres et scrollbars claires : placement borné au-dessus du panneau et des docks qui intersectent horizontalement la popup ; couleurs sombres des scrollbars. Dans une fenêtre très basse, l'espace disponible peut rester insuffisant.


## DEV.24 — easter egg vivant du badge version
- Après 8 s de survol, le clin d’œil apparaît seul. Les crédits le remplacent après 3,2 s ; puis 14 astuces et anecdotes défilent dans la même bulle, dans un ordre mélangé par cycle.
- Fondu du texte sortant (180 ms), puis entrée du suivant (220 ms) avec léger déplacement vertical. Chaque message suivant reste affiché 4,5 s ; réduction des mouvements respectée. Arrêt à la sortie, au clic ou à la perte de focus ; les huit clics et les confettis restent inchangés.

## DEV.23 — en-tête adaptatif et continuité du survol au reload
- Fil d’Ariane : disposition calculée selon la largeur réelle du titre, des commandes et des noms DOM ; passage sur une rangée complète avant compression.
- Docks latéraux : suivent les bords du panneau centré, écart de 10 px ; poignée URL adaptée à son nouvel ancrage.
- Chargement : capsule animée verticalement uniquement ; hitboxes de redimensionnement de l’ancien aperçu neutralisées pendant le chargement.
- Survol : relais de la position et de l’identité d’un bouton lors du remplacement d’iframe ; vérification dans le nouvel aperçu, aucun texte arbitraire transmis. Nettoyage à la sortie du curseur.
- Crédits Ben’ & ChatGPT après le message secret du badge version.


## DEV.22 — survol des enfants, progression et en-tête adaptatif
- Survol des enfants : réconciliation avec la ligne réellement sous le pointeur après défilement, suivi du contour et proxy visuel `select` pour les options natives sans rectangle rendu.
- Progression : indicateur compact ancré à la barre URL, entrée et sortie animées, version réduite pour le bouton URL, annulation conservée.
- En-tête : en largeur réduite, fil d’Ariane sur toute la largeur, sans l’indicateur de progression dans le flux.

## DEV.21 — copie en lecture et loupe stable
- HTML/PHP en Édition OFF : copier la sélection réelle via clic droit ou Cmd/Ctrl+C, API navigateur puis pont VS Code autorisé si nécessaire. Les mots de passe et les sélections de l’interface VWB ne sont pas transmis par ce nouveau chemin.
- Loupe CSS : suppression du changement d’échelle à l’ouverture, recherche responsive conservée.

## DEV.20 — barres flottantes et recherche responsive
- Les barres URL et Zoom se placent dans les marges inférieures gauche et droite si le panneau centré est trop étroit pour les accueillir côte à côte et si les marges sont suffisantes. Sinon, disposition habituelle (empilement ou réduction de sécurité). Les préférences manuelles restent conservées.
- Rétablissement des transitions de largeur (280 ms) en modes manuel et automatique ; animation de position lors des changements de disposition (280 ms). Le redimensionnement direct à la poignée reste réactif. Respect de la réduction des mouvements.
- Source PHP : « Source indisponible en Édition OFF : active Édition ON. » Le bouton n'est pas activé en lecture seule.
- Recherche de propriétés : si la barre d'actions ne peut pas accueillir le champ, celui-ci est déplacé dans le panneau flottant (même champ, requête et clavier conservés). Retour à la barre en largeur suffisante.
- Poignées URL et largeur VWB : curseurs grab/grabbing. Fenêtre d'opacité : mêmes fond, bordure, ombre, rayon, transition et origine de transformation que l'explorateur HTML.

## DEV.19 — parité HTML / PHP et interactions
- Catégories : fond de survol indépendant du contour animé actif ; le survol reste visible après le clic, jusqu'à la sortie du pointeur.
- Shift/Alt : les indications de geste sont limitées à la surface de page réellement survolée, jamais au menu VWB. Alt conserve le tooltip HTML normal hors d'une cible de déplacement ; les indications de déplacement et de refus restent actives sur une cible sélectionnée.
- Sélection : protection commune contre la sélection native du texte pendant l'inspection, notamment Shift + clic et double-clic PHP. Pas de blocage global de mousedown : le focus de l'iframe doit rester accessible pour Échap. En mode lecture, la sélection native est conservée ; en HTML, l'éditeur de texte reste disponible sans Shift.
- Poignée largeur : surface transparente de 8 px sur toute la hauteur, petit indicateur de 3 px au milieu, à l'extérieur sauf à moins de 9 px du bord. Suit la hauteur animée lors de la réduction et du déploiement. Inactive pendant cette transition pour éviter les gestes concurrents ; reset horizontal animé conservé.
- Explorateur enfants : double-clic sur les flèches ne remonte plus vers la sélection de ligne ; les clics restent des bascules. Prévisualisation bleue conservée pendant le scroll déclenché par le survol, sans changer la sélection orange.
- PHP : mêmes états vides HTML et Avancé que le mode HTML, boutons de sélection du body accessibles. Les opérations d'écriture du HTML généré restent verrouillées, notamment dans les champs avancés. Shift + clic sur Source reste réservé à la règle CSS vérifiée.



## DEV.18 — finition des interactions
- Titre et SVG : arc-en-ciel animé même avec le curseur immobile, limité au voisinage du pointeur, fondu de retour à la couleur normale sur 300 ms. Les animations aléatoires sont suspendues jusqu’à la fin du fondu. Le rendu est limité à environ 30 mises à jour par seconde et respecte la réduction des mouvements.
- Largeur du panneau : poignée gauche pleine hauteur, à l’extérieur si l’espace le permet, à l’intérieur à proximité du bord (14 px). Reset au double-clic animé sur 340 ms, barres synchronisées.
- URL : affichage en lecture par une vraie surface de texte ellipsée ; mesure de son propre contenu, sans marge approximative. Le champ natif reste disponible pour la saisie et le copier-coller. Le relais de navigation conserve la couleur visible.
- Catégories : correction du recalcul qui interrompait le glissement de l’indicateur, transition du cadre sur 350 ms et des champs sur 380 ms (56 px). Le tooltip se base sur la cible réellement sous le pointeur et reste affiché après le clic.
- Source PHP : Shift + clic ouvre la règle CSS vérifiée ; Alt + clic n’a plus ce rôle. Clic normal vers la balise d’origine, sans basculement automatique vers CSS.
- Les tests Chromium utilisent un environnement Linux ; la Webview VS Code native reste à valider.


## Révision DEV.16 — gestes PHP et notifications dépliables
- Les gestes de déplacement PHP restent réservés aux règles locales vérifiées, uniques et non conditionnelles. Alt au-dessus de la sélection affiche maintenant un motif précis en cas de refus ; Alt + glisser déclenche une notification explicative sans modifier le CSS. Les règles partagées (y compris le sélecteur universel) restent protégées. Aucune règle n’est créée automatiquement.
- Notification compacte : glisser vers le bas pour prévisualiser son agrandissement ; relâcher après le seuil (60 % d’une distance de 65 à 150 px selon la hauteur) pour la centrer. Largeur, position et détails évoluent progressivement. Glisser vers le haut depuis la version agrandie la ramène en haut ; le balayage vers le haut depuis la notification compacte conserve la fermeture d’origine. Le compteur est suspendu en mode agrandi. Les explications détaillées sont contextualisées pour les blocages CSS, sinon génériques.
- Durée de transition de position : 320 ms ; respect de prefers-reduced-motion. Le geste n’ajoute pas de modale bloquant le site.
- Tests : 17/17 suites Node.js ; Chromium hors ligne à 1350×900 et 720×600 pour les notifications ; nouveau scénario PHP label/input avec véritable proxy et feuille CSS, transport navigateur simulé ; ancien scénario PHP édition, redimensionnement, déplacement et Undo. Pas de test dans VS Code natif Windows/macOS. Version et identifiant inchangés : utiliser --force pour remplacer l’installation DEV.16 précédente.

## Source PHP / HTML
- Clic normal sur Source : recherche de la balise dans le fichier correspondant à la route actuelle, puis dans les inclusions locales à chemin littéral (PHP, PHTML, INC et HTML). Sélection de la balise ouvrante dans VS Code.
- Alt + clic : règle CSS vérifiée. Si la balise n'est pas identifiable, retour à la règle CSS disponible, avec indication explicite. Sans CSS, la recherche de balise reste disponible.
- Recherche statique bornée et en lecture seule : pas d'exécution ou modification de PHP, pas de transmission du contenu des sources à la page. Contrôle du workspace, de la session et des chemins réels. Les documents modifiés non enregistrés sont refusés.
- Les modèles générés dynamiquement (echo HTML, inclusions calculées, routeurs de framework, heredoc/nowdoc, balises indiscernables) ne sont pas garantis. La correspondance statique par balise, attributs et contexte parent ne constitue pas une source map PHP exacte.

## Vérifications
- 17 suites Node.js : 15 préexistantes, nouvelle suite HTTP PHP source, nouvelle suite du bouton Source avec DOM simulé. Le mini-site réel a été testé via le résolveur et l'éditeur VS Code simulé (contact.php:28, header.php:17 et :20, footer.php:2, contact.php:33).
- Compilation et intégrité des archives. Validation manuelle dans VS Code Windows/macOS encore nécessaire. Aucun changement volontaire dans les autres fonctionnalités.

---

# Visual Web Builder — 1.1.2-dev.15

## Zoom : stabilité du texte au clic
- Le pourcentage du bouton Reset est rendu dans un calque absolu indépendant, centré avec une hauteur de ligne explicite de 16 px. Le chiffre des centaines reste animé sur 150 ms et le roulement des chiffres est conservé.
- Au clic gauche, focus explicite sans défilement natif (`preventScroll`). Le bouton reste accessible au clavier. Un clic qui ne change pas la valeur du zoom ne relance plus les recalculs de disposition des docks. Le contour rouge de DEV.14, le timer et le double-clic sont inchangés.
- Les captures utilisateur montrent un décalage absolu de 2 pixels du texte et du contour entre deux recadrages différents ; elles ne suffisent pas à démontrer un décalage interne du texte. Le défaut macOS natif n'a pas été reproduit ici. Le correctif isole le rendu et élimine deux causes possibles, sans prétendre avoir confirmé la cause exacte.

## Vérifications et limites
- Compilation, syntaxe Node.js, 15/15 suites Node.js ; Chromium hors ligne HTML et PHP : positions absolues du bouton, du dock et des chiffres, focus, Échap, armement, contour rouge, slide horizontal, réduction des animations et relais visuel lors de la navigation.
- Validation réelle dans VS Code/macOS encore nécessaire. Le test Chromium utilise une Webview simulée, pas le moteur Electron de l'utilisateur.

---

# Visual Web Builder — 1.1.2-dev.14

## Zoom : retour visuel du bouton Reset
- Le double-clic à 100 % active un contour rouge avec fondu de 300 ms. La durée de maintien (600 ms à compter du dernier double-clic) est réarmée sans retirer la classe. Si un nouveau double-clic intervient pendant le fondu de sortie, la transition s'inverse depuis son opacité actuelle sans redémarrage à zéro. Le contour s'efface ensuite en 300 ms. La préférence de réduction des animations est respectée.
- Neutralisation de l'apparence native du bouton enfoncé, fixation des bordures, marges et padding lors du focus et de l'appui pour stabiliser la géométrie des chiffres. L'armement bleu, la réinitialisation en deux clics et le slide horizontal de DEV.13 restent inchangés.
- Aucun changement volontaire en dehors du bouton Zoom Reset.

## Vérifications et limites
- Compilation, syntaxe Node.js, 15/15 suites Node.js. Nouveau test `tests/dev14-zoom-reset-smoke.py` : Chromium hors ligne, PHP à 1350 px et HTML à 1100 px, position des chiffres et du signe % relative au bouton avant, pendant et après le clic à 90, 100 et 150 %, maintien du rouge et réarmement durant le fondu, expiration, réinitialisation et réduction des animations.
- Le test `tests/dev12-docks-handoff-smoke.py` passe également en PHP 1350 px et HTML 720 px (centrage, slide, absence de compte à rebours et relais visuel des docks).
- Le décalage natif observé par l'utilisateur sur macOS n'a pas été reproduit dans VS Code natif : la neutralisation CSS est préventive et doit être validée sur son Mac. Le test de navigateur repose sur une Webview simulée avec srcdoc, pas sur une session réelle de MiniCoin.

---

# Visual Web Builder — 1.1.2-dev.13

## Zoom : transition et réinitialisation
- Le chiffre des centaines dispose désormais d'une largeur animée sur 150 ms (de 0 à .67em et inversement). Le groupe numérique et le signe % restent centrés, avec un glissement subtil des chiffres et du signe ; le bouton ne change pas de largeur. Les animations de roulement vertical restent inchangées. Modes réduit et développé ; désactivation de la transition si le système demande une réduction des animations.
- Suppression du tooltip spécifique au premier clic sur Reset (« Reclique pour revenir à 100 % ») et du compte à rebours. L'état visuel armé, le deuxième clic dans les 2 secondes, l'annulation et le signal à 100 % sont conservés. Le tooltip ordinaire de survol reste disponible ; le clic ne force plus son ouverture.
- Aucun changement volontaire de la navigation, du PHP, des sessions, de la sécurité ou des autres fonctionnalités.

## Vérifications et limites
- 15/15 suites Node.js, compilation et syntaxe du bundle validées. Test Chromium hors ligne du runtime et de l'enveloppe générée : HTML à 720 px, PHP à 1350 px, valeurs de 20 à 150 %, déplacement intermédiaire dans les deux sens, largeur constante, mode compact, réduction des animations, premier clic sans bulle de compte à rebours, second clic à 100 %, expiration de l'armement, maintien des docks lors du remplacement de document.
- Test de navigateur avec environnement simulé, pas VS Code natif sous macOS ni connexion réelle à MiniCoin. La validation visuelle dans VS Code reste à effectuer.

---

# Visual Web Builder — 1.1.2-dev.12

## Continuité visuelle des docks pendant la navigation native
- Les liens gérés par le préchargement discret restent inchangés. Pour la navigation native (formulaires GET/POST, redirections, remplacement direct du document), une représentation visuelle inerte des docks URL et Zoom est transmise à la Webview parente au `pagehide` et retirée au signal `ready` du nouveau document. Géométrie, état compact/développé, valeur du zoom et texte de l'adresse sont repris ; les copies ne sont pas interactives et ne remplacent pas les véritables contrôles.
- Le test Chromium a reproduit la livraison du message `pagehide` avec une source déjà retirée. Le relais visuel est autorisé uniquement avec le jeton aléatoire du dernier document prêt et son origine ; ce jeton est consommé et remplacé lors des changements de document. Aucun HTML du site n'est injecté dans la Webview par ce relais. Les protections des messages privilégiés restent inchangées.
- Pas d'interception, de répétition ni de modification des envois natifs POST, des cookies, des sessions PHP, du CSRF ou des dialogues JavaScript.

## Zoom
- Suppression de l'espace réservé au chiffre des centaines lorsqu'il est absent. Le nombre et le signe % sont centrés en groupe ; largeur du bouton fixe et animations des chiffres maintenues, en mode compact comme en mode développé.

## Vérifications et limites
- 15/15 suites Node.js, compilation et syntaxe du bundle validées. Test Chromium hors ligne avec le véritable runtime et la Webview générée : remplacement natif d'un document srcdoc, `pagehide`, maintien des deux copies et de leurs positions, retrait au `ready`, test de jeton invalide, centrage de 20 à 150 %, modes compact/développé, PHP à 1350 px et HTML à 720 px. Les tests précédents de navigation et de tooltip hors ligne passent également.
- Les tests Chromium utilisent des documents srcdoc et une configuration simulée ; ils ne sont pas une connexion réelle à MiniCoin ni un test de VS Code/macOS natif. Le relais dépend de la livraison du message pagehide ; une très brève différence visuelle peut subsister lors du transfert asynchrone ou d'un redimensionnement pendant le chargement. Les copies sont retirées lors de la récupération et ne désactivent pas les mécanismes de surveillance. Le test utilisateur avec les formulaires et redirections réels reste nécessaire.

---

# Visual Web Builder — 1.1.2-dev.11

## Correction du pont de messages VS Code
- Cause reproduite : le bootstrap Webview de VS Code masque `window.parent` et `window.top` par `window` ; les vrais messages de l’enveloppe parente arrivent avec un autre `event.source`. Le contrôle DEV.10 rejetait ainsi les réponses `hostPong`, les états des dialogues et les réponses aux sondes de récupération.
- Contrôle corrigé : origine exacte de la Webview (`window.origin`, non opaque), source présente, différente de la Webview elle-même et des iframes du site (courante, en chargement ou retirée). Les messages d’une autre origine ou sans source sont refusés. Le même contrôle couvre les notifications de redémarrage et les paramètres de l’hôte.
- Aucun délai de surveillance allongé ; le bandeau reste disponible pour une perte réelle de réponse. Pas de modification des sessions PHP/CSRF, des dialogues eux-mêmes, de la navigation ou des styles.

## Vérifications et limites
- Le test de provenance plus réaliste échoue sur le bundle DEV.10 non corrigé. Les 15 suites Node.js passent sur DEV.11, notamment les vrais scripts générés avec parent masqué, réponses de l’enveloppe, dialogue long, messages falsifiés, interruption et reconnexion.
- Compilation et syntaxe du bundle vérifiées. Test Chromium de l’enveloppe réelle tenté mais bloqué (`ERR_BLOCKED_BY_ADMINISTRATOR`) par l’environnement. VS Code/macOS natif non testé. La cause est confirmée dans le code public de VS Code et reproduite en simulation ; la disparition du bandeau sur la machine utilisateur reste à valider.
- Référence : https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/webview/browser/pre/index.html (bootstrap `getVsCodeApiScript`, transmission `hostMessaging.onMessage('message', ...)`).

---

# Visual Web Builder — 1.1.2-dev.10

## Indicateur de connexion de l’Extension Host
- Le bandeau de déconnexion ne repose plus sur la seule durée écoulée depuis le dernier pong : les pauses de Chromium (dialogue modal, suspension, retour de veille) réinitialisent la période de sondage.
- Pendant un dialogue JavaScript signalé par l’hôte, les pings continuent mais l’avertissement de timeout est suspendu. À la fermeture, une nouvelle période de surveillance commence.
- Une absence persistante de réponse après reprise déclenche toujours le bandeau ; les signaux explicites d’arrêt/redémarrage restent affichés. Les réponses périmées ou sans identifiant valide sont ignorées.
- Aucun changement des sessions PHP/CSRF, du dialogue synchrone, du watchdog de récupération DEV.9, ou des autres fonctionnalités.

## Vérifications et limites
- 15/15 suites Node.js, dont un nouveau test du script Webview réellement généré : attente modale, réponses hôte interrompues, pause de 90 secondes simulée, perte de connexion persistante, reconnexion et arrêt explicite.
- Compilation et syntaxe vérifiées. La validation sur VS Code/macOS natif reste nécessaire ; la capture ne suffit pas à prouver que le bandeau était uniquement un faux positif. Une véritable perte de l’hôte pendant un dialogue encore déclaré ouvert peut rester silencieuse jusqu’à la reprise ou un signal explicite.

---

# Visual Web Builder — 1.1.2-dev.9

## Correctif des dialogues JavaScript
- Le watchdog de l’aperçu ne considère plus un dialogue JavaScript autorisé en attente comme un crash. L’hôte de l’extension publie l’état du dialogue et sa révision ; les réponses de l’hôte aux sondes de récupération confirment cet état avant un rechargement automatique. Les messages des iframes ne sont pas acceptés comme autorisation de récupération.
- Suppression du délai serveur de 60 secondes pour les dialogues. Le choix de l’utilisateur reste nécessaire ; refus, erreur et fermeture restent sans confirmation automatique. Un dialogue global simultané au maximum, contrôles d’origine, de jeton et d’aperçu visible conservés.
- À la fermeture : nouvelle fenêtre de surveillance, reprise de la récupération et du préchargement. Si l’hôte ne répond pas, la récupération automatique destructive attend sa réponse ; l’indicateur de connexion reste indépendant.
- Aucun changement volontaire des sessions PHP/CSRF, des styles, du survol ou de MiniCoin. Les dialogues restent ceux de VS Code.

## Tests et limites
- Nouveau test Node : pont HTTP réel, API VS Code simulée, script Webview généré exécuté avec une horloge déterministe (> 2 minutes), notification initiale perdue, message iframe rejeté, reprise après OK et récupération en cas de perte réelle du signal de vie simulée.
- 14 suites Node.js, compilation et syntaxe. Le test de longue attente utilise le temps simulé, pas un dialogue macOS réel. La durée maximale effective dépend encore du navigateur et de VS Code ; un dialogue natif ne peut pas nécessairement être fermé par programmation si la page disparaît. À valider dans VS Code natif sous macOS.

## 1.1.2-dev.8 (historique)


## Modifications
- Pont synchrone pour alert, confirm, prompt des pages locales intégrées, installé avant le JavaScript du site. L'extension utilise les dialogues VS Code (showInformationMessage modal et showInputBox). Confirmation positive uniquement sur OK explicite ; refus/erreur/timeout renvoient false/null. Origine locale, jeton d'aperçu, workspace approuvé et aperçu visible exigés ; un dialogue simultané au maximum. Aucun texte de dialogue ni réponse journalisé par VWB. Les sites externes et la navigation hors iframe ne sont pas modifiés.
- Liens locaux GET ordinaires : préchargement dans la seconde iframe existante et échange après ready/load, en conservant les barres Zoom/URL de l'ancien aperçu. Les gestionnaires onclick et preventDefault ont priorité. Les formulaires POST, liens avec cible explicite, téléchargements, ancres locales et navigations imposées par JavaScript restent natifs ; ils peuvent encore produire un clignotement.
- Croix SVG centrée dans le bouton d'annulation, tooltip court, fondu 170 ms dans les deux sens, respect de prefers-reduced-motion. Annulation du préchargement également aux étapes intermédiaires.
- Cookies partitionnés et protections CSRF DEV.7 inchangés. Aucun changement dans MiniCoin, survol ou 1.1.1 STABLE.

## Tests et limites
- 13/13 suites Node.js, dont un nouveau test HTTP de dialogues avec API VS Code simulée (alert/confirm/prompt, retours synchrones simulés, refus origine/jeton incorrect), compilation et syntaxe OK.
- Tests Chromium hors ligne du runtime HTML et PHP : clics, respect de preventDefault, docks visibles pendant le chargement simulé, centrage de la croix, tooltip court, fade up/down et annulation de la phase intermédiaire.
- Deux tests HTTP PHP de régression de session/CSRF avec fixture PHP, modes intégré et serveur existant : réussis.
- Le test complet Chromium avec véritable Webview HTML + proxy (`tests/dev8-dialog-navigation-smoke.py`) est fourni mais bloqué par ERR_BLOCKED_BY_ADMINISTRATOR. Les dialogues VS Code réels ne sont donc pas validés ; l'XHR synchrone peut être refusé par la Webview ou bloquer son renderer si l'isolation des processus ne suffit pas. Délai de sécurité de 60 s côté serveur, échec sans confirmation automatique. Le dialogue de VS Code peut rester ouvert si son API ne permet pas l'annulation programmatique. Le rendu peut différer de Safari. Si le dialogue ne s'affiche pas ou si VS Code se fige, signaler le comportement plutôt que désactiver le CSRF.
- Les transitions de l'ancienne vers la nouvelle iframe et le comportement exact sur macOS/VS Code natif restent à valider.

## 1.1.2-dev.7

## Correctif PHP : sessions et CSRF dans l’iframe

- Les cookies HTTP émis par le serveur PHP sont adaptés à l’aperçu local : `Secure; SameSite=None; Partitioned` (CHIPS). Les attributs `HttpOnly`, `Path`, `Expires` et `Max-Age` d’origine sont conservés. Les domaines locaux sont normalisés en cookies host-only ; les domaines externes sont refusés.
- Chaque aperçu reçoit un espace de noms aléatoire et une clé AES-256-GCM en mémoire. Les valeurs d’origine sont encapsulées dans le navigateur, puis restaurées uniquement par le proxy de cet aperçu. Les cookies non préfixés, d’autres aperçus et les valeurs invalides ne sont pas transmis. Aucun cookie PHP brut ni clé n’est écrit dans les fichiers ou l’historique de VWB. Les nouvelles clés à la réouverture d’un aperçu nécessitent une nouvelle authentification.
- Les protections Host/Origin/Sec-Fetch-Site des POST, les jetons CSRF du site, le code PHP et le navigateur externe restent inchangés. Le passage à SameSite=None s’applique uniquement à la représentation du cookie dans l’aperçu ; la partition navigateur et les gardes de requêtes compensent cette adaptation, sans constituer une sandbox contre un workspace ou un processus local malveillant. Les règles SameSite de l’application ne sont donc pas reproduites à l’identique dans l’aperçu.
- Le support est limité aux cookies émis via Set-Cookie ; les applications qui lisent ou écrivent directement les noms/valeurs d’origine via `document.cookie` ou Cookie Store API, les cookies volumineux proches de la limite navigateur (encapsulation plus longue) et les navigateurs sans CHIPS ne sont pas pris en charge par ce correctif. Les cookies d’anciens aperçus sont inutilisables une fois leurs clés perdues ; le navigateur les élimine selon leur durée de vie/quotas.
- Pas de changement volontaire des fonctions de survol, de l’interface, de l’édition CSS ni des animations. 1.1.1 STABLE inchangée.

## Vérifications réalisées

- 12/12 suites Node.js, dont autorisation des requêtes, PHP local, HTTP existant, Docker simulé, édition CSS et historique ; compilation et contrôle syntaxique réussis.
- Deux tests HTTP de bout en bout avec le véritable `includes/functions.php` de MiniCoin, sur des routes de connexion/déconnexion de test sans base de données : PHP 8.4 intégré et serveur PHP HTTP existant. CSRF valide/invalide, cookie absent, cookie falsifié, POST inter-origine, cookies d’un autre aperçu, régénération de session, redirections, rechargement, plusieurs cookies, attributs de chemin/expiration et suppression vérifiés. Le client de test rejoue les cookies ; il ne valide pas leur acceptation par Chromium.
- Un test Chromium cross-site est fourni (`tests/php-session-browser-smoke.py`) mais son exécution a été bloquée par la politique de navigation Chromium de l’environnement (`ERR_BLOCKED_BY_ADMINISTRATOR`). **La Webview native VS Code/macOS et la connexion réelle MiniCoin avec MariaDB/Docker Desktop n’ont pas été validées.** Le correctif reste à confirmer dans VS Code.
- Le bug de survol multi-écrans macOS signalé en DEV.6 n’est pas traité dans cette livraison.

## 1.1.2-dev.6 — Correctifs de survol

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

## Correctif tooltip Actualiser — DEV.2

- Clic droit : bascule de l’auto-reload et mise à jour immédiate du texte de l’infobulle sans retrait de sa classe de visibilité ni relance de son animation. Le message indique l’état actif/en pause et l’action du prochain clic droit.
- Pendant un chargement, l’infobulle indique Arrêter le chargement tout en conservant l’état de l’auto-reload. Retour au libellé normal après la fin. Les mises à jour en arrière-plan ne déclenchent pas une infobulle fermée.
- Moteur du titre inchangé : 18 familles actuelles, aucune nouvelle animation intégrée avant sélection des idées.
- Validation : 11 suites Node.js, test Chromium ciblé HTML/PHP (six bascules successives, état pendant/après chargement simulé, sortie du pointeur et absence de réapparition). Intégration VS Code/macOS non retestée ; le reste de l’interface n’a pas fait l’objet d’un nouvel audit exhaustif.

# Visual Web Builder — 1.1.2-dev.4

Branche expérimentale privée basée sur la V1.1.1 STABLE du 16 novembre 2026. Les fonctions HTML/CSS habituelles sont conservées ; PHP permet désormais l’inspection du rendu et l’édition explicite des règles CSS locales.

## Titre autonome — cadence accélérée (DEV.2, 1 décembre 2026)

- Premier départ : 1,5 à 3 s. Après chaque animation complète, pause aléatoire : 4–7 s (30 %), 7–12 s (45 %), 12–20 s (20 %), 20–28 s (5 %). Ces délais remplacent ceux de la version précédente. Les 18 familles et les cinq intensités restent inchangées.
- Délai de secours calculé selon la durée réelle prévue de la chorégraphie (+450 ms) : une promesse de fin non résolue ne peut plus bloquer les déclenchements suivants. Un seul cycle actif, reprise rapide après retour à la visibilité, sans survol ni focus requis. Préférence de réduction des mouvements toujours respectée.
- Validation : 11 suites Node.js, 36 effets en Chromium avec horloge accélérée, 2 000 tirages de cadence, 1 000 tirages d’intensité, démarrage automatique en temps réel (2,66 s), récupération avec promesse de fin volontairement bloquée. Intégration native VS Code/macOS non testée ; autres fonctions non retestées dans ce correctif ciblé.

## Titre autonome — DEV.2 (1 décembre 2026)

- Le titre s’anime automatiquement, indépendamment du survol, de la sortie du pointeur et du focus de l’éditeur. Le survol conserve seulement un accent de couleur statique. Le moteur s’arrête lorsque VWB est masqué/réduit, la page invisible ou la préférence de réduction des mouvements active.
- Premier départ aléatoire après 8 à 18 s. Après chaque animation complète, silence aléatoire : 12–30 s (20 %), 35–80 s (50 %), 90–160 s (25 %), 180–240 s (5 %). Aucune superposition des séquences.
- 18 familles de chorégraphies, mélangées sans répétition avant épuisement du lot. Cinq intensités pondérées (micro, petite, moyenne, grande, rare), nombre de lettres, palettes, délais, durée, mouvement, luminosité et logo variables. Durées nominales 380 ms à 12 s selon le niveau ; durée effective ajustée par le séquencement. Retour à la couleur neutre sans changement de largeur du titre. Pas de flash rapide.
- Validation : 11 suites Node.js ; Chromium avec horloge accélérée et Web Animations réelles : 36 déclenchements automatiques, 18 familles par lot, couleurs, taille stable, perte de focus simulée et réduction des mouvements ; échantillonnage de 2 000 intervalles et 1 000 intensités. Test combiné navigation HTML/PHP, tooltip, zoom, redimensionnement de la barre URL et survol de page réussi. Le comportement natif dans VS Code/macOS reste à vérifier ; les 25 niveaux de copie ne sont pas rejoués dans ce correctif ciblé.

## Navigation unifiée HTML / PHP

La barre URL regroupe Précédent, Suivant, Actualiser/Arrêter, l’adresse modifiable et Copier. Cliquer sur l’adresse ou utiliser Cmd/Ctrl+L, saisir une page locale ou un chemin relatif, puis Entrée. Échap ou la perte du focus abandonne la saisie. Les suggestions associent historique et pages du projet ; les flèches permettent de choisir une suggestion. Le clic droit sur Précédent/Suivant ouvre l’historique ; celui sur Actualiser met en pause ou reprend l’auto-reload. Shift+clic demande une nouvelle URL de chargement (pas de garantie de purge de tous les caches). La largeur par défaut est 540 px, adaptée à l’espace disponible.

Les autres origines HTTP(S), y compris les autres serveurs locaux, sont proposées dans le navigateur système après confirmation. Les protocoles dangereux et chemins privés sont refusés. Les pages HTML du workspace sont vérifiées côté serveur avant navigation ; l’édition cible le fichier réellement affiché. Une navigation préparée en arrière-plan conserve l’ancienne page en cas d’échec détecté. Aucun formulaire POST n’est renvoyé automatiquement par la barre. Ce mode ne constitue pas un navigateur isolé pour sites non fiables : utiliser un projet de confiance.

## Tester PHP

1. Ouvrir un workspace de confiance et un fichier PHP enregistré. Utiliser PHP 8.0+ local ou un serveur Docker existant, détecté ou configuré explicitement (`visualWebBuilderDev.phpExistingServerUrl`, `visualWebBuilderDev.phpDocumentRoot`).
2. Lancer l’aperçu VWB (`Cmd+Option+B` ou `Ctrl+Alt+B`). VWB utilise son serveur local ou le relais vers le serveur existant. L’adresse publique de ce dernier est affichée dans la barre.
3. Édition ON : sélectionner un élément ; VWB vérifie automatiquement une règle CSS locale, puis utiliser les contrôles CSS. Les gestes sont disponibles sur certaines règles uniques, non conditionnelles. Édition OFF : naviguer, suivre les liens et soumettre les formulaires locaux. Enregistrer les fichiers dans VS Code pour actualiser.

Les règles partagées peuvent modifier plusieurs éléments ; Undo/Redo protège les changements plus récents. Les fichiers PHP, les styles inline générés et la structure dynamique restent protégés. Les modifications externes à VS Code et les changements de données MariaDB ne sont pas surveillés. Les requêtes GET et POST peuvent avoir des effets de bord : utiliser uniquement un environnement de développement.

## Installer l’extension (Windows / macOS)

1. Dans VS Code, ouvrir **Extensions**, puis le menu `…` et **Installer depuis un VSIX…**.
2. Sélectionner `Visual-Web-Builder-1.1.2-dev.4.vsix` et recharger VS Code si nécessaire.
3. Ouvrir un **projet de confiance** contenant un fichier `.html`, puis ouvrir ce fichier.
4. Lancer **Visual Web Builder: Ouvrir l’aperçu dans VS Code** (Mac : `⌘⌥B` ; Windows : `Ctrl+Alt+B`).
5. Activer **Édition ON** pour inspecter et éditer les éléments ; passer à **Édition OFF** pour naviguer normalement.

**Avant toute édition de fichiers, effectuer une sauvegarde ou un commit Git.** Les modifications effectuées depuis l’interface peuvent écrire dans les fichiers du projet.

## Fonctionnalités

- Inspecteur HTML/CSS visuel : sélection, diagnostics, édition et propriétés CSS détaillées.
- Déplacement et redimensionnement des éléments, menus contextuels, duplication/suppression protégées.
- Catégories CSS réorganisables, favoris, tooltips explicatifs et recherche.
- Animations combinées : déplacement du contour du bouton de catégorie (**290 ms**) et entrée des options (**220 ms**) ; prise en compte de la préférence de réduction des animations.
- Historique Undo/Redo, édition de texte et outils de navigation dans le projet.
- Docks Zoom/URL, console locale, accès DevTools Chromium et interface adaptée aux petites fenêtres.
- Bouton d’opacité `◐` entre « Réduire » et « Masquer » : curseur libre de 10 à 100 % par pas de 1 % (par exemple 74 %), sept repères visuels (10, 25, 40, 55, 70, 85 et 100 %), valeur exacte affichée directement dans le panneau, avec menu animé, sept repères cliquables, navigation clavier et bouton d’opacité toujours visible. Réglage appliqué au panneau principal et aux docks Zoom/URL. Opacité minimale : 10 %.
- Isolation de l’interface VWB via Shadow DOM pour limiter les interférences CSS avec le site.

## Compatibilité et mise à jour

- Compatibilité déclarée : **VS Code 1.95.0 ou supérieur** (selon la plage d’API déclarée dans `package.json`).
- L’identifiant technique reste `local-ben.visual-web-builder-dev` et les commandes/réglages restent `visualWebBuilderDev.*` pour **conserver les préférences et permettre la mise à jour** des versions DEV/RC déjà installées. Cette livraison est expérimentale.
- Les versions **1.1.0 et 1.1.1 STABLE** sont conservées séparément ; ce paquet ne remplace que l’installation VWB de même identifiant si vous l’installez.

## Sécurité : lire avant utilisation

VWB utilise un serveur local sur `127.0.0.1` et protège les modifications avec des contrôles de session et de chemin. **N’approuvez pas un projet HTML/JavaScript inconnu uniquement pour l’ouvrir dans VWB.** Le JavaScript de pages locales inspectées partage encore certaines capacités d’exécution avec le runtime de VWB : ce n’est **pas une sandbox pour des sites non fiables**. Voir `SECURITE-ET-LIMITES.md`.

La couverture automatisée n’équivaut pas à une certification de sécurité, ni à une validation exhaustive de toutes les configurations macOS/Windows.

## Documentation, code source et droits

La distribution du VSIX et des sources est préparée comme **livraison privée expérimentale**, sans publication automatique sur le Visual Studio Marketplace. Le code est diffusé **sans licence open source** (`UNLICENSED`) : sa mise à disposition ne donne pas, par elle-même, le droit de le redistribuer ou de le modifier. Les notices des composants tiers sont conservées, dont `vendor/ACORN-LICENSE.txt` dans les sources.

Voir `CHANGELOG.md`, `DISTRIBUTION-PUBLIQUE.md` et `SECURITE-ET-LIMITES.md`.

## Recompiler à partir des sources

Node.js récent (pas de dépendances npm requises pour l’assemblage du bundle) :

```sh
node tools/build.js
node --check dist/extension.bundle.js
node --test tests/*.test.js
```

Les fragments sous `src/` et `tools/parts.json` font autorité. Ne pas modifier directement `dist/extension.bundle.js` : le build vérifie la somme SHA-256 des fragments.

### Réglage d’opacité V1.1.1 STABLE
Le pourcentage est affiché dans l’en-tête du menu, sans bouton de fermeture supplémentaire. Seuls les chiffres modifiés défilent ; le symbole `%` reste immobile et, aux passages de dizaines/centaines, le roulement commence par les unités. Fermer avec `◐`, `Échap` ou un clic extérieur.

### Correctifs d’interface supplémentaires (1.1.1)
L’opacité reste stable pendant la réduction et la réouverture de VWB ; les cadres bleus de prévisualisation affichent des tirets animés dans le sens horaire. Le fil d’Ariane centre les éléments survolés et les fenêtres de recherche effacent leur surbrillance temporaire lorsque le pointeur quitte les résultats.

### Correctifs d’interface supplémentaires (1.1.1)
L’opacité reste stable pendant la réduction et la réouverture de VWB ; les cadres bleus de prévisualisation affichent des tirets animés dans le sens horaire. Le fil d’Ariane centre les éléments survolés et les fenêtres de recherche effacent leur surbrillance temporaire lorsque le pointeur quitte les résultats.

### Correctif d’interface et d’annulation (5 novembre 2026)
Le bouton d’opacité conserve un fond neutre et un symbole opaque ; le titre et les chiffres du panneau ne peuvent pas être sélectionnés. Les pointillés de survol restent animés sur la même cible. La prévisualisation des enfants restaure le défilement d’origine lorsque l’on quitte le menu sans choisir une cible. Undo/Redo sait restaurer les modifications clairement identifiables même si une autre zone du fichier a été éditée ; une modification ambiguë ou concurrente reste bloquée pour protéger le projet.

- Explorateur HTML : messages distincts pour une page sans éléments inspectables et un filtre sans résultat, avec effacement du filtre en un clic.
- Le symbole du bouton d’opacité reste aligné et visible dès le début de la réouverture après « Masquer ».

### Correctifs interface DEV.2

Le bouton PHP affiche son libellé complet. Le bouton d’opacité reste opaque (fond, bordure et symbole) avec survol neutre et suivi des transitions. La barre URL s’agrandit par son bord droit (gauche en disposition empilée) ; double-clic pour revenir à la largeur par défaut de 360 px, sous réserve de place disponible. La largeur choisie est mémorisée localement. En navigation, les catégories et sélecteurs État/Breakpoint restent visibles ; les modifications restent désactivées. En inspection PHP, Source ouvre une règle CSS locale validée, jamais une ligne PHP déduite du rendu. Un tooltip explique les cas indisponibles.

## Correctifs opacité et copie URL — 1.1.2-dev.2 (version conservée)

- Docks URL/Zoom : annulation du fondu de sécurité pendant les animations de masquage/réouverture ; les autres fondus respectent l’opacité choisie.
- Easter egg de copie URL : neuf niveaux progressifs, uniquement après disparition complète du message précédent. Les copies rapprochées prolongent le message sans avancer. Remise à zéro après 30 s sans copie réussie ou changement d’URL. Pas d’avancement si la copie échoue.
- Tooltip de copie : suppression dès pointerdown, inhibition pendant la confirmation et jusqu’au prochain survol réel ; respect de la préférence de réduction des animations.
- Validation : 7 suites Node.js ; Chromium, mesures image par image à 1350/720/490 px, opacité 25/57/10 %, neuf niveaux, copies rapides, échec simulé et retour du tooltip. Presse-papiers simulé ; validation VS Code native à faire.


## Easter egg de copie URL enrichi — 1.1.2-dev.2 (version conservée)

- 25 messages progressifs. Réinitialisation après 4 000 ms depuis la dernière copie réussie, ou changement d’URL. Les copies avant la fin du message prolongent le niveau actuel ; une copie échouée ne progresse pas.
- Animations supplémentaires : rebonds, balayages, halos, dégradés animés, effets de texte et étincelles. Respect de la préférence de réduction des animations.
- Le tooltip de l’adresse tronquée n’est autorisé que par un survol réel, jamais par le focus clavier ni la sélection technique du presse-papiers. Les confirmations de copie restent seules pendant leur affichage et leur fondu. Le focus et la sélection antérieurs sont restaurés après la copie de secours.
- Validation native VS Code à faire ; les tests Chromium utilisent un presse-papiers simulé.


## Correctif PHP : racine web et redirections (DEV.2)

- Détection du dossier `public` contenant le fichier PHP, y compris `www/public`. La racine du workspace reste utilisée pour surveiller les sauvegardes et les inclusions. Réglage `visualWebBuilderDev.phpDocumentRoot` : chemin relatif au workspace, vide pour détection automatique. Fermer et rouvrir l’aperçu après changement.
- L’URL initiale, les actions de formulaire, les ressources CSS et les redirections relatives/absolues locales suivent la racine web. Les chemins hors de cette racine ne sont pas servis.
- Titre du document et URL courante transmis à la webview ; rechargement PHP par GET sur la page réellement affichée, sans renvoyer automatiquement le POST. Message explicite en cas de fichier introuvable ou de réponse HTML vide en navigation.
- Tests : 8 suites Node.js dont PHP 8.4 réel, scénario imbriqué `www/public` avec POST, cookie, redirection et titre du dashboard, CSS et surveillance du workspace ; Chromium CSS et messages de titre via transport/API simulés. Validation native VS Code/macOS et projet original à faire. Le serveur PHP intégré n’interprète pas les règles Apache `.htaccess` ; les routes réécrites nécessitent un futur support spécifique.

## Correctif hauteur du panneau — 1.1.2-dev.2 (28 novembre 2026)

- Unifie le calcul de la hauteur du tiroir et de la compensation du chrome entre les modes édition/inspection et navigation. Les catégories et le footer restant visibles en navigation locale HTML/PHP, leur hauteur n’est plus retranchée à la prise de poignée ni ajoutée pendant le glissement ou le retour élastique.
- La hauteur choisie est commune aux modes, conservée à la fin du geste et mémorisée par le mécanisme existant. Le redimensionnement garde ses limites et son rebond habituel.
- Test de régression Chromium : HTML et configuration PHP, 1350 et 720 px, changements de mode, prise de poignée sans saut, suivi du pointeur, limites et retour élastique, valeur sauvegardée. Huit suites Node.js, tests Chromium interface et PHP avec transport simulé réussis. Validation native VS Code sur macOS à faire.


## DEV.2 — Docker et gestes CSS PHP (30 novembre 2026)

- En workspace approuvé, détection Docker Compose en cours d’exécution via `docker compose ps --format json` et montages bind reconnus. VWB utilise un relais HTTP local vers le port publié ; aucun démarrage/arrêt de conteneur. La racine Apache principale est détectée si `apache2ctl` la retourne. Si la configuration est ambiguë, choisir explicitement `visualWebBuilderDev.phpExistingServerUrl` et `visualWebBuilderDev.phpDocumentRoot`. Ouvrir une page PHP sous la racine web, pas un fichier de configuration interne.
- Le serveur PHP intégré reste disponible en dehors de Docker. Pour l’utiliser malgré un fichier Compose, désactiver `visualWebBuilderDev.phpAutoDocker`.
- En inspection PHP, sélectionner un élément puis une règle CSS locale vérifiée ; les contrôles CSS usuels écrivent cette règle. Les règles partagées affectent tous les éléments correspondants, potentiellement sur d’autres pages. Les poignées et Alt-glisser sont disponibles pour une seule cible correspondant à une règle unique hors contexte conditionnel. Les gestes sont enregistrés dans une transaction CSS annulable. Aucune modification des fichiers PHP ou du HTML généré. Pas de création automatique de sélecteur CSS, de gestes multiples ni de simulation des états/breakpoints PHP dans cette version.
- Sur serveur existant, la feuille CSS servie doit correspondre exactement au fichier local ; les feuilles générées/minifiées ou externes restent protégées. Le relais accepte HTTP loopback, GET/HEAD/POST et les redirections locales ; les applications avec URL absolues, cookies de domaine/HTTPS, CSP, WebSockets ou configurations de vhosts particulières peuvent nécessiter des adaptations. Il ne reproduit pas toutes les fonctions d’un reverse proxy. Les protections VWB n’isolent pas le JavaScript d’un projet approuvé du runtime injecté.
- Tests : 9 suites Node.js (détection Docker simulée, serveur HTTP réel pour le relais, PHP intégré), Chromium avec passerelle simulée pour l’API VS Code et le transport, édition CSS ordinaire et gestes. Docker Desktop et VS Code macOS non disponibles dans l’environnement de test.


## DEV.2 — Source CSS Apache/Docker et actualisation PHP (30 novembre 2026)

- Si la racine Apache principale ne correspond pas à celle du site, VWB vérifie des chemins locaux bornés (dont `www/public`) et n’autorise la source/édition CSS que si un seul fichier canonique correspond octet pour octet à la feuille renvoyée par Apache. Les chemins ambigus, les feuilles externes, modifiées sans sauvegarde ou générées restent protégés. En cas d’ambiguïté, configurer `phpDocumentRoot` avec la racine exacte puis rouvrir l’aperçu.
- Les événements de sauvegarde VS Code sont sérialisés avec les requêtes et conservés pendant les gestes. Une révision indépendante du rendu PHP empêche une sauvegarde CSS ultérieure de masquer une sauvegarde PHP. Les feuilles CSS sont actualisées sans réexécuter la page ; le relais demande une réponse non mise en cache. Les actualisations CSS successives retrouvent la feuille active après remplacement. Une connexion SSE PHP interrompue peut basculer vers des vérifications périodiques bornées en cas d’échec.
- Un rechargement PHP utilise une nouvelle requête GET : une donnée de session à usage unique (message flash) peut disparaître normalement. Les changements de données MariaDB seuls et les modifications externes à VS Code ne sont pas surveillés dans cette DEV. Le bouton Source vise les règles CSS locales vérifiées, pas le code PHP qui produit un élément dynamique.
- Validation : 10 suites Node.js, dont racine Apache incorrecte reproduite avec un vrai relais HTTP, ouverture de source, édition et refus des ambiguïtés ; deux tests Chromium PHP avec transport/API VS Code simulés, dont sauvegardes pendant un geste et sauvegardes PHP/CSS successives. Docker Desktop et VS Code macOS restent à valider sur le projet réel.

## Correctifs inspection, source CSS et URL (DEV.2)

- Menu général sur le fond PHP, bascule inspection/navigation correcte ; clic droit sur un élément sélectionnable conserve les actions d’inspection.
- Effacement des survols et infobulles à la sortie du viewport, à la perte de focus VS Code et au changement de visibilité ; pas de restauration par scroll à partir de coordonnées invalidées. La sélection volontaire est conservée.
- Règles CSS locales : choix explicite par occurrence et nombre d’occurrences vérifié, sélection initiale des règles actives et spécifiques, essai des alternatives, mémorisation par élément lors du changement de catégorie. Valeurs et priorité des contrôles habituels liées à la règle choisie. Source ouvre la règle CSS vérifiée, pas la logique PHP. Les ambiguïtés restantes, fichiers non vérifiés, code PHP, styles inline et éléments sans règle locale restent protégés.
- Infobulle URL : mesure du texte affiché et de la largeur intérieure, réévaluation au redimensionnement et au changement d’adresse.
- Tests : 10 suites Node, test PHP CSS/gestes/occurrences/menu/focus (serveur PHP réel et API VS Code simulée), test Chromium de largeur URL et sortie du survol. Docker réel et VS Code macOS non disponibles.

## Navigation externe et harmonisation des boutons

- Précédent, Suivant et Actualiser : 29 × 29 px, identiques à Copier et Réduire la barre URL.
- Nouveau choix « Navigateur VS Code » : ouverture dans un onglet natif distinct via `workbench.action.browser.open`, si cette commande est disponible. L’aperçu VWB n’est pas remplacé ; aucun accès aux commandes d’édition n’est accordé au site externe par ce chemin.
- Les adresses HTTP(S) sont validées côté serveur ; les identifiants dans l’URL, protocoles non autorisés et requêtes sans jeton valide sont refusés. En cas d’indisponibilité du navigateur intégré, un message explique le recours au navigateur système.
- Validation : 11 suites Node.js, test Chromium simulé HTML/PHP (5 boutons à 29 × 29 px et transmission de la destination). L’ouverture native dans VS Code/macOS n’a pas été exécutée dans cet environnement.

## Navigation intelligente, zoom et titre vivant — DEV.2

- Les domaines nus (google.com), adresses locales et recherches textuelles sont reconnus ; les extensions de fichiers usuelles et chemins explicites restent relatifs. Les sites externes passent toujours par le dialogue d’ouverture dans un navigateur séparé.
- Indicateur HTML/PHP : infobulle contextuelle au survol, avec serveur et capacités d’édition, respect de l’opacité. Nettoyage du survol de page lors de la sortie du pointeur ou de la perte du focus, y compris via la fenêtre hôte ; la sélection est préservée.
- Barre URL : largeur normale et reset de 460 px au lieu de 540 px ; largeur personnalisée antérieure supérieure à 540 px conservée ; boutons 29 px inchangés. Adaptation aux fenêtres étroites conservée.
- Zoom : chiffres roulants indépendants, sens selon la variation, décalage 34 ms des chiffres modifiés, symbole % fixe, affichage compact également animé. Le compteur d’opacité dispose aussi d’une finalisation de secours si l’événement de fin d’animation manque.
- Titre Visual Web Builder : 12 familles de chorégraphies, tirage sans répétition avant épuisement du lot, palettes et tempos variables, animation par lettre et logo, intervalles aléatoires de 14 à 32 secondes et animation au survol. Retour au titre neutre, suspension hors focus/masquage et respect de la réduction des mouvements.
- Validation : 11 suites Node.js, tests Chromium locaux/simulés de navigation, 12 familles, zoom, hover, tooltip, redimensionnement, déclenchement automatique et réduction des mouvements. Le test d’opacité attend désormais la stabilisation réelle du compteur et passe à 1440/720 px. VS Code natif/macOS et Docker réel non validés ; parcours complet des 25 niveaux de copie non rejoué.


## DEV.2 — 58 animations autonomes du titre (1er décembre 2026)

- Les 18 familles précédentes sont conservées. Les 40 nouvelles familles sélectionnées sont implémentées : Matrix Decode, RGB Glitch, Terminal Boot, Cyber Scanner, Binary Overload, Pixel Reconstruction, CRT Monitor, CSS Compilation, Gravity Failure, Domino Effect, Elastic Letters, Magnetic Field, Water Surface, Seismic Wave, Paper Fold, Liquid Metal, Solar Eclipse, Northern Sky, Phoenix, Frozen Crystal, Supernova, Lightning Strike, Black Hole, Bioluminescence, Letter Roulette, Ghost Writing, Ink Drop, Neon Sign, Shadow Dance, Mirror Dimension, Chromatic Rain, Invisible Artist, VWB Respawn, Living Logo, Chameleon, Time Rewind, Stealth Mode, Developer Mode, Multiverse, Chaos Engine.
- 50 familles ordinaires dans un sac mélangé ; les 8 dernières familles exceptionnelles dans un sac distinct. Tirage exceptionnel à 12 % lorsqu'au moins quatre animations ordinaires ont eu lieu depuis le dernier effet exceptionnel (part effective inférieure à 12 %). Variations de couleurs, ordre, intensité, durée, mouvement et particules. Chaos Engine mélange trois signatures compatibles ; Multiverse attribue un effet différent à chacun des trois mots.
- Déclenchement automatique : première attente 1,5–3 s, puis 4–28 s après chaque effet (75 % des pauses entre 4 et 12 s). Les animations historiques gardent leurs cinq intensités ; les familles narratives ont une durée minimale pour être lisibles et les effets exceptionnels privilégient les durées longues. Aucun nouveau déclenchement au survol.
- Les glyphes temporaires, reflets, particules, curseurs et scanners sont des décorations DOM/CSS hors flux, non interactives et masquées aux technologies d'assistance. Les effets de désintégration et de tracé sont des interprétations CSS, pas une rasterisation physique des lettres. Nettoyage à la fin, au masquage et si la réduction des mouvements est activée. Aucun changement de largeur du titre dans les tests.
- Le mécanisme de reprise automatique et le correctif du tooltip d’actualisation de la version précédente sont conservés.
- Validation locale : 11 suites Node.js ; Chromium, 58 familles déclenchées individuellement avec horloge contrôlée, nettoyage et géométrie, 2 500 tirages du planificateur, respect de la réduction des mouvements ; 36 déclenchements du moteur historique, départ réel et récupération d’une promesse WAAPI bloquée ; tooltip de reload HTML et PHP. Toutes les combinaisons aléatoires de paramètres n'ont pas été exhaustivement testées. VS Code natif/macOS et Docker réel non disponibles pour cette livraison ; pas de nouveau test complet des 25 niveaux de copie.
- Version inchangée : 1.1.2-dev.2. La STABLE publique n'est pas modifiée.

## DEV.2 — Coupure de courant, notifications et PHP (1 décembre 2026)

- Nouvelle famille Power Outage : 2 à 3 baisses de luminosité localisées au titre/logo, coupure commune puis rallumage des lettres à des moments et vitesses variables. 59 familles, cadence automatique inchangée, réduction des mouvements respectée.
- Notifications en haut au centre, une à la fois avec file d’attente bornée, slide entrée/sortie, couleurs information/avertissement/succès, minuteur et fermeture. Glisser le corps vers le haut pour écarter, retour animé si geste insuffisant. Position fixe ; les anciennes positions sauvegardées ne sont plus utilisées.
- Mode lecture PHP identique au HTML. Création explicite d’une règle CSS locale pour un élément sans règle identifiable, sur une feuille liée vérifiée et un sélecteur simple unique sur la page (ID, classe, balise), historique/Undo, puis contrôles CSS et gestes existants. Une règle peut affecter d’autres pages. Les modifications de structure, de texte dynamique, de logique PHP, les états simulés et les gestes sur règles partagées/conditionnelles restent limités/protégés.
- Survol : contrôle de la géométrie et de la fraîcheur des événements réels, gestion de la perte de focus/visibilité et sorties côté hôte, garde des mises à jour différées. En secours un survol non renouvelé expire après 4,5 s, ou 1,5 s lorsque le document n’a pas le focus. Même un pointeur immobile peut donc nécessiter un léger mouvement pour réafficher le tooltip. La sélection volontaire est conservée.
- Tests : 11 suites Node.js, 59 familles WAAPI et tirages, tests Chromium de création de règle CSS PHP avec serveur réel et API VS Code simulée, notifications/glissements et hover à 720/1350 px, tooltip reload et troncature URL. macOS/VS Code natif et Docker réel non validés.
