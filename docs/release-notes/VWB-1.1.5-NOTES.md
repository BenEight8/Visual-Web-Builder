# VWB 1.1.5 PUBLIC

Version stable issue de la DEV 3 validée par le mainteneur. Mise à jour cumulative des DEV 1 à 3.

## Corrections
- Déplacement des barres URL et Zoom : détection plus fiable des emplacements libres et des échanges, y compris les gestes rapides.
- Respect de la destination validée à l'écran malgré les recalculs de disposition, les petits mouvements du curseur et la perte de capture du pointeur.
- Reprise d'une barre pendant la fin d'une animation, avec conservation des positions mémorisées et des protections contre les placements interdits.
- Réactivation d'un aperçu HTML/PHP déjà ouvert dans son groupe ou sa fenêtre VS Code, sans doublon. Notification avec le nom du fichier et action Afficher l'aperçu ; limitation des notifications répétées.

## Interface
- Lors d'un échange interdit, la barre ciblée oscille légèrement. Si le placement est forcé, la barre déplacée s'agite sur place puis revient à sa position initiale.
- Respect du réglage système de réduction des animations.
- Update Center : notes de la version installée repliées par défaut lorsque VWB est à jour ; suppression de l'enfoncement des boutons, effets de survol conservés.

## Nouveautés
- Choix du canal Public ou DEV dans l'Update Center.
- Confirmation avant le passage de Public à DEV, avertissement sur les versions expérimentales et retour en Public uniquement vers une version stable au moins aussi récente.
- Téléchargement et installation explicites, avec vérification de taille et SHA-256.

## Installation
- Depuis la 1.1.4 PUBLIC ou la 1.1.5 DEV : Update Center, canal Public, Télécharger, Installer, puis recharger VS Code.
- Depuis une ancienne version sans Update Center compatible : installer visual-web-builder-1.1.5.vsix.
- Identifiant d'extension et réglages existants conservés. VS Code 1.95 ou supérieur.
- PHP reste en bêta et Detached Mode V3 expérimental ; DM V2 demeure disponible en secours.
