# VWB 1.1.4-dev.43 — Docker PHP : fichiers internes

- Détection du DocumentRoot Docker indépendante du fait que le fichier PHP sélectionné soit publiquement accessible.
- Depuis un fichier interne (par exemple www/src/App/Thief.php), ouverture du point d’entrée www/public/index.php du même projet si le montage et la racine web sont reconnus.
- Réutilisation de la session publique existante, sans doublons ; les pages PHP effectivement accessibles restent ouvertes directement.
- Prise en charge du montage du dossier www ou du dossier public seul. Aucun élargissement de la racine web ni URL de traversée de répertoires ; racines ambiguës ou non vérifiables restent refusées.
- Tests avec structure php02, Docker simulé et serveur HTTP réel. Test Docker natif nécessaire.
