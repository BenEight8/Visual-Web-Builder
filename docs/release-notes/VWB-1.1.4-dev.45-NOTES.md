# VWB 1.1.4-dev.45 — Ouverture fiable des aperçus

- La commande utilise le fichier transmis par VS Code ou l’onglet actif, même si `activeTextEditor` disparaît pendant un changement de focus.
- Les clics répétés sur le même fichier sont regroupés pendant son ouverture ; un aperçu déjà visible est réutilisé sans changement de focus ni doublon.
- Lorsque VS Code est en arrière-plan, aucun faux message demandant d’ouvrir un fichier HTML/PHP. Les autres fichiers ne sont pas confondus avec le dernier aperçu.
- Tests automatisés des transitions de focus, du ciblage explicite et des ouvertures concurrentes ; validation native macOS/Windows à effectuer.
