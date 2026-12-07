# Visual Web Builder 1.1.2 — DEV.24

## Modification ciblée
- Badge de version : le clin d’œil 👋😀 apparaît seul après 8 secondes de survol.
- Après 3,2 secondes, les crédits Ben’ & ChatGPT remplacent le clin d’œil dans la même infobulle.
- Puis 14 anecdotes/astuces sur VWB, mélangées par cycle, défilent toutes les 4,5 secondes (hors durée du fondu). Les crédits reviennent à chaque cycle. La bulle reste ouverte ; seuls les textes sont animés (180 ms de sortie, 220 ms d'entrée).
- Arrêt du cycle à la sortie du pointeur, au clic ou à la perte de focus ; un nouveau survol repart du clin d’œil après le délai initial.
- Détection du survol du badge renforcée par hit-test et coordonnées, pour ne pas dépendre uniquement de :hover dans le Shadow DOM. Respect de prefers-reduced-motion pour les changements de texte.
- Huit clics sur le badge, confettis et autres easter eggs conservés dans le code. Aucune autre fonctionnalité volontairement modifiée.

## Validation
- 17/17 suites Node.js réussies.
- Compilation des 39 fragments, vérification syntaxique du bundle et du runtime.
- Chromium : test ciblé HTML/PHP (délais d'attente accélérés ; PHP en réduction des mouvements), puis test HTML aux délais réels de 8 s, 3,2 s et 4,5 s. Clin d’œil seul, crédits séparés, deux anecdotes successives, même nœud DOM, fermeture à la sortie, redémarrage du cycle testé avec délais accélérés.
- Limites : cycle complet des 14 anecdotes, confettis et intégralité des interactions historiques non rejoués dans cette campagne. VS Code natif macOS/Windows non testé ; ancien test des catégories non relancé.
