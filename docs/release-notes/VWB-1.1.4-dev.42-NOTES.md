# VWB 1.1.4-dev.42 — Restauration propre des aperçus

- Mémorisation locale des fichiers HTML/PHP dont les aperçus sont ouverts, mise à jour lors des ouvertures et fermetures volontaires et sauvegarde avant arrêt.
- Au démarrage, fermeture des anciennes Webviews comme en DEV.41 puis création de nouvelles sessions via le chemin d’ouverture normal, dans un groupe d’éditeur source sûr, sans voler le focus ni restaurer le DM.
- Les fichiers absents, les groupes non sûrs et les workspaces non approuvés ne sont pas restaurés. Déduplication des ouvertures concurrentes et limite de 40 aperçus mémorisés.
- Préférences conservées ; aucune restauration des ports, tokens, historique d’annulation ni fenêtres natives. Option `visualWebBuilderDev.restoreFreshPreviewsOnReload` activée par défaut, restauration native expérimentale prioritaire si explicitement activée.
- La première mise à jour depuis DEV.41 ne peut pas récupérer un inventaire que l’ancienne version n’enregistrait pas. Ouvrir les aperçus en DEV.42 puis tester Reload VSC.
- Validation Windows/VS Code natif à effectuer.
