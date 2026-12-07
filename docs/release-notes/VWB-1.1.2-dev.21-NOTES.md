# VWB 1.1.2-dev.21 — Copie en lecture et loupe CSS

Base : DEV.20. Pas de modification des règles PHP, CSRF, sessions ni des protections du mode édition.

- Édition OFF, HTML et PHP : clic droit sur une sélection de texte → « Copier le texte sélectionné ». Le texte exact est capturé avant l’ouverture du menu. Sans sélection, les commandes générales restent inchangées.
- Ctrl+C et Cmd+C : interception d’un geste clavier réel sur la surface de lecture. Tentative via navigator.clipboard.writeText, puis pont existant vers VS Code si refus/indisponibilité. La confirmation d’écriture du pont reste obligatoire sauf autorisation déjà accordée pour cet aperçu. Délai de réponse de 120 s pour ce chemin, afin de laisser le temps de répondre. Les champs mot de passe ne passent pas par le nouveau chemin.
- Loupe CSS : retrait du scale(.96) et neutralisation des transformations du bouton et du SVG, sans retirer le champ responsive ni l’état actif.

## Vérifications
- 17/17 suites Node.js existantes réussies, dont les sept contrôles de consentement du presse-papiers.
- dev21-reading-copy-smoke.py : Chromium réel, iframe et gestes clavier/souris réels ; API du presse-papiers et pont VS Code simulés. HTML/PHP, Ctrl+C, Cmd+C, menu contextuel, absence de sélection, champs de formulaire, protection du nouveau chemin pour les mots de passe, ouverture et recherche CSS, mode édition.
- dev20-layout-smoke.py : réussi en HTML et PHP, recherche large/compacte, poignées, fenêtre d’opacité et animations des docks.
- Compilation et syntaxe du bundle/runtime vérifiées.

## Limites
Le presse-papiers de l’OS et la transmission du raccourci par VS Code natif sous Windows/macOS ne sont pas validés. Si VS Code intercepte le raccourci avant l’iframe, le menu contextuel permet de tester indépendamment la copie. Le test historique des catégories déjà signalé en DEV.20 n’a pas été relancé.
