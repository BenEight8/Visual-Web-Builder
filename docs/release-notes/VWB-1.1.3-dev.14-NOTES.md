# VWB 1.1.3-dev.14 — Démarrage du DM V3 depuis le panneau

Base : DEV.13. Ajout d'un bouton SVG (fenêtre et flèche sortante), entre Source et Édition ON/OFF. Il utilise les styles des boutons icônes et le moteur d'infobulles existant. Accessible au clavier (Entrée/Espace), visible en HTML et PHP local, absent du moteur DM V3 et des aperçus externes. Le miroir V2 masque également cette commande.

La commande réutilise le message `dm-open-request` et la confirmation native VS Code existante, qui exige un workspace de confiance et un aperçu actif. Aucun changement de passerelle ni du moteur DM V3. Le libellé ancien du laboratoire Développeur a été aligné sur V3.

## Validation

- Bundle assemblé depuis les fragments, syntaxe vérifiée ; 25/25 suites Node.js.
- Test Chromium `dm14-start-button-smoke.py` réussi en HTML et PHP : emplacement SVG, tooltip, clic, Entrée/Espace, refus du clic synthétique, fenêtre 650 px, masquage pendant détachement et restauration après rattachement (relais simulé), absence du bouton dans le DM V3.
- Les suites Chromium complètes, l'ouverture native de la Webview et les gestes DM V2 n'ont pas été retestés. Version privée DEV ; la parité complète du DM V3 reste à confirmer avant STABLE.
