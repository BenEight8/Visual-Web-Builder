# VWB 1.1.3-dev.7 — Detached Mode V3 (prototype expérimental)

## Architecture
Le mode DM V3 instancie le runtime original de VWB et ses feuilles de style dans un document local isolé. Le mode classique et le DM V3 partagent ce runtime. Les événements visuels locaux ne sont plus rejoués dans la fenêtre d’aperçu ; le DM V2 demeure accessible comme solution de repli. La fenêtre d’aperçu conserve le DOM réel, la logique de modification des fichiers et l’historique faisant autorité. Une passerelle sémantique transmet les données de sélection et les actions prises en charge. Le runtime de l’aperçu reste chargé mais son interface est masquée : l’extraction intégrale d’un agent minimal reste à faire.

## Interface
- Poignées, catégories, recherche CSS, survols et infobulles, réduction/déploiement et Masquer/Afficher exécutés localement avec le runtime original.
- Bouton flottant sans marge imposée en DM V3 ; déplacement dans toute la zone de travail, hors bandeau DM. Pas de bouton de secours supplémentaire.
- Bandeau centré, Rattacher et Afficher l’aperçu dans VS Code.
- Moteur des animations original utilisé, sans garantie de validation exhaustive de chaque animation.

## Passerelle
- Sélection depuis le site, état et valeurs des propriétés CSS (414 définitions dans les tests), modification CSS réelle HTML et PHP ; zoom, édition ON/OFF, source, navigation arrière/avant, rechargement et annulation/rétablissement simples routés vers l’aperçu. Toutes ces commandes ne sont pas individuellement validées.
- Protection contre une action sur une sélection ou un document obsolète, et respect des restrictions du moteur source.

## Limites importantes
Ce prototype n’est pas encore la parité complète du DM V3. Les onglets HTML, Avancé et Modifs, l’explorateur DOM et la hiérarchie parents/enfants, les pseudo-états et breakpoints, la saisie manuelle d’URL, l’historique détaillé et certaines opérations de presse-papiers nécessitent encore un portage. La prévisualisation CSS pendant la frappe n’est pas encore en temps réel sur le site ; la modification validée est bien transmise. Les préférences locales du DM ne sont pas toutes persistées. Les contrôles CSS avancés et l’ensemble des propriétés ne sont pas exhaustivement testés. Ne pas utiliser comme remplacement définitif du mode classique.

## Validation
- 22 suites Node.js réussies.
- Tests Chromium DM V2 HTML/PHP réussis après introduction du prototype.
- tests/dm7-browser-smoke.py : HTML et PHP, moteur local, infobulle catégorie puis disparition au retrait du curseur, recherche, poignées, réduction/déploiement, masquer/réafficher, bouton flottant au coin inférieur gauche exact, zéro message d’interaction locale vers l’aperçu, modification CSS réelle largeur 300 px, zoom, édition ON/OFF et commande de rattachement.
- Le relais entre Webviews est simulé en Chromium. Pas de mesure CPU/FPS sous VS Code natif Windows/macOS ; les animations et fonctions ne sont pas toutes validées. Le bouton de révélation native reste à tester dans VS Code.

## Repli
La commande Détacher le panneau ouvre le DM V3 expérimental. Pour revenir au DM V2, rattacher puis utiliser la palette de commandes : Visual Web Builder: Détacher le panneau (DM V2 de secours). Garder également le VSIX DEV.6.
