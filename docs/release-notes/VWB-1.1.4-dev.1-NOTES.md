# VWB 1.1.4-dev.1 — DM Workspace Lab (privé)

Base exacte : `VWB-1.1.3-reload-fix/Visual-Web-Builder-1.1.3-SOURCES.zip`, version publique intacte. Identifiant `local-ben.visual-web-builder-dev` conservé. Pour revenir à la 1.1.3, réinstaller son VSIX avec `--force`.

## Ajouts
- Options DM repliables, indicateur de connexion et nom de page, reconnexion manuelle + heartbeat, profils Standard/Large/Compact avec préférences indépendantes, réinitialisation de profil, plein espace, réduction des animations CSS et suspension du lancement des animations autonomes du titre.
- Diagnostic réel : fréquence rAF dans le DM, RTT d’une sonde corrélée avec le heartbeat de l’aperçu, états/actions moyens par seconde. Pas de CPU ni latence d’édition complète mesurée. La collecte rAF ne tourne que si le diagnostic est ouvert.
- Changement explicite de cible vers un autre aperçu local libre dans la même Webview (réinstanciation UI, un seul aperçu actif), verrou de cible, deux raccourcis clavier, restauration opt-in après restauration VS Code de l’aperçu. Pas de restauration garantie de la fenêtre native/écran. La restauration native n’a pas été testée.
- Aperçu CSS avant commit (rAF, délai d’expiration de 4 s), écritures existantes protégées, URL manuelle locale (pas de navigation externe depuis DM), onglet Modifs limité aux 60 entrées distantes récentes, boutons d’historique et demande de révélation source validée par l’identifiant et l’horodatage.

## Validation effectuée
- 26/26 fichiers de test Node.js réussis, dont nouveau test de profil, filtrage, transfert dans la même Webview, verrou, refus d’un document obsolète, stockage, restauration logique et validation des commandes.
- Chromium : tests UI HTML/PHP (options, profils, verrou, plein espace, animations réduites, FPS effectifs et messages de reconnexion), et scénarios HTML/PHP de sélection, aperçu CSS temporaire avant enregistrement, expiration, commit réel, affichage de Modifs, saisie URL locale (message de navigation) et refus externe. La révélation source native depuis Modifs et la restauration sont non validées.
- Anti-flash DM : 261 images échantillonnées HTML + 270 PHP sans apparition du chrome VWB ; retour en mode classique validé. Relais Webview/VS Code simulé ; les tests ne sont pas un test de fenêtres natives, ni une mesure de CPU/latence comparative réelle.
- La première tentative de preview HTML a détecté une priorité inline : corrigée (règle temporaire !important). Une exécution PHP parallèle a échoué avant réception du premier état ; le scénario PHP relancé séparément passe. Les tests Chromium exhaustifs et DM V2 ne sont pas relancés. Le défaut historique de timing des poignées n’est pas déclaré résolu.

## Encore à porter ou à approfondir
- Parité totale HTML/Avancé, pseudo-états, breakpoints, menu contextuel familial ; recherche > 2000 éléments ; migration de l’isolation des privilèges ; validation native Windows et macOS. Le mode animations réduites ne désactive pas toutes les animations JS. Pas d’édition simultanée Multi-Preview, pas d’historique de cibles distinct, pas d’animation native de détachement/rattachement ni verrou des poignées. Profil global concurrent : dernière sauvegarde prévaut. Les prévisualisations CSS peuvent ne pas surpasser un style inline !important. Les performances n’ont pas été mesurées sur VS Code réel.

Cette version est privée et expérimentale : utiliser d’abord un projet de test et conserver une sauvegarde des sources. PHP reste bêta, DM V3 expérimental. Aucune publication Marketplace.
