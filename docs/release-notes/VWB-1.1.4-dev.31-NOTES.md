# VWB 1.1.4-dev.31 — Update Center

- Nouveau centre de mise à jour VWB : interface dédiée, version installée et disponible, notes de version, téléchargement et progression, vérification, installation, erreurs et Reload VSC.
- Détection silencieuse au démarrage puis toutes les 30 minutes ; point bleu animé en haut à droite du bouton Update, synchronisé entre aperçu classique et DM V3.
- Centre isolé dans une webview VS Code distincte de la page inspectée. Seule la saisie du jeton GitHub privé reste native et sécurisée.
- Aucun jeton demandé lors de la recherche automatique. Canaux Public et DEV séparés ; installation seulement après un clic explicite dans le centre.
- Tests automatisés des états et du transport ; validation visuelle native à effectuer.
