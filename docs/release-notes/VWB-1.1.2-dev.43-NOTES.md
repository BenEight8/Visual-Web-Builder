# VWB 1.1.2-dev.43 — Maintenance

- Console historique supprimée (moteur, DOM, styles, fichiers orphelins et stockage session). Le laboratoire conserve 169 diagnostics ; le test de la console vérifie son absence et le bouton ouvre les DevTools natifs.
- Nettoyage de huit fonctions sans appel identifié : positionNoticeBar, isPageCanvasTarget, showBeforeGhost, openNavHistoryMenu, htmlSuggest, commitCssBatch, confirmDeleteTree, syncBodyAttributes. navHistoryItems reste en place car utilisé par l'historique.
- Ancien navigateur conservé avec protections réseau : IP, DNS épinglé, redirections contrôlées, limites temps/taille, CSP et sandbox. Filtre de fichiers sensibles statiques et échappement du JSON injecté.
- README et CHANGELOG réécrits, documentation obsolète archivée sous docs/historique-dev. Tests et laboratoires conservés.
- Validation : 20 suites Node.js (dont test réseau simulé), tests Chromium DEV.41 développeur et expériences (HTML/PHP simulé), DEV.42 menu contextuel, DEV.35 recherche/historique (HTML/PHP simulé), gestes CSS via proxy PHP de test. Test pile DEV.39 HTML réussi, parcours PHP non terminé dans le délai. Pas de validation native VS Code, pas de test Internet réel ni de pentest complet. Pas de refonte globale des styles.
