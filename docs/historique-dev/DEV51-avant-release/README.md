# Visual Web Builder — 1.1.2-dev.51

Inspecteur visuel HTML/CSS pour VS Code, avec aperçu local et support PHP expérimental. Édition de développement privée ; la version publique stable 1.1.1 n'est pas modifiée.

## Démarrage

1. Installer le VSIX depuis **Extensions → Installer à partir d'un VSIX**, ou `code --install-extension <fichier.vsix> --force`.
2. Ouvrir un projet de confiance et un fichier HTML ou PHP. L'extension exige un espace de travail approuvé.
3. Lancer **Visual Web Builder : Ouvrir l’aperçu dans VS Code** (Ctrl/Cmd + Alt + B).
4. Activer Édition ON pour sélectionner et modifier les éléments pris en charge. En PHP, l'édition vise les règles CSS locales vérifiées ; le PHP généré n'est pas réécrit.

## Fonctions

- Inspection, sélection multiple, lasso, déplacement, redimensionnement, édition de texte et attributs HTML statiques.
- Catégories CSS, favoris, recherche, explorateurs DOM et famille, historique Annuler/Rétablir, ouverture Source.
- Panneau adaptable, opacité, URL, zoom, notifications empilées et agrandissables, animations et easter eggs.
- Lorsque les barres URL et Zoom sont détachées sur les côtés, survoler une barre pour révéler sa poignée (au-dessus en bas, au-dessous en haut) et la déplacer en haut ou en bas de son propre côté. Les zones de dépôt s’illuminent progressivement à l’approche et pulsent lorsqu’un dépôt est possible. La position de chaque barre est mémorisée ; en mode attaché, les barres reprennent leurs places habituelles.
- En position haute détachée, la barre URL dispose de sa propre largeur mémorisée (poignée latérale et double-clic pour réinitialiser), sans changer la largeur habituelle en bas ou en mode attaché. Une réserve empêche le chevauchement avec Zoom.
- Marges haut/bas symétriques en disposition détachée, dépôt URL sur toute la largeur disponible de la destination et interpolation de sa largeur à l’approche. Option « 100 % au survol » dans le menu d’opacité, indépendante pour chaque interface et mémorisée.
- Opacité au survol conservée pendant le rechargement, les gestes et l’utilisation des fenêtres associées. La poignée gauche réagit progressivement à la proximité du pointeur, à l’intérieur comme à l’extérieur, sans agrandir sa zone de clic. Les gestes de notification sont courts : glisser vers le bas pour agrandir, vers le haut pour réduire ou, depuis la carte compacte, fermer.
- Navigation locale et externe : inspecteur statique, navigateur VWB en bac à sable, navigateur VS Code et navigateur système.
- DevTools Chromium natifs : Ctrl/Cmd + Alt + Maj + D ou menu contextuel. L'ancienne console VWB n'est plus utilisée.
- Mode Développeur caché : Visual → Web → Builder, maintien 1,5 s puis code numérique (PIN fixe à quatre chiffres, empreinte dérivée PBKDF2-SHA-256, verrou visuel uniquement) ; 169 diagnostics, prototypes isolés et audits en lecture seule. Le laboratoire reste expérimental.

## PHP (bêta)

Utiliser PHP disponible dans le PATH, ou configurer `visualWebBuilderDev.phpExecutable`. L'extension peut également détecter un serveur PHP/Apache/Docker existant selon la configuration. Les règles partagées ou ambiguës peuvent être refusées ; aucune compatibilité universelle avec tous les frameworks n'est garantie.

## Sécurité et limites

Utiliser uniquement des projets locaux de confiance. Voir [SECURITE-ET-LIMITES.md](SECURITE-ET-LIMITES.md). Les protections réseau du navigateur externe ont été renforcées ; elles ne constituent pas une certification de sécurité. Les aperçus externes ne donnent pas accès à l'édition locale. Certains sites externes peuvent refuser l'aperçu.

## Développement

Les sources privées incluent les tests et laboratoires ; ils ne sont pas inclus dans le VSIX. `node tools/build.js`, `node tools/generate-stable-test-runtime.js`, `node --test tests/*.test.js`. Les anciens documents de la DEV.42 sont conservés dans `docs/historique-dev/`. Voir [CHANGELOG.md](CHANGELOG.md) et les notes de version pour le détail.

Crédits : Ben’ & ChatGPT.
