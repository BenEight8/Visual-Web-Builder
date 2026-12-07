# VWB 1.1.4-dev.38 — Confort d’édition et DM

- Mode Développeur : petit bump avant de chaque mot lorsque sa première lettre commence à perdre le rouge à la désactivation ; mouvement réduit respecté.
- Organisation des catégories : restauration de la seule catégorie choisie à son indice initial ; libellé position actuelle → position d’origine.
- DM V3 : notifications sous le bandeau, déplacement animé lorsque le bandeau auto-masqué change de hauteur ; réserve de hauteur accrue pour le bouton Épingler et le tooltip de poignée.
- Navigation externe : le backdrop reste présent jusqu’au clic complet, sans transmission du clic à la page inspectée ni désélection involontaire.
- PHP local : résolution de secours d’un chemin CSS relatif cassé vers un sous-chemin unique de la racine web, seulement après un 404 de stylesheet ; aucun changement de fichier PHP, aucun contournement Apache/Docker, refus des ambiguïtés et chemins hors racine.
- DM V3 : éviter de révéler de nouveau un aperçu déjà visible ; redonner le focus au contrôleur après un transfert explicite si nécessaire. Comportement des fenêtres natives à vérifier.
- Suppression du raccourci Update Center dans la barre de titre de l’éditeur VS Code ; commande palette et bouton VWB conservés.
- Source Sync (expérimental) : clic droit dans un fichier HTML/PHP enregistré → Localiser la sélection dans l’aperçu. Curseur, sélections partielles, multilignes et multicurseurs ; repérage des balises complètes, sélection multiple et défilement. PHP : inclusions littérales et occurrences rendues identifiables (boucles), correspondance structurelle prudente ; refus des ambiguïtés et des aperçus périmés. Maximum 120 éléments, aperçu ouvert en mode Édition/Inspecteur.
