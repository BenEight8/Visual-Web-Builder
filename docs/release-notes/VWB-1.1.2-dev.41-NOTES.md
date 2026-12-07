# VWB 1.1.2 — DEV.41

Base : DEV.40. Mode Développeur secret et catégorie fixe conservés.

## Laboratoire
- 169 diagnostics au total (34 précédents + 135 nouveaux). Les diagnostics comprennent des invariants, des tests de fonctions, des valeurs CSS valides/invalides, la pertinence des recherches, la classification des notifications et les capacités du navigateur. Les capacités indisponibles sont signalées non applicables, et non comme des bugs VWB.
- Filtre par groupe, affichage des anomalies uniquement et rapport texte sélectionnable.
- Exercices supplémentaires sur les véritables contrôles : charge de notifications, doublons, zoom aux limites et aux paliers intermédiaires, opacité, largeur du panneau. Ces exercices peuvent changer les réglages de l'interface mais ne modifient pas les fichiers du projet.
- Prototypes isolés : flex/grid, responsive 320/600/auto, grille visuelle, box model, thème/variables CSS, réorganisation DOM, RTL, sticky, scroll snap, z-index, transformation 3D, masques, unités de conteneur, animation, mesures, capture/diff, undo/redo et reset. L'historique du prototype est indépendant du véritable historique VWB.
- Audits locaux en lecture seule : DOM, IDs dupliqués, images sans alt, champs/boutons potentiellement sans nom, débordements, éléments invisibles, fixed/sticky, conteneurs défilants, couleurs, styles et pseudo-éléments de la sélection, règles CSS accessibles, performance de recherche, ressources déjà chargées et intervalles entre frames.
- Projet de démonstration étendu : advanced.html, advanced.php, advanced.css et advanced.js. Démonstration avec cas limites et défauts intentionnels. Aucun envoi réseau externe ajouté.

## Infobulle des catégories
Le placement utilisait getBoundingClientRect() sur la bulle pendant son animation scale/translate. Désormais, mesure des dimensions de layout via offsetWidth/offsetHeight et écriture des coordonnées uniquement si elles changent. Le fondu et le slide d'apparition restent actifs. Un changement réel de position du bouton peut toujours déplacer son tooltip.

## Validation
- Node : 19/19 fichiers de tests réussis.
- Chromium : tests dev41-developer-smoke et dev41-experiments-smoke en HTML et mode PHP simulé réussis. 168 diagnostics réussis, 0 échec, 1 non applicable (aucun élément sélectionné), dans chaque mode.
- Tests ciblés : stabilité des coordonnées après clics répétés, y compris durant apparition ; activation/désactivation secrète, ordre fixe, recherche, opacité, notifications, comparaison et historique isolés, audits sélectionnés.
- PHP : contrôle syntaxique d'index.php et advanced.php ; JavaScript : contrôle syntaxique du runtime généré et advanced.js.
- Limites : les diagnostics ne sont pas 169 scénarios de bout en bout ; les prototypes ne sont pas encore des fonctions d'édition sur le site ; les audits sont indicatifs et ne constituent pas une certification d'accessibilité. Tous les boutons et toutes les anciennes suites Chromium n'ont pas été exercés. VS Code natif macOS/Windows et proxy PHP réel non testés pour cette version.
