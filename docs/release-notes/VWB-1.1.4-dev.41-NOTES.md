# VWB 1.1.4-dev.41 — Redémarrage propre

- Les aperçus et contrôleurs DM des anciennes sessions ne sont plus restaurés automatiquement par défaut : seuls les onglets appartenant à VWB sont fermés, les fichiers de code et réglages persistants restent intacts. Ouvrir un aperçu depuis un fichier crée une nouvelle session locale.
- Restauration automatique réactivable dans les réglages VS Code (`visualWebBuilderDev.restoreWebviewsOnReload`, expérimental).
- Une ouverture ordinaire ne choisit plus un groupe d’éditeur uniquement à partir d’anciens onglets VWB non initialisés. Les groupes d’aperçus vivants et le placement explicite DM restent pris en charge.
- Retrait de la réécriture automatique de la Webview ajoutée en DEV.40 ; conservation du watchdog de récupération de l’iframe et du raccordement des écouteurs avant le démarrage.
- Les fonctionnalités Avancé en DM V3 et Source Sync sont conservées. Validation native Windows nécessaire : VS Code reste propriétaire des fenêtres auxiliaires.
