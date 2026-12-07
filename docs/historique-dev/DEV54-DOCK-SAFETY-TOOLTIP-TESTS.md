# DEV.54 — Signal rouge et tooltip en sécurité responsive

## Correctifs ciblés

- Le clic de déploiement interdit par manque de place conserve son animation de refus de 600 ms, mais l'applique directement au `box-shadow` de **tout le bouton compact** au lieu de dessiner un `::after` qui se limitait parfois au texte « 100 % ».
- Le tooltip de ce refus est remplacé par **« Espace insuffisant »** pour Zoom et URL.
- Aucun changement du calcul d'espace disponible, de l'état manuel compact, des tooltips ordinaires, de la mise en page responsive ni du menu Édition OFF.

## Vérifications automatisées Chromium

- Largeurs 140, 180 et 260 px : les deux docks sont verrouillés en version compacte, et les deux boutons refusent la demande de déploiement.
- À mi-parcours du flash : `animationName=vwb-dock-compact-denied-pulse`, ombre rouge sur le vrai bouton ; aucune animation rouge résiduelle sur son pseudo-élément `::after`.
- La géométrie des deux boutons reste strictement identique avant/après l'animation.
- Au survol à 140, 180 et 260 px, le tooltip affiche exactement « Espace insuffisant » et son rectangle reste entièrement dans la fenêtre, sans débordement de texte horizontal.
- Un deuxième clic redéclenche l'animation sans modifier l'état compact.
- À 1440 px, le mode de sécurité compact ne s'active pas.
- Aucun `pageerror` JavaScript dans ces scénarios.

## Limite de validation

Tests sur Chromium headless avec runtime VWB réel et stockage simulé. L'installation et le rendu dans VS Code sur macOS restent à valider par l'utilisateur. Les autres fonctionnalités validées dans DEV.53 n'ont pas été réécrites.
