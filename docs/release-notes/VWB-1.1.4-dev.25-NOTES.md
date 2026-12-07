# VWB 1.1.4-dev.25 — développement privé

Base : DEV.24.

## Déplacements URL / Zoom
- Loin d’une cible, le déplacement n’affiche plus l’avertissement rouge générique. Un dépôt sans destination valide est toujours annulé.
- Alerte rouge uniquement à proximité d’une cible interdite réellement visée : marge de 24 px au-delà des seuils de contact existants, alignement horizontal des barres et progression vers la cible. Les échanges entre deux coins supérieurs restent possibles sous réserve de la géométrie.
- Le coin inférieur opposé reste interdit, même vide, lorsque les deux barres disposent de leurs emplacements latéraux distincts. Aucune nouvelle destination enregistrable n’est introduite. En disposition empilée, pas de coin latéral fictif.
- Le guide bleu adaptatif vise également les emplacements libres. Tooltip « Placer la barre · Rapprocher », puis « Placer la barre ici » quand le dépôt est prêt ; le tracé disparaît à ce seuil. Les seuils de contact des destinations autorisées (35 px horizontal, 48 px vertical) et le rayon d’approche (300 px au-delà du contact) sont inchangés.
- Le guide garde ses droites, diagonales, courbes et l’animation directionnelle de 480 ms. Les retours et permutations conservent leurs animations existantes.

## Validation
- Compilation des 38 fragments et vérification syntaxique du bundle : OK.
- 33/33 tests Node.js : OK.
- Chromium, DM V3 HTML et PHP : 14 scénarios ciblés réussis (2 permutations interdites puis récupération et échange autorisé, 4 coins inférieurs opposés vides/occupés, 1 retour inférieur autorisé, pour chaque type de fichier).
- Régressions Chromium DM V3 HTML/PHP : permutations dans les deux sens, annulation, clavier, préférences et suivi de la poignée (écart maximal mesuré : 0 px) : OK.
- Mode classique HTML : déplacements et permutations, annulation et fondu de la poignée : OK.
- Vérification native VS Code, DM V2 et suites exhaustives d’édition non effectuées. Les coins inférieurs opposés sont testés dans la disposition latérale à 1740 × 860 px.
