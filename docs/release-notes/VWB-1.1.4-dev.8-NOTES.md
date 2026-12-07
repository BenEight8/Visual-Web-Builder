# VWB 1.1.4-dev.8 — Bandeau DM, double chevron et survol (privée)

Base : 1.1.4-dev.7 ; identifiant technique inchangé.

## Modifications
- Menu automatique replié : bouton SVG de 44 × 26 px, deux chevrons vers le bas superposés (SVG de 24 px, trait 2,6 px). Pas de texte visible, nom accessible « Afficher le bandeau DM ».
- Au survol du bouton, le bandeau se déploie ; le bouton d'appel laisse place au contrôle Épingler / Épinglé sous le bandeau. La punaise conserve le fade de 150 ms et le déplacement de 3 px. Le déclencheur reste accessible au clavier.
- Détection du survol sur le rectangle stable du bandeau (et non sa position animée), marge logique de 5 px et petite zone de continuité vers la punaise. La zone ne capture pas les clics. Suivi du pointeur dans les deux documents (coque DM et iframe). Une sortie de la fenêtre est également prise en compte aux bords du viewport.
- Déclenchement strict sur le bouton lorsque le menu est replié ; pas d'ouverture avec un bouton de souris enfoncé. Fermeture après 170 ms hors de l'ensemble, annulée au retour. Maintien pendant l'utilisation de Fichiers web ou le focus clavier.
- Slide du bandeau (220 ms) et transition de la largeur URL (280 ms, courbe originale du double-clic) de la DEV.7 conservés. Préférence d'épinglage conservée.
- Aucun changement volontaire dans le moteur d'édition ou le DM V2.

## Validation
- Build 38 fragments et vérification de syntaxe JavaScript ; 27/27 suites Node.js réussies.
- Nouveau scénario Chromium HTML/PHP `tests/dm114-chevron-hover-smoke.py` : SVG, déclenchement précis, déplacement avec bouton enfoncé, survol du bord supérieur, marge de continuité, épinglage/désépinglage et accès clavier réussis.
- Scénarios Chromium HTML/PHP de mouvement du bandeau et redimensionnement animé de l'URL, et de DMMP 20 fichiers réussis.
- 60 configurations géométriques HTML/PHP sans chevauchement après stabilisation.
- Limites : tests dans Chromium avec coque VS Code simulée ; pas de validation native Windows/macOS. Suites exhaustives d'édition et anti-flash, DM V2 non retestés. Les correctifs correspondants sont conservés. DM V3 expérimental et PHP bêta.
