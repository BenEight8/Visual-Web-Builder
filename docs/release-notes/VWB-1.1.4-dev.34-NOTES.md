# VWB 1.1.4-dev.34 — Deux états pour les mises à jour

- Point bleu animé : nouvelle version disponible au téléchargement ; point vert animé : VSIX téléchargé et vérifié, prêt à installer. Le vert persiste après installation jusqu'au rechargement, avec tooltip adapté.
- Téléchargement et installation deviennent deux actions explicites dans l'Update Center. Aucune installation automatique. Le changelog reste visible dans les deux états.
- Le paquet vérifié est conservé en mémoire dans la session de l'extension : fermer la popup ne le perd pas, redémarrer VS Code avant installation nécessite un nouveau téléchargement.
- Vérification de l'intégrité SHA-256 avant la préparation et avant installation ; synchronisation du point et du tooltip en classique et DM V3. Les animations existantes restent inchangées.
- Tests automatisés ; validation native à effectuer.
