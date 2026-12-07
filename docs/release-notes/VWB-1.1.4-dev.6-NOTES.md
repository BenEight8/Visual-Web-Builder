# VWB 1.1.4-dev.6 — Bandeau DM adaptatif (privée)

Base : 1.1.4-dev.5. Identifiant conservé ; 1.1.3 PUBLIC intacte.

## Correctifs et nouveautés
- DM PHP : la vérification asynchrone de la source CSS ne publie plus d'état intermédiaire de lecture seule pour une nouvelle sélection. La dernière sélection affichée reste stable jusqu'à la résolution, puis le nouvel état est transmis. Les jetons de sélection restent vérifiés côté aperçu ; une commande adressée à une ancienne sélection ne peut pas être appliquée à la nouvelle cible. Les véritables restrictions d'édition restent inchangées.
- Protection visuelle supplémentaire des contrôles VWB dans l'aperçu détaché. Les cadres de sélection et les outils d'interaction avec le site restent visibles.
- Le bandeau DM est désormais superposé à la surface de travail, sans réserve noire permanente. Bouton inférieur avec punaise : épinglé par défaut, ou masquage automatique. En mode automatique, une petite zone DM V3 reste accessible ; survol de la zone supérieure centrale ou focus clavier pour déployer le bandeau, fermeture après sortie (220 ms), sauf pendant l'utilisation du sélecteur de fichiers. Préférence conservée dans l'état de la Webview lorsque disponible.
- La barre URL utilise le budget latéral réellement disponible autour du bandeau. Si la place est insuffisante, les barres concernées passent en dessous. La largeur préférée de l'URL est conservée lorsque la réduction temporaire est imposée par le bandeau. Le plafond de hauteur du panneau tient compte des emplacements des barres ; limite CSS appliquée aussi pendant la transition de largeur. Les positions exclusives et la poignée de dépôt de la DEV.5 restent disponibles.
- Aucune nouvelle commande globale ni nouvelle page Options DM.

## Validation
- Build 38 fragments, syntaxe JavaScript, 27/27 fichiers de test Node.js réussis ; manifeste et contenu du VSIX vérifiés.
- Tests Chromium : changement de sélection et écriture CSS réelle en HTML ; scénario PHP ciblé avec délai artificiel de 120 ms par vérification de règle, aucun état intermédiaire non éditable pour les trois sélections testées, écriture CSS et rattachement réussis. Une tentative du scénario PHP historique a échoué avant réception du premier état ; le test ciblé attend explicitement le premier état et passe.
- Géométrie : 30 configurations HTML et 30 PHP (1740×860, 1200×720, 920×650, largeurs minimale et maximale, cinq placements), sans chevauchement après stabilisation ; masquage automatique, survol, adaptation de largeur et maintien du bandeau pendant le sélecteur validés. Scénario de glissement réel de la poignée URL ajouté.
- DMMP : 20 cartes, recherche/filtres, défilement, cascade et actualisation validés en HTML/PHP sur le build final.
- Anti-flash au rechargement : 265 images HTML + 296 images PHP échantillonnées, aucun contrôle VWB visible dans l'aperçu DM ; rattachement et mode classique visibles.
- Limites : tests Chromium avec relais VS Code simulé, pas de mesure image par image du changement de sélection dans VS Code natif ni de garantie sur toutes les transitions. Les dimensions extrêmes, le placement des fenêtres natives, le DM V2 et les suites exhaustives ne sont pas validés. La vérification de règle PHP peut encore retarder brièvement la mise à jour si le serveur est lent ; l'interface n'affiche pas prématurément un état d'écriture autorisée. DM V3 expérimental, PHP bêta.
