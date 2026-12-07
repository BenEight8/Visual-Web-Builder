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


## DEV.25 — retour au placement latéral DEV.22
- Annulation du rapprochement des barres URL et Zoom introduit en DEV.23 : en disposition latérale, ancrage aux bords de la fenêtre (12 px), poignée URL à droite et sens du redimensionnement restauré.
- Seuils, animations, en-tête adaptatif et easter egg DEV.24 conservés.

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


## DEV.17 — interactions et navigation source
- Titre interactif : halo arc-en-ciel local au pointeur ; la chorégraphie aléatoire est interrompue au survol et reprend après sortie.
- Poignée horizontale gauche, largeur centrée et bornée, barres liées, double-clic de réinitialisation.
- URL : détection du texte tronqué à la limite du pixel ; zoom : tooltip basé sur le pas réel.
- Édition texte : poignées désactivées immédiatement ; notifications : compteur réinitialisé et suspendu au survol.
- Catégories : slide de 300 ms, tooltip conservé au clic.
- Source PHP : correction du filtrage des classes dans le runtime compilé ; aucun basculement automatique vers CSS (Alt + clic reste explicite).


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

## Titre autonome — cadence accélérée (DEV.2, 1 décembre 2026)

- Premier départ : 1,5 à 3 s. Après chaque animation complète, pause aléatoire : 4–7 s (30 %), 7–12 s (45 %), 12–20 s (20 %), 20–28 s (5 %). Ces délais remplacent ceux de la version précédente. Les 18 familles et les cinq intensités restent inchangées.
- Délai de secours calculé selon la durée réelle prévue de la chorégraphie (+450 ms) : une promesse de fin non résolue ne peut plus bloquer les déclenchements suivants. Un seul cycle actif, reprise rapide après retour à la visibilité, sans survol ni focus requis. Préférence de réduction des mouvements toujours respectée.
- Validation : 11 suites Node.js, 36 effets en Chromium avec horloge accélérée, 2 000 tirages de cadence, 1 000 tirages d’intensité, démarrage automatique en temps réel (2,66 s), récupération avec promesse de fin volontairement bloquée. Intégration native VS Code/macOS non testée ; autres fonctions non retestées dans ce correctif ciblé.

## Titre autonome — DEV.2 (1 décembre 2026)

- Le titre s’anime automatiquement, indépendamment du survol, de la sortie du pointeur et du focus de l’éditeur. Le survol conserve seulement un accent de couleur statique. Le moteur s’arrête lorsque VWB est masqué/réduit, la page invisible ou la préférence de réduction des mouvements active.
- Premier départ aléatoire après 8 à 18 s. Après chaque animation complète, silence aléatoire : 12–30 s (20 %), 35–80 s (50 %), 90–160 s (25 %), 180–240 s (5 %). Aucune superposition des séquences.
- 18 familles de chorégraphies, mélangées sans répétition avant épuisement du lot. Cinq intensités pondérées (micro, petite, moyenne, grande, rare), nombre de lettres, palettes, délais, durée, mouvement, luminosité et logo variables. Durées nominales 380 ms à 12 s selon le niveau ; durée effective ajustée par le séquencement. Retour à la couleur neutre sans changement de largeur du titre. Pas de flash rapide.
- Validation : 11 suites Node.js ; Chromium avec horloge accélérée et Web Animations réelles : 36 déclenchements automatiques, 18 familles par lot, couleurs, taille stable, perte de focus simulée et réduction des mouvements ; échantillonnage de 2 000 intervalles et 1 000 intensités. Test combiné navigation HTML/PHP, tooltip, zoom, redimensionnement de la barre URL et survol de page réussi. Le comportement natif dans VS Code/macOS reste à vérifier ; les 25 niveaux de copie ne sont pas rejoués dans ce correctif ciblé.

## Navigation unifiée — 1.1.2-dev.2 (30 novembre 2026)

- Barre d’adresse éditable, suggestions locales et historique, raccourci Cmd/Ctrl+L, validation Entrée, annulation Échap/perte de focus. Précédent, Suivant et Actualiser/Arrêter déplacés dans la barre sans réduction de leurs dimensions ; largeur par défaut 540 px, poignée et reset conservés.
- Navigation sur le serveur courant ; autres origines HTTP(S) ouvertes dans le navigateur système après confirmation. Protocoles dangereux, chemins réservés, fichiers HTML hors workspace et liens symboliques sortants refusés. Pas de changement automatique de serveur ni de conversion HTML/PHP dans un même aperçu.
- Préparation de la nouvelle page en arrière-plan ; conservation de la page actuelle lors des erreurs détectées. Pas de répétition automatique d’un POST. Les écritures HTML/CSS et Source ciblent la page HTML affichée, plutôt que le fichier initial.
- Pause/reprise de l’auto-reload par clic droit sur Actualiser, Shift+clic pour contourner le cache de l’URL du document, historique de navigation et indicateur de chargement. Adresse publique Docker affichée. Indicateur HTML/PHP/Web près de la version et bouton Édition ON/OFF unifié ; restrictions PHP conservées.
- Validation : 11 suites Node.js, dont un test HTTP de navigation et d’édition sur deux pages. Tests Chromium hors ligne de la saisie HTML/PHP, suggestions, validation, annulation, pause, largeur, opacité, tooltip et édition CSS/gestes PHP. Le test de hauteur HTML 1350 px a passé avant expiration de la commande de tests parallèles. Navigation réelle iframe VS Code/macOS non validée (restrictions réseau de l’environnement). Le code de l’easter egg de copie est conservé ; la progression complète des 25 niveaux n’a pas été retestée ici.

## Correctif hauteur du panneau — 1.1.2-dev.2 (28 novembre 2026)

- Unifie le calcul de la hauteur du tiroir et de la compensation du chrome entre les modes édition/inspection et navigation. Les catégories et le footer restant visibles en navigation locale HTML/PHP, leur hauteur n’est plus retranchée à la prise de poignée ni ajoutée pendant le glissement ou le retour élastique.
- La hauteur choisie est commune aux modes, conservée à la fin du geste et mémorisée par le mécanisme existant. Le redimensionnement garde ses limites et son rebond habituel.
- Test de régression Chromium : HTML et configuration PHP, 1350 et 720 px, changements de mode, prise de poignée sans saut, suivi du pointeur, limites et retour élastique, valeur sauvegardée. Huit suites Node.js, tests Chromium interface et PHP avec transport simulé réussis. Validation native VS Code sur macOS à faire.

## Easter egg de copie URL enrichi — 1.1.2-dev.2 (version conservée)

- 25 messages progressifs. Réinitialisation après 4 000 ms depuis la dernière copie réussie, ou changement d’URL. Les copies avant la fin du message prolongent le niveau actuel ; une copie échouée ne progresse pas.
- Animations supplémentaires : rebonds, balayages, halos, dégradés animés, effets de texte et étincelles. Respect de la préférence de réduction des animations.
- Le tooltip de l’adresse tronquée n’est autorisé que par un survol réel, jamais par le focus clavier ni la sélection technique du presse-papiers. Les confirmations de copie restent seules pendant leur affichage et leur fondu. Le focus et la sélection antérieurs sont restaurés après la copie de secours.
- Validation native VS Code à faire ; les tests Chromium utilisent un presse-papiers simulé.

## Correctifs opacité et copie URL — 1.1.2-dev.2 (version conservée)

- Docks URL/Zoom : annulation du fondu de sécurité pendant les animations de masquage/réouverture ; les autres fondus respectent l’opacité choisie.
- Easter egg de copie URL : neuf niveaux progressifs, uniquement après disparition complète du message précédent. Les copies rapprochées prolongent le message sans avancer. Remise à zéro après 30 s sans copie réussie ou changement d’URL. Pas d’avancement si la copie échoue.
- Tooltip de copie : suppression dès pointerdown, inhibition pendant la confirmation et jusqu’au prochain survol réel ; respect de la préférence de réduction des animations.
- Validation : 7 suites Node.js ; Chromium, mesures image par image à 1350/720/490 px, opacité 25/57/10 %, neuf niveaux, copies rapides, échec simulé et retour du tooltip. Presse-papiers simulé ; validation VS Code native à faire.

## Correctifs interface — 1.1.2-dev.2 (version conservée)

- Libellé PHP sans débordement, bouton d’opacité entier à 100 % et survol neutre.
- Barre URL extensible et mémorisée, double-clic de retour animé au défaut, contraintes responsives conservées.
- Catégories et sélecteurs État/Breakpoint visibles en navigation.
- Éditeur de règle CSS plus explicite ; Source ouvre uniquement une règle PHP/CSS locale vérifiée (ou une source HTML identifiable en mode HTML).
- Tests de régression PHP, Source, largeur URL, navigation et opacité.

## 1.1.2-dev.2 — édition CSS locale sur PHP (24 novembre 2026)

- Panneau de sélection explicite des règles CSS correspondantes au rendu PHP, propriétés et valeurs source, application sur fichier .css local et actualisation des styles.
- Indication du nombre d’éléments correspondants ; une règle partagée peut affecter d’autres pages. Règles conditionnelles identifiables prises en charge.
- Historique de session, Undo/Redo et refus si le fichier ne correspond plus à l’état attendu ; aucun changement PHP/HTML, pas de gestes directs en PHP.
- Routes CSS dédiées, contrôle du chemin réel, du jeton, de l’empreinte du fichier et des documents non enregistrés. Règles ambiguës et CSS complexe protégés.
- Tests : sept suites Node.js, PHP réel, Chromium avec relais CSS/HTTP hors VS Code. Validation native à faire.
- V1.1.1 STABLE et DEV.1 inchangées.

## 1.1.2-dev.1 — aperçu PHP initial (24 novembre 2026)

- Serveur PHP local automatique (PHP 8+), exécution réservée aux workspaces approuvés.
- Inspection du HTML généré, recherche, fil d’Ariane, lecture des styles et mode navigation GET.
- Actualisation à la sauvegarde ; CSS actualisé via le mécanisme existant.
- Interdiction serveur des mutations source PHP/CSS en mode PHP ; arrêt du processus à la fermeture normale de l’aperçu.
- Tests d’intégration HTTP avec PHP réel et test Chromium du rendu avec hôte simulé.
- V1.1.1 STABLE inchangée.

## Correctifs V1.1.1 STABLE — 16 novembre 2026 (explorateur HTML et opacité)

- Explorateur HTML : un affichage dédié lorsque la page ne contient aucun élément inspectable, distinct du cas « aucun résultat » après filtrage.
- Recherche HTML : bouton « Effacer la recherche » dans l’état vide, sans perturber la navigation clavier des éléments réellement trouvés.
- Icône d’opacité ◐ : reste visible et alignée sur son bouton dès les premières images de réouverture après « Masquer », en suivant l’animation de VWB ; reste invisible pendant le masquage.
- Numéro de version technique conservé : 1.1.1 STABLE ; V1.1.0 STABLE non modifiée.

## Correctifs V1.1.1 STABLE — 5 novembre 2026 (interface et historique)

- Bouton d’opacité : même fond et bordure neutres que « Réduire » et « Masquer », avec survol conservé ; l’avatar opaque ne dessine plus de carré coloré et suit la réduction/réouverture du panneau.
- Titre « Opacité des interfaces » et chiffres du pourcentage non sélectionnables.
- Pointillés de survol : l’animation horaire ne se réinitialise plus lorsque le pointeur se déplace sur le même élément HTML.
- Explorateur d’enfants : retour à la position de scroll antérieure lorsque le pointeur quitte les éléments prévisualisés, sans annuler une sélection volontaire.
- Historique Undo/Redo : récupération prudente des portions modifiées lorsque d’autres parties du fichier ont changé ; annulation toujours refusée si la cible exacte est ambiguë ou a été réécrite.
- Tests de non-régression spécifiques ajoutés ; V1.1.0 STABLE inchangée.

## Correctif V1.1.1 STABLE (centrage des docks et icône d’opacité)

- Boutons compacts Zoom et URL centrés géométriquement dans leur barre, tout en conservant les transitions et largeurs actuelles.
- Symbole d’opacité à 100 % masqué dès le démarrage de l’animation de fermeture de VWB, puis repositionné à la fin de sa réouverture.

- Correctif V1.1.1 STABLE (5 novembre 2026) : opacité libre par pas de 1 % de 10 à 100 %, sept repères visuels, tooltip de pourcentage placé à 7 px au-dessus du menu et animations d’entrée/sortie du menu et de la bulle.
- Correctif V1.1.1 STABLE : opacité VWB réglable sur 7 crans de 10 à 100 % (pas de 15 %), menu flottant ancré à hauteur des tooltips ; suppression du mode 0 %.
## 1.1.1 — STABLE publique (correctif du 4 novembre 2026)

- Pendant l'édition de texte au double-clic, les flèches gauche/droite/haut/bas conservent leur navigation native dans `contenteditable` ; les événements ne remontent plus aux autres raccourcis lors de l'édition.
- Nouveau réglage compact dans la barre principale, entre « Réduire » et « Masquer » : opacité commune au panneau VWB, à la barre Zoom et à la barre URL (7 crans : 10, 25, 40, 55, 70, 85 et 100 %). Préférence mémorisée localement, jamais inférieure à 10 %.
- Anciennes animations et fonctionnalités de la 1.1.1 STABLE conservées ; identifiant et numéro de version inchangés. Ce correctif ne touche pas à la 1.1.0 STABLE.
- Tests Chromium ciblés sur le clavier, les sept crans d'opacité et le glissement de la réglette ; validation réelle de la Webview VS Code à confirmer.

## 1.1.1 — STABLE publique (4 novembre 2026)

- Livraison stable fondée sur **1.1.1-dev.9**, **sans modification des fonctions** par rapport à la DEV.9 validée.
- Double animation de changement de catégorie : contour de sélection coulissant (**290 ms**) et entrée discrète des options (**220 ms**).
- Améliorations des menus contextuels, tooltips, poignées, catégories, interactions HTML et protection contre les sélections involontaires issues des DEV.1 à DEV.9.
- Métadonnées et documentation de distribution mises à jour pour la **1.1.1 STABLE** ; identifiant technique et préférences conservés pour compatibilité.
- V1.1.0 STABLE conservée ; publication sur le Marketplace **non réalisée** par cette livraison.

## 1.1.1-dev.9 — 4 novembre 2026
- Restauration d’un glissement léger (10 px) et d’un fondu (220 ms) lors de l’affichage des options après un changement réel de catégorie ; direction adaptée à l’ordre actuel des boutons.
- Le cadre de sélection mobile de la DEV.8 est conservé à l’identique (290 ms) : les deux animations sont simultanées et indépendantes.
- Pas d’animation sur les simples modifications/rafraîchissements des champs ; clics rapides gérés, option `prefers-reduced-motion` respectée.
- V1.1.0 STABLE intacte.

## 1.1.1-dev.8 — 4 novembre 2026
- Nouvelle version basée à l’identique sur la 1.1.1-dev.7 corrigée : glissement du cadre de sélection entre les boutons des catégories CSS (sans animation du panneau des options).
- Changement du numéro de version et des métadonnées de distribution uniquement, aucune modification de la logique fonctionnelle.
- La V1.1.0 STABLE reste intacte.

## 1.1.1-dev.7 (retouche du 4 novembre 2026)
- Animation corrigée : le cadre du bouton de catégorie sélectionné glisse horizontalement vers le bouton de destination, avec adaptation de sa largeur. Les options ne sont plus animées.
- Suivi du cadre après centrage, redimensionnement, réordonnancement et défilement de la barre des catégories. Réduction des mouvements respectée.
- Aucun changement de version, de commandes, ni de fonctions d’édition.

## 1.1.1-dev.7 — 4 novembre 2026

- Poignée de hauteur : tooltip stabilisé pendant l'appui, le déplacement et le relâchement sur la poignée. Correction de la détection du pointeur à travers le Shadow DOM (évite le flash instantané).
- Menu contextuel des catégories : centrage des titres de sections, du libellé de catégorie et des textes d'action, sans bouger les icônes de gauche ni le compteur de position.
- Fermeture du menu : sortie animée fade-down de 170 ms, contenu conservé jusqu'à la fin du fondu ; réouverture rapide sans animation résiduelle.
- Navigation entre les catégories : glissement horizontal directionnel sur 260 ms, léger fondu, annulation propre lors des clics rapides ; compatibilité `prefers-reduced-motion`.
- Régressions Chromium sur les interactions, en complément des cinq suites Node.js existantes.

## 1.1.1-dev.6 (correctif sans changement de version)
- La poignée du menu flottant d’édition de texte capte maintenant correctement les pointeurs, avec `grab` / `grabbing`, maintien hors de la poignée et position sauvegardée.
- Suppression du bouton « Éditer le texte directement dans la page » et de son indication de double-clic dans la catégorie HTML (les autres accès restent disponibles).
- Tooltips des catégories : le titre présente le nombre d’options cataloguées, les favoris suivant la liste en cours.
- Harmonisation du survol des intitulés des champs HTML et « HTML interne » (Avancé) avec les libellés CSS (`cursor: help` + couleur).

## V1.1.1-dev.6 — 3 novembre 2026
- Menus contextuels réorganisés, BODY protégé, actions redondantes retirées.
- Tooltips de catégories centrés avec fade montée/descente.
- Transition visuelle en entrant/sortant de la sécurité responsive.
- Correction du toast de copie du sélecteur CSS dans les menus contextuels.
- Menu de catégories harmonisé avec les menus VWB.

## 1.1.1-dev.5 — Catégories CSS et synchronisation HTML sans reload
- Survol des catégories : mini-tooltip explicatif à 500 ms, contenu contextualisé et placé sans débordement.
- Menu contextuel des catégories : réorganisations rapides et rétablissement de l'ordre d'origine, persistants.
- Appui long : main fermée dès le geste armé ; annulation immédiate si le pointeur quitte la catégorie initiale avant de commencer le glisser.
- Poignée de hauteur : au seuil, barre verte oscillante sans contour ni halo.
- Après duplication/suppression HTML source, synchronisation des nœuds et styles connus sans rechargement dans les cas compatibles, afin de conserver console et état JavaScript. Les cas nécessitant une réexécution de scripts restent prudents.
- V1.1.0 STABLE intacte. Détails et limites : `docs/DEV111-DEV5-REGRESSION-TESTS.md`.

## 1.1.1-dev.4 — Suppression et poignée VWB
- Menu contextuel : catégories cohérentes, retrait de « Centrer l’élément » / « Afficher au centre de l’aperçu » et « Modifier le texte » rangé dans l’édition.
- Suppression : prise en charge sûre des chemins de geste CSS `.classe`, `#id`, `:nth-of-type` ; réindexation des éléments restants (y compris les ancêtres numérotés) dans la même transaction.
- Poignée du panneau : état `grabbing` et apparence active verrouillés dès pointerdown jusqu’au relâchement, même après mouvement latéral.
- Seuil déployer/réduire : halo vert et oscillation de la poignée synchronisés avec le tooltip, avec désactivation si « réduire les animations » est activé.
- 7 tests de non-régression sur la conservation des styles CSS lors des suppressions.

## 1.1.1-dev.3 — Sécurité des gestes et placement des poignées

- Survoler **n’importe quel point d’un segment orange** active l’éclairage et le grossissement du point médian associé, sans devoir pointer directement sur ce rond.
- Les huit points restent centrés sur la bordure orange, sans déplacement initial lors de la prise : mêmes coordonnées avant et pendant le geste, même à faible zoom.
- Clic sans mouvement sur un point/segment : ne sélectionne plus involontairement l’élément HTML sous le contour ; clic natif reciblé également filtré.
- Pendant le redimensionnement de la hauteur du panneau VWB : arrêt des surlignages et fiches de survol des éléments HTML sous la poignée.
- Poignée de hauteur VWB : curseurs `grab` au repos et `grabbing` dès le maintien jusqu’au relâchement, y compris pendant capture externe.
- Infobulles de la barre Zoom (à droite) et URL (à gauche) : positionnement réajusté aux limites visibles du viewport, mesure réelle des dimensions, `box-sizing:border-box` pour éviter les débordements en fenêtre étroite.
- Reprise directe sur la base 1.1.1-dev.2 ; V1.1.0 STABLE préservée.

## 1.1.1-dev.2 — Redimensionnement, infobulles et sécurité responsive

- Les gestes de déplacement/redimensionnement sauvegardés dans un bloc CSS `<style>` mettent à jour ce bloc directement dans l'aperçu, sans recharger l'iframe ni effacer la console JavaScript du projet. CSS externe synchronisé comme auparavant, historique Undo/Redo conservé.
- Les huit poignées s'illuminent et s'agrandissent au survol, y compris lors de la prise par un segment de bord. La poignée active garde sa lueur et sa taille jusqu'à la fin du geste ; les angles suivent désormais le même comportement.
- Les infobulles Zoom/URL utilisent une largeur intrinsèque stable en fenêtre étroite, avec retour à la ligne entre les mots plutôt que lettre par lettre.
- En sécurité responsive, l'action de bascule d'édition du menu contextuel est désactivée et indiquée « (espace réduit) ».
- V1.1.0 STABLE intacte. Changements limités à cette branche de développement.

## 1.1.1-dev.1 — Correctifs de redimensionnement et de superposition

- Correction de `ReferenceError: el is not defined` pendant le redimensionnement d’un élément (la géométrie est calculée sur la cible du geste).
- La poignée ou le point médian du bord actif reste illuminé pendant toute la manipulation, même lorsque le pointeur s'éloigne de sa position initiale ; retour à l'état normal à la fin ou à l'annulation.
- Le contour orange de sélection et ses poignées restent sous les barres Zoom et URL, comme le contour bleu au survol.
- Aucun changement de logique de l'éditeur V1.1.0 STABLE ; version de développement séparée.

# Changelog — Visual Web Builder

## 1.1.0 — STABLE (distribution privée, 3 novembre 2026)

Version stable interne préparée à partir de **1.1.0-rc.1**, elle-même basée sur la **1.1.0-dev.56** validée par l'utilisateur. **Aucun changement fonctionnel** entre RC.1 et cette livraison ; le manifeste, la documentation et les archives ont été finalisés.

### Édition et interface

- Inspection visuelle HTML/CSS, historiques Undo/Redo, menus contextuels et recherche.
- Catégories CSS personnalisables, Favoris, réorganisation et centrage adaptatif.
- Docks Zoom/URL animés et responsive, mode compact de sécurité et tooltips stabilisés.
- Rechargements plus fluides, conservation des états masqués, raccourcis macOS/Windows dont `⌘R`, et presse-papiers texte.
- Shadow DOM et top layer Chromium : isolation visuelle renforcée face aux règles CSS du site.

### Durcissement de la RC.1 inclus

- Jeton de session pour les requêtes de modification HTTP locales, vérification des origines et des formats.
- Refus des modifications hors du dossier approuvé et des chemins réels non autorisés.
- Confirmation avant écriture dans le presse-papiers via le secours privilégié VS Code ; CSP Webview resserrée.

### Validation connue

- Utilisateur sur macOS : **7/7 tests rapides de non-régression** réussis sur DEV.56 ; **115 tests CSS initiaux et 68 tests avancés/dynamiques** validés après corrections ; RC.1 déclarée fonctionnelle sur Mac.
- Tests automatisés RC.1 rejoués à la préparation de la stable : **13 HTTP + 7 presse-papiers + 4 chemins**, tous réussis.
- Archive VSIX et correspondance des fichiers sources/runtime vérifiées ; tests complets Windows/VS Code sur installation vierge non revendiqués.

### Limites connues

- Rechargement des DevTools Chromium natifs sous macOS pouvant fermer leur fenêtre ; privilégier le rechargement de l'aperçu VWB.
- Une déconnexion réseau temporaire peut apparaître lors d'une mise à jour de l'extension.
- Le script d'un site inspecté dans un dossier approuvé partage encore une origine avec le runtime VWB. Ce projet n'est pas un environnement sécurisé pour l'exécution de code HTML/JS malveillant.

## Historique

La chronologie détaillée des versions `1.1.0-dev.*` et de la RC.1 est fournie dans l'archive des **sources**, sous `docs/historique-dev/` et dans `HISTORY-DEV.md`. Aucun journal de développement volumineux n'est inclus dans la VSIX.

- V1.1.1 (affichage) : compteur d’opacité incrémental animé selon le sens, et témoin ◐ repositionné derrière les fiches et bulles d’inspection.

### Correctifs d'interface V1.1.1 STABLE (5 novembre 2026)
- Recentrage fiable du cadre d'onglet après masquage/réaffichage de VWB.
- Style neutre du témoin d'opacité permanent.
- Fiches d'informations des éléments parents/enfants animées, sans tooltip d'aide inutile.
- Recherche DOM : centrage systématique de la cible au survol, au clavier et au clic.

### Ajustement du compteur d’opacité — V1.1.1 STABLE
- Suppression de la croix : fermeture par ◐, Échap ou clic extérieur.
- Intitulé et valeur désormais sur la même ligne.
- Défilement indépendant de chaque chiffre, unités d’abord en cas de retenue/emprunt (50↘49, 99↗100, 100↘99), symbole % immobile.

### Correctifs visuels V1.1.1 STABLE — 5 novembre 2026
- Réouverture du panneau sans passage furtif à 100 % d’opacité.
- Bouton ◐ en style neutre assorti à Réduire et Masquer.
- Contours pointillés bleus animés dans le sens horaire.
- Recentrage au survol dans le fil d’Ariane HTML.
- Titre du menu clic droit même sans sélection HTML.
- Les menus de recherche n’entretiennent plus de résultat visuellement actif hors survol.

### Correctifs visuels V1.1.1 STABLE — 5 novembre 2026
- Réouverture du panneau sans passage furtif à 100 % d’opacité.
- Bouton ◐ en style neutre assorti à Réduire et Masquer.
- Contours pointillés bleus animés dans le sens horaire.
- Recentrage au survol dans le fil d’Ariane HTML.
- Titre du menu clic droit même sans sélection HTML.
- Les menus de recherche n’entretiennent plus de résultat visuellement actif hors survol.

## Correctif DEV.2 — formulaires PHP

- POST local de même origine, formulaires URL-encoded/multipart et JSON, corps borné à 16 Mo, cookies et redirections transmis. Les routes privilégiées VWB restent protégées.
- Réponses textuelles et JSON ouvertes en navigation affichées avec VWB ; les appels API gardent leur réponse originale.
- Tests HTTP réels avec PHP 8.4, connexion et session, refus inter-origines. Validation native VS Code à faire.


## Correctif PHP : racine web et redirections (DEV.2)

- Détection du dossier `public` contenant le fichier PHP, y compris `www/public`. La racine du workspace reste utilisée pour surveiller les sauvegardes et les inclusions. Réglage `visualWebBuilderDev.phpDocumentRoot` : chemin relatif au workspace, vide pour détection automatique. Fermer et rouvrir l’aperçu après changement.
- L’URL initiale, les actions de formulaire, les ressources CSS et les redirections relatives/absolues locales suivent la racine web. Les chemins hors de cette racine ne sont pas servis.
- Titre du document et URL courante transmis à la webview ; rechargement PHP par GET sur la page réellement affichée, sans renvoyer automatiquement le POST. Message explicite en cas de fichier introuvable ou de réponse HTML vide en navigation.
- Tests : 8 suites Node.js dont PHP 8.4 réel, scénario imbriqué `www/public` avec POST, cookie, redirection et titre du dashboard, CSS et surveillance du workspace ; Chromium CSS et messages de titre via transport/API simulés. Validation native VS Code/macOS et projet original à faire. Le serveur PHP intégré n’interprète pas les règles Apache `.htaccess` ; les routes réécrites nécessitent un futur support spécifique.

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
