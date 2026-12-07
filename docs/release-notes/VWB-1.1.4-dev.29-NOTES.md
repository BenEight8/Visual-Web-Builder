# VWB 1.1.4-dev.29 — Update Manager & interface

- Bouton Update déplacé entre le numéro de version et le badge HTML/PHP ; trois hauteurs identiques de 19 px. La barre d’actions retrouve sa place pour Masquer.
- Tooltips des recherches CSS et DOM : restauration après fermeture si le pointeur est toujours sur le bouton, après stabilisation du layout. L’opacité conserve le même comportement.
- Les trois boutons de popup affichent un contour actif cohérent tant que leur menu est ouvert.
- Canaux DEV et Public séparés : versions et VSIX distincts, accès anonyme prioritaire, jeton uniquement pour le canal DEV si le dépôt est privé. Les versions publiques ne demandent jamais de jeton.
- Tests Node et validation du bundle automatisés. Vérification visuelle native et installation réelle à effectuer sur macOS/Windows.
