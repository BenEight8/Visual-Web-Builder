# Historique — Visual Web Builder

## 1.1.2-dev.51 — gestes courts et poignée gauche
- Notifications : seuils de glissement réduits (agrandir/réduire 36–48 px selon la hauteur de fenêtre ; fermer la carte compacte 10–24 px selon la géométrie). Prévisualisation adaptée ; annulation du geste et promotion de la pile conservées.
- Même illumination progressive de la poignée gauche en position intérieure et extérieure.

## 1.1.2-dev.50 — accès laboratoire et transitions
- Pavé numérique rouge, PIN fixe à quatre chiffres, non configurable et absent en clair, annulation et retour progressif du titre.
- Promotion des cartes de notification, détails contextualisés, seuil familial ajusté et poignée intérieure neutre hors saisie.

## 1.1.2-dev.49 — continuité de l’opacité et approche de la poignée
- Recalcul de l’interface survolée après rechargement, avec transmission des coordonnées du pointeur par la Webview hôte.
- Maintien de l’opacité pendant les gestes, la saisie URL et les menus flottants associés ; retour au réglage à la fin de l’interaction.
- Poignée gauche : influence progressive de la distance horizontale sur la position verticale et la couleur, sans modifier la zone de saisie.

## 1.1.2-dev.48 — précision des docks et opacité au survol
- Marges verticales symétriques, détection par largeur de destination et interpolation de la largeur URL pendant le déplacement sans modifier les profils enregistrés.
- Option désactivée par défaut : 100 % au survol du panneau, de la barre URL ou de Zoom, avec retour à la valeur choisie et mémorisation locale.

## 1.1.2-dev.47 — largeur indépendante de l’URL haute
- Profil de largeur indépendant et mémorisé uniquement pour la barre URL détachée en haut ; largeur habituelle conservée en bas et en mode attaché.
- Espace disponible étendu sur la rangée haute avec réserve pour Zoom ; zones de dépôt dimensionnées selon la destination.
- Redimensionnement et réinitialisation agissent sur le profil actif, sans écraser l’autre.

## 1.1.2-dev.46 — attraction visuelle des zones de dépôt
- Halo progressif à l’approche d’une destination sur le côté autorisé, pulsation du contour et illumination de la barre lorsque le dépôt est valide.
- Aucune modification du seuil de dépôt, des ancrages, de la taille ou du suivi du pointeur. Respect de la réduction des animations.

## 1.1.2-dev.45 — poignée orientée et zones de dépôt
- Poignée inversée sous chaque barre en position haute, avec slide down à l’apparition et slide up à la disparition.
- Zones de dépôt plus contrastées : bordure pointillée 2 px, fond teinté et halo bleu renforcé pour la destination active.
- Ancrages, mémorisation, retour animé et disposition attachée inchangés.

## 1.1.2-dev.44 — positions verticales des barres URL et Zoom
- Poignée trapézoïdale à deux tirets, slide up/down au survol, uniquement en disposition latérale détachée.
- Déplacement réel par pointeur avec zones d'accueil, ancrages haut/bas indépendants (URL à gauche, Zoom à droite), refus des dépôts hors zone, annulation par Échap et retour animé.
- Mémorisation locale indépendante des positions ; réattachement et restauration automatiques sans modifier les préférences.
- Navigation clavier via la poignée et adaptation des suggestions d'adresse et confirmations de copie aux docks hauts. Correction d'un focusout sans cible.

## 1.1.2-dev.43 — maintenance et sécurité
- Suppression du moteur, du stockage, des styles et des commandes de l'ancienne console JavaScript et de l'ancien panneau DevTools maison. DevTools Chromium natifs et récupération des erreurs conservés.
- Mode Développeur, 169 diagnostics (vérification de la console historique remplacée par contrôle de son absence), prototypes, audits et easter eggs conservés.
- Suppression ciblée de fonctions sans appel identifié ; préservation de l'historique de navigation actif.
- Navigateur externe conservé : validation de chaque destination avant connexion, DNS épinglé, cinq redirections maximum, délai de 15 s, limite de 6 Mio pendant la lecture/décompression, restriction des IP non publiques. CSP pour le snapshot statique et sandbox HTTP pour le mode navigateur.
- Blocage de catégories de fichiers sensibles dans le serveur statique HTML, y compris via alias symbolique ; échappement de la configuration injectée.
- Documentation recentrée ; archives et tests historiques conservés côté sources.

## 1.1.2-dev.42
Menu contextuel PHP OFF : « Commandes générales » sans indication de sélection.

## 1.1.2-dev.41
169 diagnostics, audits, prototypes interactifs et stabilisation du tooltip des catégories.

## 1.1.2-dev.40
Mode Développeur caché, animation rouge et laboratoire.

## 1.1.2-dev.38–39
Tooltip Source multiligne, aura, déduplication et empilement des notifications.

## 1.1.2-dev.2–37
Support PHP expérimental et améliorations cumulées de l'édition, du DOM, de la navigation, du zoom, de l'opacité, de la géométrie et des animations. Historique intégral conservé dans les sources privées.

## 1.1.1
Version publique stable précédente, inchangée.
