# VWB 1.1.3-dev.2 — Detached Mode V2 (expérimental)

## Intention
Détacher les vrais composants VWB, et non créer un inspecteur simplifié. La Webview détachée reçoit une représentation structurée du Shadow DOM VWB, ses styles sont chargés depuis les ressources originales de l'extension. Le runtime original reste dans le document de l'aperçu, avec un seul DOM de site, un seul historique et les mêmes contrôles de mutation. Le panneau intégré, les docks et leurs menus sont masqués dans l'aperçu pendant la liaison. Les encadrés et gestes de page, le menu contextuel de page et les outils d'édition de texte ancrés à la page restent dans l'aperçu.

## Utilisation
- Ouvrir un aperçu local HTML/PHP de confiance.
- Palette de commandes : `Visual Web Builder: Détacher le panneau (DM V2)` (ou bouton du laboratoire Développeur).
- Clic droit sur l'onglet VWB DM → Move into New Window, déplacer la fenêtre sur l'autre écran.
- Fermer l'onglet DM ou cliquer sur Rattacher pour revenir au panneau intégré.

## Implémentation
- Projection DOM par identifiants stables, réconciliation sans réécriture systématique de toute l'interface, styles originaux, événements relayés via le host VS Code, contrôle du document et de la sélection. Aucun HTML exécutable ni JavaScript issu de la page n'est injecté dans la Webview de contrôle. Attributs/balises filtrés, CSP restrictive.
- Une commande de rafraîchissement est demandée à la connexion et à la relève du document d'aperçu. Le verrou de session et la temporisation de la V1 sont conservés.
- Le panneau simplifié V1 n'est plus proposé ; son HTML est conservé comme fixture historique de test.

## Limites importantes
Ce n'est pas encore une parité intégrale. Les événements relayés sont synthétiques, certaines API nécessitent un geste natif de confiance. La projection est à l'échelle de la fenêtre d'aperçu (et non encore un layout indépendant). Les animations JavaScript échantillonnées, menus complexes, gestes, PIN, presse-papiers, dialogues, navigation externe, rechargements réels de Webviews et multi-écrans natifs restent à valider. Revenir au mode intégré si nécessaire. Les composants du laboratoire sont conservés, mais leurs tests ne sont pas tous validés à distance. Cette version ne doit pas remplacer la 1.1.2 STABLE pour la distribution publique.

## Validation
Compilation, syntaxe du bundle et du runtime généré, 22 suites Node.js (dont test du relais DM2). Le banc Chromium utilise deux pages et un relais simulé ; les modifications CSS passent par le véritable serveur de VWB. Les tests de la DEV.1 sont conservés dans les sources. Tests ciblés réussis en HTML et PHP : affichage des 16 catégories normales, barres URL/Zoom, sélection depuis la page, changement de catégorie, recherche CSS, modification CSS à 300 px, zoom, ouverture du menu d’opacité, de l’explorateur HTML et du menu contextuel des catégories, Édition OFF, rattachement. Le banc ne simule pas encore tous les rechargements natifs.
