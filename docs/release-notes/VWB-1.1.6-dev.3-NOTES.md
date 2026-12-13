# VWB 1.1.6-dev.3

- Ctrl+Tab / Ctrl+Maj+Tab : raccourcis natifs déclarés pour les sélecteurs globaux VS Code, limités aux aperçus VWB et DM. Le sélecteur natif peut ainsi utiliser le relâchement du modificateur Ctrl.
- Restauration DM : récupération de la session associée au chemin exact même si son onglet d'aperçu est encore masqué et n'a pas été désérialisé ; priorité à la restauration native, déduplication des aperçus.
- Inventaire des aperçus natifs mémorisé par espace de travail et fusionné avec les fichiers HTML/PHP ouverts dans le sélecteur DM, sans démarrer tous les serveurs au lancement.
