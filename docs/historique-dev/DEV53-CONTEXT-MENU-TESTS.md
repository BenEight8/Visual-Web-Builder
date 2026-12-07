# DEV.53 — Menu contextuel neutre en lecture seule

- Part de DEV.52 ; changement du seul chemin de construction du menu contextuel (et de la version/manifeste).
- Hors édition et en sécurité responsive, le sous-titre est « Commandes générales », jamais le nom de balise ou son sélecteur.
- Dans ces contextes, le clic droit n'effectue aucune sélection implicite.
- En édition ON et espace normal, les informations précises sur l'élément sont conservées.
- Les tests Chromium automatisés et leurs limites sont consignés dans le compte rendu de livraison.
