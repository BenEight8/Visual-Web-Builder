# VWB 1.1.4-dev.30 — Fluidité et tooltip Update

- Redimensionnement horizontal : regroupement des mouvements par frame, largeur mise à jour en temps réel, sauvegarde unique au relâchement.
- Suppression des recalculs concurrents du bandeau et des docks pendant le glissement ; recalcul final, préservation du double-clic et des raccourcis.
- Tooltip Update : disparition au clic et à la perte de focus ; le retour de focus natif ne déclenche plus l’infobulle sans mouvement réel de la souris sur le bouton.
- Tests automatisés ; fluidité et comportement des fenêtres modales à valider dans VS Code natif sur macOS/Windows.
