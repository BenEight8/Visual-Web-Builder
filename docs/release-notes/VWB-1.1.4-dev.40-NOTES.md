# VWB 1.1.4-dev.40 — Restauration et Avancé en DM V3

- Restauration des aperçus HTML/PHP : sérialisation des ouvertures concurrentes pour le même fichier, message de restauration, initialisation des écouteurs avant le démarrage du renderer.
- Réparation de la Webview existante si son script parent ne répond pas après réouverture ; pas de remplacement des onglets ni de rechargement si un dialogue JavaScript est actif.
- DM : rattachement automatique réservé aux véritables paires restaurées par VS Code ; un ancien contrôleur sans aperçu restauré reste en attente puis devient inactif, sans rouvrir ni activer un aperçu à lui seul.
- Catégorie Avancé en DM V3 : CSS libre, sélecteur, source et HTML interne ; CSS de groupe, garde-fous de document/sélection, HTML interne limité au contenu source modifiable (PHP protégé).
- Vérification automatisée ; redémarrage natif et focus des fenêtres à tester dans VS Code.
