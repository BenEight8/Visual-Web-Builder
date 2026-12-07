# Visual Web Builder 1.1.3-dev.9 — DM V3 : zoom continu et navigation DOM

Version privée expérimentale, basée sur les sources 1.1.3-dev.8. Le moteur d'interface original reste exécuté localement dans le DM V3. Le DM V2 demeure disponible en repli.

## Correctifs

- Zoom : le curseur natif reste actif lors des réponses de l'aperçu. La valeur et le compteur sont mis à jour localement ; les demandes intermédiaires sont regroupées à environ 80 ms, la dernière valeur est envoyée au relâchement. Le zoom distant ne déclenche plus de transition artificielle busy/non-busy à chaque étape. Les réponses anciennes ne déplacent pas le curseur pendant un geste actif. Un aperçu réellement occupé peut différer une demande ; les tentatives sont bornées dans le temps.
- Loupe HTML : ouverture du panneau de recherche original, alimenté par l'arbre réel du document associé. Filtrage par balise, ID, classe et texte direct, branches dépliables, navigation clavier et aperçu distant. Envoi de métadonnées simples à l'ouverture, sans HTML ni scripts ; sélection par identifiants locaux au document, contrôlés par le relais et le moteur source. Au maximum 2 000 éléments par arbre, signalement si tronqué. L'arbre est libéré à la fermeture des explorateurs lorsque la commande de nettoyage est reçue. Les changements dynamiques sont récupérés à la prochaine ouverture.
- Fil d'Ariane : chaîne des ancêtres réels, élément courant, enfant unique ou bouton d'exploration des enfants, badge de sélection multiple. Les clics sélectionnent les véritables éléments ; les infobulles restent locales et les cadres de prévisualisation sont dessinés sur le site. Le clic droit contextuel avancé du fil d'Ariane n'est pas encore porté.
- Explorateur des enfants : réutilisation du panneau, du moteur de dépliage et des styles originaux sur un modèle de métadonnées inerte. Le fond DM demeure non inspectable.

## Validation

- 24 suites Node.js, dont un nouveau test de validation des identifiants distants, de la limitation des métadonnées et de l'isolation des documents.
- Banc Chromium avec relais VS Code simulé, HTML et PHP : maintien du clic sur le curseur de zoom et progression 165 → 220 → 285 → 340 %, recherche HTML au clavier, survol avec aperçu réel, sélection d'un ancêtre et d'un enfant, modification CSS réelle. Les tests de non-régression incluent le fond inerte, les poignées, le bouton flottant, le chargement, la navigation et le rattachement.
- Pas de mesure de FPS, de consommation CPU ni de test dans deux fenêtres natives VS Code. L'arbre distant est limité ; le clic droit du fil d'Ariane, les onglets HTML/Avancé/Modifs, les pseudo-états, les breakpoints et les autres opérations non portées restent expérimentaux ou non disponibles.
