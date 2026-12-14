# VWB 1.1.6-dev.11

- CSS Preview : périmètre recentré sur le projet de la feuille CSS et les fichiers qui la chargent effectivement, avec les inclusions PHP locales résolubles. Les classes ou balises communes d’autres projets ne suffisent plus.
- Analyse sans exécution des liens stylesheet et du HTML littéral produit par echo/print PHP, ainsi que des inclusions locales statiquement résolubles. Les expressions réellement dynamiques demeurent hors périmètre.
- Compteurs numériques uniquement à côté du sélecteur, passage à la ligne si nécessaire ; détail du composant conservé dans la fenêtre d’informations.
- Toute la ligne Propriétés CSS est cliquable.
- Fermeture des fenêtres d’utilisation en fondu sans perte prématurée de leur plan d’affichage.
- Canal DEV uniquement ; PUBLIC inchangé.
