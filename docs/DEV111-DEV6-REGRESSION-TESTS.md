# VWB 1.1.1-dev.6 — Contrôles de régression

Base de départ : V1.1.1-dev.5. La V1.1.0 STABLE reste indépendante et inchangée.

## Modifications

- Le menu de réorganisation des catégories CSS reprend le langage visuel VWB : en-tête avec icône et position, groupes d'actions, séparateurs, états désactivés et focus clavier.
- Les descriptions au survol des catégories s'affichent de façon centrée avec l'animation fade/translate identique aux tooltips des boutons VWB, à l'ouverture et à la fermeture ; animations réduites respectées.
- Le mode sécurité (fenêtre trop étroite/basse) présente une transition visuelle de garde à l'entrée et à la sortie, sans différer la protection des interactions. Conservation de l'hystérésis largeur/hauteur existante.
- Le menu contextuel du fil d'Ariane n'affiche plus les entrées redondantes « Sélectionner » et « Centrer dans la page » ; « Ouvrir dans la catégorie HTML » est le nouveau libellé. Le double-clic pour centrer un élément est conservé.
- Le menu contextuel du BODY conserve navigation HTML, exploration des enfants et copie ; la modification globale du texte, la duplication et la suppression en sont exclues.
- Le clic droit sur le fond du BODY dans la page ouvre le menu BODY et non plus le menu générique de page. Les clics sur les contrôles VWB restent interceptés par leurs propres gestionnaires.
- La copie du sélecteur CSS depuis les menus contextuels ne déclenche plus la notification flottante ; la confirmation de copie au niveau du panneau demeure.

## Validation automatisée

- `node --test tests/*.test.js` : 5 suites OK, dont les 33 contrôles individuels historiques.
- `node tools/dev6-browser-runtime.js` puis `python tests/dev6_chromium_smoke.py` (avec Playwright Chromium disponible) : PASS sans erreur JS.
- Cas Chromium vérifiés : tooltip visible et centré, disparition avec fade, menu catégories correctement stylé, menu BODY du fil d'Ariane, absence de Dupliquer/Supprimer/Éditer le texte sur BODY, absence de notification de copie flottante, clic droit sur BODY dans la page, conservation de Dupliquer/Supprimer sur un élément standard, garde responsive et animation d'entrée/sortie.
- Tests exécutés en navigateur Chromium headless sous Linux. Les effets en VS Code Windows/macOS restent à valider par l'utilisateur.

## Actions à refaire dans VS Code

1. Survoler une catégorie CSS (incluant une proche des bords de fenêtre) : délai puis fade haut/bas et textes centrés.
2. Ouvrir le clic droit d'une catégorie, naviguer au clavier et réorganiser plusieurs catégories ; vérifier la persistance après relance.
3. Réduire puis agrandir la fenêtre à travers les seuils sécurité en largeur et en hauteur ; vérifier la transition sans accès aux commandes en sécurité.
4. Clic droit sur BODY depuis le fil d'Ariane puis depuis la page : uniquement actions utilisables, aucune duplication/suppression.
5. Clic droit sur élément ordinaire : conserver les modifications disponibles.
6. Copier un sélecteur CSS : presse-papiers OK, sans notification flottante près du clic.
