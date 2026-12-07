# VWB 1.1.3-dev.15 — Bascule DM et réactivité du fil d’Ariane

Base : DEV.14. Le bouton DM se trouve toujours entre Source et Édition ON/OFF. En mode classique, la flèche sortante ouvre directement la Webview sans confirmation ; en DM V3, la flèche entrante et l’état actif indiquent le rattachement. Le clic et Entrée/Espace sont conservés ; les clics synthétiques sont refusés. Les contrôles de confiance, de session active et de doublon restent en place. Le bouton Rattacher de l’en-tête est conservé.

## Réactivité

Le moteur source ne reconstruit plus ses champs CSS ni sa ligne familiale masqués pendant le DM V3. Le calcul du contexte CSS est partagé entre propriétés ; les propriétés PHP sont indexées une seule fois par snapshot. La mise à jour après effacement de sélection et après résolution de la règle PHP est envoyée immédiatement. Le moteur détaché ne relance plus les mises à jour d’Édition et d’historique à chaque simple changement de sélection. Le DOM réel, la vérification des propriétés CSS et la résolution PHP restent sous le contrôle de l’aperçu. Le rattachement restaure les champs et le fil d’Ariane de l’interface classique.

## Validation

- 25/25 tests Node.js ; bundle assemblé et syntaxe vérifiée.
- Chromium HTML et PHP : test dm14-start-button-smoke.py adapté aux deux sens (SVG, tooltip, souris, clavier, refus du clic synthétique, largeur 650 px).
- Chromium HTML et PHP : dm15-selection-smoke.py, trois sélections successives sans solliciter un nouveau heartbeat, absence de reconstruction des champs cachés, édition CSS réelle à 300 px, restauration de l’interface classique.
- Les suites Chromium complètes ont été interrompues avant leur terme ; les premières vérifications de zoom, de fond neutre et de redimensionnement sont passées. Pas de nouvelle validation du DM V2. Pas de mesure comparative en VS Code natif ; la latence et la création/fermeture native restent à vérifier. Le DM V3 reste expérimental et sa parité fonctionnelle exhaustive n’est pas établie.
