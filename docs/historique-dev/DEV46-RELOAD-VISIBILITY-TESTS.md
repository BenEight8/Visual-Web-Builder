# DEV.46 — tests ciblés (2 novembre 2026)

## Scénarios Chromium automatisés

- `Masquer` avec le bouton VWB : panneau devient `display:none`, bulle `display:flex`, sauvegarde locale `__vwb_panel_hidden_v1=1`. **PASS**.
- Recréation du document avec état masqué stocké : panneau masqué dès sa construction et bulle visible, sans action de l'utilisateur. **PASS**.
- Survol de la bulle de réaffichage : dimensions et position strictement inchangées (`Δx=0`, `Δy=0`, `Δlargeur=0`, `Δhauteur=0`), tooltip « Afficher Visual Web Builder » visible. **PASS**.
- Clic explicite sur la bulle : panneau visible, bulle masquée, état sauvegardé remis à `0`. **PASS**.
- Simulation console Chromium : 15 appels immédiats à `clearPreviewConsole()` → 15 appels à `console.clear()` ; option désactivée → aucun appel forcé. **PASS**.
- Build Node : assemblage des 36 fragments et contrôle de syntaxe du bundle/extension. **PASS**.
- Rechargement « seamless » : suppression du cross-fade de 155 ms entre deux iframes dont les barres étaient simultanément visibles ; basculement dès que le document de remplacement est prêt. **Implémenté, intégration réelle macOS non testée**.

## Limites

- Ces tests ont été exécutés sur Chromium headless avec DOM chargé sans serveur VS Code réel. L'actualisation réelle après chaque sauvegarde HTML/CSS/JS et les DevTools Chromium natifs de VS Code macOS nécessitent une validation utilisateur.
- Dans Chromium, le message d'interface « Console was cleared » peut être ajouté par les DevTools après `console.clear()` ; cette indication n'est pas un ancien log conservé.
- Les autres améliorations de DEV.45 restent disponibles ; la migration Shadow DOM reste en phase de validation réelle.
