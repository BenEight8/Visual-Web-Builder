# VWB 1.1.4-dev.2 — DM simplifié (privé)

Base : 1.1.4-dev.1 ; version 1.1.3 PUBLIC intacte. Identifiant `local-ben.visual-web-builder-dev` conservé.

## Modifications
- Suppression du menu Options DM, profils, plein espace, animations réduites, verrouillage de cible et reconnexion manuelle. Suppression du diagnostic FPS/RTT et de ses sondes, des deux raccourcis DM et du réglage de restauration automatique DM. Les raccourcis historiques de VWB ne changent pas.
- Bouton Changer d’aperçu directement dans le bandeau, aux côtés de Rattacher et Afficher l’aperçu dans VS Code. Tous les autres aperçus locaux VWB ouverts sont candidats, même déjà détachés. Si un DM existe, son onglet est révélé sans fermer les sessions. Si l’aperçu est libre, le DM courant est transféré ; l’ancien aperçu retrouve son interface. Pas d’édition simultanée. Les vérifications de confiance et d’identité du document restent actives. Les clics arrivant avant confirmation du focus peuvent être conservés brièvement.
- La mémorisation automatique indépendante de la disposition DM (profil standard DEV.1 migré) et le heartbeat automatique sont conservés sans options visibles. La dernière sauvegarde de disposition prévaut en cas de sessions concurrentes.
- L’aperçu CSS temporaire, la saisie URL locale et l’onglet Modifs de DEV.1 sont conservés. Le correctif anti-flash est conservé sans changement de son mécanisme.

## Validation
- 26/26 fichiers de test Node.js réussis, notamment deux DM ouverts + troisième aperçu classique, activation du DM existant sans destruction, transfert, annulation et refus des actions obsolètes.
- Chromium HTML et PHP : bandeau réduit à trois boutons, émission des commandes, état de connexion. Scénarios de non-régression de la sélection, prévisualisation CSS temporaire, expiration sans écriture, commit réel, Modifs et demande de navigation locale/refus externe réussis avant le dernier ajustement de focus du bouton.
- VS Code natif Windows/macOS non testé ; activation réelle de l’onglet à vérifier. Pas de nouvelle mesure CPU, ni de retest anti-flash, DM V2 ou de suites Chromium exhaustives. La parité avancée demeure incomplète (HTML, Avancé, pseudo-états, breakpoints, menu contextuel familial et recherche distante limitée à 2000 éléments). PHP bêta, DM V3 expérimental. Pas de publication Marketplace.
