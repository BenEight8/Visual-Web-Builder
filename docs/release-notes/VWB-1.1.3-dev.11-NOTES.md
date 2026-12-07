# Visual Web Builder 1.1.3-dev.11 — Docks, historiques et focus DM V3

Version privée expérimentale basée sur la DEV.10, moteur original conservé. Les améliorations visuelles sont communes au mode classique et au DM V3.

## Nouveautés et corrections

- Chaque barre dispose de trois emplacements : sa position normale responsive, le coin haut gauche ou le coin haut droite. Les poignées de déplacement sont accessibles au survol même lorsque les barres sont alignées sur le panneau. Le coin occupé par l'autre barre n'est ni dessiné ni accepté au glissement ou au clavier. Une préférence de coin enregistrée par l'ancien système est migrée. En haut, chaque barre dispose au maximum d'une demi-largeur pour éviter le chevauchement ; le profil de largeur URL du haut reste indépendant de celui du bas. Les anciennes commandes de déplacement et le redimensionnement de la barre URL sont conservés.
- La poignée s'efface en fade down à l'approche d'une destination valide différente, reste masquée pendant le changement, puis reprend son affichage normal. Pas de changement anticipé du côté de la poignée pendant le drag. La capture du pointeur reste active jusqu'au relâchement.
- Historiques Précédent/Suivant : métadonnées des vraies listes de l'aperçu, 30 entrées par direction, sélection directe d'une page (validation de l'index et du chemin côté hôte et agent). Plus de lecture de la liste de navigation vide du document DM.
- Historiques Annuler/Rétablir : lecture du serveur de l'aperçu à l'ouverture et actualisation tant que le menu reste ouvert (30 entrées par sens), action directe ou par plage, validation de la plage de modifications pour éviter d'appliquer une ancienne liste. L'onglet Modifs complet n'est pas porté par cette modification.
- Les quatre fenêtres partagent le fade up/fade down existant des menus de catégorie (170 ms). Le contenu sortant reste visible pendant l'animation mais ne capture plus les clics ; le contenu entrant est positionné avant de devenir visible. Respect de prefers-reduced-motion.
- Les commandes DM reçues juste avant la confirmation du focus d'une fenêtre visible sont conservées au plus 350 ms (file bornée), puis rejouées uniquement après activation confirmée et nouvelle validation de la session, du document, de la sélection si nécessaire et de l'état. Les commandes dangereuses ou périmées ne sont pas forcées. Cette correction vise une cause précise des clics perdus et ne garantit pas la disparition de tous les problèmes de clics natifs.

## Validation

- 25 suites Node.js réussies, dont nouveau test de focus, liste d'historique, autorisation et rejet des actions périmées.
- Tests Chromium DM V3 complets HTML et PHP réussis : trois positions de chaque barre avec vrais mouvements de souris, indication du coin occupé absente, blocage clavier, fade down et retour à la position initiale ; historique de navigation rempli dans les deux sens et demande de navigation à une entrée précise ; animations et fermeture ; zoom continu, recherche HTML, édition CSS, bouton flottant et rattachement.
- Tests ciblés HTML/PHP : clic dans l'historique Annuler puis Rétablir, vérification de la modification effective de l'historique du vrai serveur local. Test du mode classique HTML : les deux coins et retour à la position d'origine, exclusivité.
- Le relais et le remplacement final de la page sont simulés dans Chromium. Pas de mesure de latence ou validation des fenêtres VS Code natives Windows/macOS. Le nouveau positionnement du DM V2 de secours a été adapté mais ses gestes n'ont pas fait l'objet d'un nouveau test navigateur. Les fenêtres très étroites et la persistance du placement après fermeture du DM nécessitent une validation supplémentaire. Les autres limitations du DM V3 restent en vigueur.
