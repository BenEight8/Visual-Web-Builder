# VWB 1.1.2-dev.49 — Opacité continue et poignée progressive

## Opacité à 100 % au survol
- Recalcul de l'interface réellement située sous le pointeur, y compris après un échange de document et lors d'un redimensionnement.
- Transmission des coordonnées du dernier pointeur à la Webview hôte et restauration à la préparation / au remplacement du document, y compris la navigation native dans l'iframe.
- Maintien de l'opacité durant les gestes sur le panneau, les barres et leurs poignées ; libération à la fin du geste.
- Rattachement des fenêtres flottantes à leur interface : recherche CSS, explorateur DOM, enfants, catégories, historique, menus, dialogues, édition du texte et opacité pour VWB ; suggestions et saisie d'URL, historique de navigation et dialogue de navigation pour URL. Les menus ouverts maintiennent l'interface d'origine opaque jusqu'à fermeture ; le panneau de réglage d'opacité reste lié au survol et aux gestes pour permettre l'évaluation de la valeur choisie.
- L'option reste désactivée par défaut. Les autres interfaces conservent leur opacité configurée hors interaction. Les réglages persistants ne changent pas.

## Poignée gauche
- Zone passive d'approche élargie : jusqu'à 52 px au-delà des bords de la poignée, avec interpolation progressive de la position verticale et de la couleur du gris vers le bleu, accompagnée d'un halo discret.
- Suivi direct à proximité immédiate ; retour animé au centre au départ. Le marqueur reste large de 3 px, sa zone de clic de 8 px, sans interception des clics dans la zone passive. Réduction des animations respectée pour les transitions de la poignée.

## Validation
- 20/20 tests Node.js ; syntaxe bundle et runtime généré.
- Chromium HTML et PHP simulé : dev49-opacity-ownership-smoke.py, dev49-opacity-reload-smoke.py, dev48-dock-opacity-smoke.py, dev36-grip-smoke.py. Le test de rechargement utilise le véritable code hôte VWB et des documents hors ligne simulés, avec échange d'iframes et remplacement natif dans la même iframe.
- Deux anciens tests de poignée (DEV.35/36) ont leur assertion de distance mise à jour pour la nouvelle zone d'approche ; les autres fichiers sont conservés.
- Validation dans VS Code natif et avec un véritable serveur PHP encore nécessaire. Tous les menus secondaires n'ont pas fait l'objet d'un test individuel.
