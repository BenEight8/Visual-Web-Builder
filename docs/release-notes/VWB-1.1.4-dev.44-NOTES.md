# VWB 1.1.4-dev.44 — Aperçus PHP internes et textes echo

- Les fichiers PHP privés dans un projet à racine public/index.php ont leur propre aperçu statique, sans redirection vers index.php, sans exécution arbitraire des méthodes, et sans dépendre de la détection Docker. Les pages publiques conservent leur vrai rendu Docker.
- Extraction conservative des chaînes littérales echo (sans interpolation ni expressions), affichage du fichier et des lignes ; absence de rendu expliquée pour les classes/interfaces sans echo littéral. Aucun changement de code source ni exposition du dossier src.
- Dans les vrais rendus PHP, les textes nus de body et des conteneurs mixtes sont encapsulés dans des spans de prévisualisation sélectionnables, recherchables et présents dans la ligne familiale (DM inclus via l’arbre existant). Des sorties adjacentes sans séparateur restent un même nœud de texte.
- Les éléments synthétiques ne sont pas éditables comme des balises source ; CSS/source protégés. Rendu natif Docker et comportement visuel à valider.
