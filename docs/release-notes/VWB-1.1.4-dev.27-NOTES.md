# VWB 1.1.4-dev.27 — développement privé

Base : DEV.26. Persistance automatique des sessions et des préférences.

## Préférences
- Stockage workspaceState par fichier d'entrée HTML/PHP (largeur et hauteur du panneau, opacité, position de la bulle, masqué/réduit, positions et dimensions URL, formats compacts, zoom, mode édition/inspection, catégorie).
- Configurations DM V3 indépendantes par aperçu, migration en lecture de l'ancien layout global; le layout du contrôleur suit aussi le DM lorsqu'il change d'aperçu. Le DM en attente conserve son layout via l'état de sa Webview.
- Ordre des catégories et favoris CSS restent globaux, désormais également sauvegardés depuis le DM V3.
- Écritures de préférences regroupées après 150 ms d'inactivité, et tentative de vidage à pagehide. Aucun contenu de page, URL de navigation, sélection, arbre, changement temporaire ou jeton de serveur enregistré dans workspaceState par ce nouveau mécanisme.
- L'historique Annuler/Rétablir reste disponible dans la session vivante mais n'est plus écrit/restauré entre sessions. Les anciennes données historiques ne sont pas relues ni effacées automatiquement.

## Restauration
- Sérialisation native VS Code de l'aperçu et du DM (V3, et liaison V2 si disponible). Les onglets réellement restaurés par VS Code se reconnectent sans reveal forcé; les ports et jetons sont renouvelés. Le DM peut arriver avant son aperçu; s'il ne revient pas dans le délai de 10 s, le DM passe en attente sans rouvrir de site.
- Désactivation de l'extension sans disposer les onglets DM. Fermeture volontaire : ne pas recréer le DM/aperçu au démarrage; les préférences restent utilisables lors d'une réouverture manuelle.
- Les dimensions sont réadaptées par le moteur de géométrie existant. Les préférences sont stockées localement par VS Code, aucun dépôt GitHub ni synchronisation cloud créé.

## Validation
- Compilation des 38 fragments et vérification syntaxique.
- 34 suites Node.js, dont restauration avec serveur HTTP/PHP réel et API VS Code simulée : ordre des sérialiseurs, fermeture volontaire, isolation entre projets, requêtes autorisées, liste blanche, layout et épinglage indépendants, ports/jetons recréés, état vide, favoris globaux.
- Chromium : deux modes de fichiers (HTML/PHP), classique et DM V3, restauration dans une nouvelle Webview; sauvegarde réelle du payload navigateur et état Webview avec API simulée. Le bouton d'épinglage est déclenché par son gestionnaire dans ce test (un iframe intercepte le clic physique dans cette configuration de test); le test DM inactif/hauteur/croix passe aussi dans les deux modes.
- Pas de VS Code natif ici : restauration réelle des fenêtres auxiliaires, focus multi-écran, fermeture brutale, changement de résolution et DM V2 à confirmer. Les anciennes suites exhaustives ne sont pas toutes relancées. La réouverture native dépend de la restauration de session de VS Code; aucune réouverture forcée de fenêtres volontairement fermées. Pas de commande de réinitialisation dédiée dans cette version.
