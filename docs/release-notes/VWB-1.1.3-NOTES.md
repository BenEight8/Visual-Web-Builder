# VWB 1.1.3 — notes de validation publique

Base : 1.1.3-dev.15, avec libellés dynamiques des deux infobulles DM et de leurs noms accessibles : « Détacher VWB de [nom de la page] » / « Rattacher VWB à [nom de la page] ». Titre HTML réel, sinon nom du fichier, sinon nom d’hôte ou libellé générique. Nom limité à 100 caractères et transmis comme texte uniquement. Identifiant, version publique et réglages conservés.

- Compilation et syntaxe JavaScript vérifiées.
- 25/25 suites Node.js réussies après le changement de libellés.
- Chromium HTML et PHP : nouveau texte dynamique des tooltips, mise à jour après changement de titre, repli sans titre, SVG, souris, clavier, refus du clic synthétique, largeur réduite, détachement/rattachement simulés : réussis.
- Avant ce changement ciblé des libellés et de leur synchronisation : tests du scénario DM V3, de sélection et du badge public réussis en HTML et PHP.
- Le scénario dédié aux déplacements des barres a échoué en HTML et PHP sur une assertion de temporisation de l'opacité de la poignée après 165 ms. Ce point n'est pas résolu dans cette livraison.
- DM V3 expérimental : pas de parité complète garantie. PHP bêta. Voir README et SECURITE-ET-LIMITES. Les fenêtres VS Code natives et leurs performances ne sont pas validées par ce banc Chromium.

Le VSIX est prêt pour distribution directe ; aucune publication Marketplace n'a été effectuée.

## Finition responsive — 5 décembre 2026

- Largeur minimale préférée : 560 px (anciennement 520), y compris les réglages enregistrés et le DM V2 de secours. La protection existante des fenêtres trop étroites est conservée.
- Les commandes ne passent plus sur plusieurs lignes ; si l'espace est insuffisant, le conteneur conserve le défilement horizontal.
- Le bloc recherche HTML / fil d’Ariane reste groupé, et la largeur réelle du libellé est prise en compte pour le placement dans la rangée principale. Les noms très longs sont limités et peuvent être tronqués visuellement.
- DM V3 : « Clique un élément depuis [nom du fichier] », issu de l'adresse de l'aperçu, mis à jour lors de la navigation ; le mode lecture conserve son libellé.
- Validation de cette finition : 25/25 suites Node.js, test responsive Chromium HTML et PHP dans les deux modes, largeur minimale par clavier, nom distant dynamique, test du bouton DM HTML/PHP et test de version publique réussis. Le minimum de 560 px a été testé dans une fenêtre suffisamment large (la garde de fenêtre étroite est toujours active).
- Pas de validation exhaustive de VS Code natif, de tous les anciens scénarios Chromium ou du DM V2 ; les réserves précédentes restent applicables.

## Correctif du flash au rechargement en DM — 5 décembre 2026

- Initialisation invisible et inerte du chrome VWB dans les iframes d’aperçu gérées par la Webview. La réponse HTTP HTML/PHP porte également l’état DM initial de la session, pour couvrir le cas où Chromium réinitialise le nom de la frame. Aucun changement de page utilisateur ni masquage de son contenu.
- La Webview transmet le mode courant dès la demande de démarrage ; le verrou est retiré après l’application du mode DM, ou après confirmation du mode classique. Les changements de mode sont également transmis aux frames en cours de préchargement.
- Le DM V3 conserve son interface indépendante. Le rattachement restaure le panneau classique. Les navigateurs ouverts directement (hors iframe) ne sont pas soumis au verrou.
- Validation : 25/25 suites Node.js ; nouveau scénario Chromium de rechargement DM HTML et PHP, avec retard simulé de 400 ms de la réponse initiale, navigation directe, rechargements rapprochés et remplacement d’iframe : aucun chrome visible dans 489 échantillons de rendu (246 HTML, 243 PHP). Retour au mode classique et réponse HTTP antérieure au changement de mode vérifiés. Tests de version publique et de rechargement classique avec conservation des infobulles HTML/PHP réussis.
- Le banc utilise les vrais documents HTTP et le moteur original, mais une Webview simulée via srcdoc, car la navigation HTTP Chromium est bloquée dans cet environnement. Pas de validation exhaustive sur VS Code natif ni de nouveau test du DM V2. Réserves de validation précédentes maintenues.
