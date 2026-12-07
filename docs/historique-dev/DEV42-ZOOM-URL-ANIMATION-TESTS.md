# DEV.42 — Animations cohérentes entre Zoom et URL, tooltip stable

## Base

Construite à partir de **DEV.41** (Shadow DOM), elle-même issue de la DEV.40 dont l’utilisateur a validé le copier-coller macOS. La DEV.41 n’avait pas encore été installée lorsque ces deux corrections ont été demandées.

## Correctifs

- La barre URL possède désormais les mêmes durées et profils de transitions que la barre Zoom : largeur 250 ms cubic-bezier(.16,.82,.28,1), contenu plein opacity 150 ms / transform 250 ms, bouton compact opacity 170 ms / transform 250 ms. Mouvement miroir depuis la gauche, URL ancrée à gauche vs Zoom à droite. Les états sont toujours présents dans le DOM pendant les transitions pour supprimer le saut causé par `display:none`.
- Les tooltips des boutons de réduction/réouverture Zoom et URL utilisent un **axe horizontal fixe au bord correspondant du dock** en mode plein et compact. Le texte et les coordonnées sont recalculés au clic sans cacher/réafficher le tooltip. La position suit les changements de position durant les 310 ms suivant la bascule, ce qui évite un décalage tant que la souris reste sur le bouton, et l'ancre est la même au survol suivant.
- Les autres tooltips, animations, panneau, sélection HTML, édition CSS et raccourcis restent inchangés.

## Tests Chromium simulés

- Zoom : survol → réduction → immobilité du pointeur → réduction achevée → sortie/réentrée → déploiement. Tooltip visible à chaque étape ; coordonnées **identiques (écart mesuré 0 px)** avant/après sortie/réentrée sur le bouton compact ; mêmes abscisses de centre (± 1 px) à l'état plein et compact. Transition CSS progressive observée à ~100 ms.
- URL : même séquence ; transition progressive après 100 ms avec opacités intermédiaires, état plein et compact en `display:flex`; tooltip correspondant au bon état et à la même position lors du nouveau survol.
- Pas d'exception JavaScript. Sélection de la catégorie Flex et Ctrl/Cmd+A dans un champ après passage en mode OFF.
- **22 scénarios CSS adverses** (depuis DEV.41) exécutés de nouveau, aucune modification des styles ou géométries suivis et aucune exception.
- Test iframe macOS simulé : Command+A sur champ de la page et dans la recherche VWB, collage via pont de presse-papiers simulé, sans erreur.

## Vérification manuelle demandée

1. Installer directement DEV.42 dans VS Code macOS ; DEV.41 n'est pas une étape préalable.
2. Sur le bouton droit de la barre Zoom, laisser le curseur immobile pendant et après la réduction : le tooltip « Afficher la barre de zoom » doit rester correctement aligné, comme lorsqu'on quitte puis revient.
3. Déployer le Zoom sous le curseur, vérifier le tooltip « Réduire la barre de zoom » et l'animation dans le sens inverse.
4. Répéter pour le bouton gauche de la barre URL : l'intérieur doit se déployer/se réduire avec le même fondu + glissement que Zoom.
5. Vérifier le dock sous fenêtre VS Code étroite, tooltips, sélections, menus et presse-papiers macOS.

## Limites

Les tests ci-dessus ont utilisé Chromium headless et un environnement hôte simulé ; **pas de validation dans le VS Code de l'utilisateur**. La migration Shadow DOM de DEV.41 reste expérimentale et les 179 scénarios ATLAS LAB n'ont pas tous été effectués.
