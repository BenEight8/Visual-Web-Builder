# VWB 1.1.6-dev.7

- Correctif Update Center : resynchronisation des actions ignorées et réactivation des boutons sans réponse, sans rouvrir le panneau.
- Correctif PHP Docker : détection du DocumentRoot du VirtualHost Apache actif, notamment pour les projets dont www/public est défini dans le Dockerfile, sans exposer les fichiers privés.
