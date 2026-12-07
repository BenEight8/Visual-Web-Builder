# VWB 1.1.3-dev.13 — Finition de l’indicateur DM V3

Base : DEV.12. Correctif CSS exclusivement appliqué à l’en-tête du DM V3.

- Le texte d’état « DM V3 · moteur original · … » et les libellés des boutons « Rattacher » et « Afficher l’aperçu dans VS Code » ne peuvent plus être sélectionnés par glissement ou double-clic (`user-select: none` et préfixe WebKit).
- Les clics, le focus et l’activation au clavier sont conservés. Les champs éditables de VWB et le document inspecté ne sont pas affectés.
- Aucun autre changement fonctionnel. Version maintenue en DEV privée ; la parité complète du DM V3 et la validation native VS Code restent à confirmer.

## Validation

- Compilation du bundle et vérification de syntaxe : OK.
- 25/25 fichiers de tests Node.js : OK.
- Chromium HTML et PHP : sélection par glissement bloquée sur les trois contrôles ; messages des deux boutons vérifiés à la souris et au clavier ; sélection d'un champ de texte dans le document du moteur conservée.
- VS Code natif Windows/macOS et suites Chromium complètes non retestés pour ce correctif ciblé.
