# VWB 1.1.4-dev.46 — Logs PHP intégrés

- Bouton « PHP · Consulter les logs » dans le cadre natif des aperçus PHP exécutés, disponible même sur une erreur HTTP 502.
- Fenêtre VWB indépendante du site, actualisation automatique toutes les 2,5 s pendant son ouverture et bouton Actualiser.
- Logs du conteneur Docker reconnu (stdout et stderr), ou derniers messages du serveur PHP intégré ; indication explicite pour un serveur configuré manuellement.
- Limites de 200 lignes et 64 K caractères, pas de route HTTP donnant accès aux logs. Les logs restent locaux et peuvent contenir des données sensibles. Diagnostic VWB : délai, réponse trop volumineuse et erreur de connexion.
- Validation Docker réelle et VS Code natif à effectuer.
