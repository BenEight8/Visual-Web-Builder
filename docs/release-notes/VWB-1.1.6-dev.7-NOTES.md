# VWB 1.1.6-dev.7

- Correctif Update Center : resynchronisation des actions ignorées et réactivation des boutons sans réponse, sans rouvrir le panneau.
- Correctif PHP Docker : détection du DocumentRoot du VirtualHost Apache actif, notamment pour les projets dont www/public est défini dans le Dockerfile, sans exposer les fichiers privés.

- Interface : les pages de diagnostic PHP générées par VWB affichent son logo et son titre, et verrouillent Édition OFF en aperçu classique et en DM. Les véritables pages du projet conservent leur mode d’édition.
