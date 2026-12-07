# VWB 1.1.4-dev.3 — DM Multi-Preview (privée)

Base : DEV.2. La 1.1.3 PUBLIC est intacte. Identifiant conservé.

## Changements
- Notification sans autre aperçu dans la Webview DM initiatrice, avec disparition après 3 secondes. Les erreurs de sélection et de transfert y sont également affichées.
- Détachement : une demande d’un aperçu visible est conservée au maximum 1,5 s jusqu’à confirmation du focus, puis exécutée une seule fois. Annulation si aperçu caché ; vérifications session et confiance conservées. Cause plausible du premier clic perdu confirmée dans le code, mais reproduction VS Code natif non réalisée.
- Bouton Aperçus : liste locale, cible active puis autres triés par nom et chemin. Contrôler ici transfère la fenêtre vers un aperçu libre ; Regrouper ici (ferme son DM) ferme explicitement l’ancien contrôleur de la cible et réutilise la fenêtre courante ; Ouvrir son DM reste possible. Aucun site fermé, historique serveur conservé, disposition courante transmise. Pas d’édition simultanée ni de restauration exhaustive de l’état local du contrôleur fermé. Refus des cibles occupées, indisponibles ou ayant changé de statut sans confirmation.
- Options, diagnostic, nouveaux raccourcis et profils restent retirés. Pas de modification de l’édition CSS ni du mécanisme anti-flash.

## Validation
- 26/26 fichiers de test Node.js réussis, dont notification locale, mise en attente du premier clic, annulation et refus aperçu caché, focus, regroupement explicite, transfert, conservation de disposition, refus de document obsolète.
- Chromium HTML et PHP : liste locale, notification et émission du regroupement, contrôle de connexion ; tests du bouton SVG, clavier, clic et rattachement simulés réussis avant le dernier ajustement de la liste.
- Pas de VS Code natif Windows/macOS disponible : le comportement réel du premier clic, l’activation et la fermeture des onglets doivent être vérifiés. Tests exhaustifs, anti-flash et DM V2 non relancés. Parité avancée encore incomplète. PHP bêta, DM V3 expérimental.
