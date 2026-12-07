# VWB 1.1.2 — DEV.35

Base : DEV.34, non modifiée. Les changements ciblent la zone passive de la poignée, la recherche CSS et les interactions entre l’historique et la prévisualisation.

- Poignée : 12 px d’anticipation de chaque côté de la hitbox de 8 px, soit 32 px au total au lieu de 56. Taille visible de 3 px et hauteur maximale de 26 px conservées, ainsi que le suivi direct et le retour animé au centre.
- Recherche CSS : la transition de visibilité rendait le champ flottant non focalisable au moment du clic. Visibilité immédiate, animation d’opacité/transform conservée, focus sans scroll et restauration du focus après déplacement du champ. La fenêtre est positionnée à partir des limites du viewport visible avec une marge de 8 px ; dans un espace très court, elle peut recouvrir une partie du panneau VWB pour rester accessible.
- Vidéo : les changements de position de la grille PHP et les sauts de scroll autour d’Annuler/Rétablir sont visibles. La vidéo seule ne permet pas de confirmer une cause unique. Les sources présentaient des risques concrets : capture du scroll de survol, restaurations répétées et différées, chevauchement d’opérations d’historique et déclenchement du scroll familial par un pointerenter causé par le layout. Ces interactions sont protégées. Les actions d’historique concurrentes sont ignorées pendant l’opération active ; les gestes CSS ne démarrent pas pendant celle-ci. Le déplacement Alt et la logique des écritures CSS restent conservés.

## Validation
- 19/19 suites Node.js ; syntaxe bundle et runtime généré.
- Chromium HTML et PHP : frappe immédiate dans la recherche à quatre tailles de fenêtre et en panneau développé, focus lors du changement de placement, bounds du popup, historique simulé concurrent et restauration de la position de scroll, survol familial après historique.
- Chromium HTML et PHP : test de la DEV.32 (scroll de page et conteneurs imbriqués, aperçu temporaire, validation au clic) ; poignée étroite, dimensions constantes, glissement et double-clic de réinitialisation.
- Serveur PHP réel et API VS Code simulée : trois cycles undo/redo d’un déplacement CSS, vérification du fichier source et du style calculé ; redimensionnement et protections sur les règles partagées.
- Pas de VS Code natif macOS/Windows dans le banc : le bug exact de la vidéo doit être confirmé sur le projet de l’utilisateur. Campagne visuelle exhaustive non relancée.
