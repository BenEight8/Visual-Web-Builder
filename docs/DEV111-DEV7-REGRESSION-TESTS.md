# DEV.7 — non-régression sur animations et poignée

- `node --test tests/*.test.js` : 5 suites, sécurité, presse-papiers, HTML et sélecteurs.
- `node tools/dev7-browser-runtime.js` puis `python tests/dev7_chromium_smoke.py` :
  1. Centrage des textes des catégories sans déplacer l'icône ou le compteur.
  2. Fermeture fade-down du menu sans effacement prématuré de son contenu.
  3. Slide du **cadre actif entre les boutons CSS** (jamais les champs), direction et largeur adaptées, clics rapides sans résidus.
  4. Tooltip de la poignée continuellement visible pendant `pointerdown`, déplacement et `pointerup` lorsqu'on reste sur la poignée.
  5. Désactivation des animations de catégorie en mode `prefers-reduced-motion`.
- Les scénarios antérieurs `python tests/dev6_chromium_smoke.py` et `python tests/dev6-hotfix-smoke.py` ont également été rejoués contre le runtime reconstruit de DEV.7.
- Test Chromium Linux headless : ne remplace pas la validation manuelle dans VS Code sur macOS et Windows.

### Retouche DEV.7 — bordure active (4 novembre 2026)

- `python tests/dev7_tab_indicator_smoke.py` : position du cadre actif, navigation Transform → Effets, retour/clics rapides, changement de taille, défilement horizontal, réorganisation par clic droit et mode `prefers-reduced-motion`.
- `python tests/dev7_chromium_smoke.py` : menu fade-down, tooltip de poignée et confirmation qu'aucune animation n'est appliquée aux champs.
- La seule animation de navigation concerne l'indicateur sur la barre des catégories ; les valeurs HTML/CSS s'affichent immédiatement.
