# VWB 1.1.2-dev.50 — Accès Développeur et continuité visuelle

- La combinaison Visual → Web → Builder puis maintien 1,5 s ouvre un pavé numérique rouge, avec fond assombri, contour SVG animé, chiffres masqués, effacement, confirmation et croix d'annulation. Le clavier physique est également utilisable. Le PIN fixe à quatre chiffres n’est pas configurable. Seuls le sel et l’empreinte PBKDF2-SHA-256 (120 000 itérations) sont embarqués ; aucun PIN en clair. Ce contrôle reste un verrou visuel, pas une authentification : un code à quatre chiffres peut être retrouvé par recherche exhaustive et le runtime client peut être modifié. Les sessions autorisées par l’ancien code sont réinitialisées une fois ; ensuite la mémorisation de session reste inchangée.
- Après validation, animation de confirmation du titre, catégorie Développeur et notification rouge. Lors d'un maintien de désactivation interrompu, le remplissage rouge revient progressivement de gauche à droite.
- Seuil de réorganisation du bandeau familial ajusté : estimation de la largeur et marge de tolérance plus favorables à l'affichage sur la même ligne, sans supprimer le retour à la ligne sur petits écrans.
- Notifications : les cartes en attente avancent pendant la sortie de celle de premier plan ; la suivante reprend sa place sans rejouer l'entrée du haut. Le timer reste unique. Détails contextualisés pour CSS, historique, presse-papiers, synchronisation, DOM dynamique, suppression, navigation et fichiers source, avec explication générique pour les autres messages.
- Poignée gauche à l'intérieur du panneau (largeur maximale) : suivi vertical conservé, couleur neutre et aucun halo tant qu'elle n'est pas saisie. À l'extérieur, le comportement progressif de DEV.49 est conservé.

## Vérifications
- 20/20 tests Node.js, compilation et syntaxe du bundle/runtime.
- Nouveau test `tests/dev50-pin-promotion-smoke.py` : HTML et PHP simulé, PIN fixe, erreur, effacement, annulation, animation du contour, notification rouge, retour progressif, promotion et poignée intérieure.
- Diagnostics Développeur : 168 réussis, 1 non applicable, 0 échec en HTML et PHP simulé (avant retouche finale du contour SVG).
- Test historique de stabilité de l'en-tête (quatre largeurs) : HTML et PHP simulé. Test historique complet de pile : HTML réussi, partie PHP non terminée dans le délai ; le test ciblé de promotion PHP passe.
- Pas de validation VS Code native ni du cas exact de la capture. Les descriptions couvrent les familles courantes de notifications, pas chaque message individuellement.
- Tous les fichiers précédents de tests, exemples et documentation sont conservés ; trois anciens scripts d'activation adaptés au pavé numérique.

## Retouche PIN fixe (même version DEV.50)
- Suppression du réglage VS Code et de sa transmission au client. Les anciennes valeurs configurées sont ignorées.
- Les tests d’activation utilisent la variable d’environnement `VWB_TEST_DEVELOPER_PIN`, à fournir localement ; aucun code correct n’est écrit dans les scripts. Les tests Chromium hors ligne utilisent un pont de test PBKDF2 vers Python si Web Crypto est indisponible sur about:blank ; la vraie API Web Crypto est vérifiée séparément sous Node.js. Le runtime de production n’utilise aucun pont de test.
- Retouche : 20/20 tests Node.js réussis, vérification PBKDF2 avec la vraie API Web Crypto de Node.js (bon code, mauvais codes et longueurs invalides).
- Test de promotion et d’accès PIN : HTML et PHP simulé réussis, ancienne session et ancien réglage ignorés.
