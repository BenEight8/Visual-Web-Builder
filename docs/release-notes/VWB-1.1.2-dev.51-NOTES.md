# VWB 1.1.2-dev.51 — Gestes de notification et poignée gauche

- Agrandissement et réduction : seuil de 36 à 48 px selon la hauteur de la fenêtre (précédemment jusqu’à 90 px), prévisualisation accélérée. Une carte agrandie se réduit d’abord ; elle n’est pas supprimée par le même geste.
- Fermeture d’une carte compacte : glissement vers le haut de 10 à 24 px selon la géométrie et le point de saisie. Les petits mouvements ne déclenchent pas de fermeture. Les coordonnées de relâchement sont utilisées pour décider du geste ; pointercancel et perte de capture annulent le geste.
- Pile FIFO, compteur unique, suspension en mode agrandi et promotion de la prochaine carte conservés.
- Poignée gauche : même couleur et halo progressifs à l’intérieur et à l’extérieur du panneau, même retour au gris lorsqu’on s’éloigne. Dimensions visibles 3 × 26 px maximum, cible de clic 8 px, suivi vertical inchangé.
- Base : DEV.50 révisée avec PIN fixe ; code, empreinte et contrôle d’accès inchangés.

## Validation
- Compilation du bundle et génération du runtime de test ; syntaxe vérifiée.
- 20/20 tests Node.js réussis.
- Nouveau test `tests/dev51-notice-grip-smoke.py` : HTML (1500 × 900) et PHP simulé (900 × 600), petits gestes sans action, expansion et réduction courtes, fermeture, promotion FIFO, timer suspendu, comparaison de la couleur et de l’intensité intérieure/extérieure, cible de clic préservée.
- Test `tests/dev50-pin-promotion-smoke.py` adapté au nouveau comportement visuel de la poignée : HTML et PHP simulé réussis, contrôle PIN fixe et promotion conservés.
- Pas de validation native VS Code, ni de test sur trackpad physique ; tous les anciens tests ne sont pas relancés. Les seuils ont été choisis pour faciliter les gestes sans déclenchement au moindre mouvement.
