# VWB 1.1.2-dev.23 — en-tête adaptatif et continuité du reload

Base : DEV.22, non écrasée. Runtime commun HTML/PHP.

## Modifications
- Calcul de la place nécessaire aux commandes, au titre, aux badges, à la source éventuelle et au fil d’Ariane. Trois dispositions, sélectionnées d’après les dimensions réelles plutôt qu’un seuil fixe. Le fil d’Ariane ne peut plus être comprimé en une petite colonne lorsque ses libellés demandent davantage de place ; retour à la ligne entre les éléments.
- Docks latéraux ancrés à environ 10 px de part et d’autre du panneau ; suivi de la largeur. L’URL est alors ancrée à droite et sa poignée est déplacée à gauche pour un redimensionnement cohérent. Hypothèse choisie car la phrase sur la cinquième capture était incomplète.
- Capsule de progression : translation verticale uniquement, sens inversé si la capsule doit se placer sous la barre pour rester visible. Durée historique 280 ms et prise en compte de la réduction des mouvements.
- Pendant le chargement, les zones interactives transparentes des poignées de l’ancien rectangle de sélection sont neutralisées et le bouton de reload conserve le curseur pointer. Cette protection cible une cause possible du curseur horizontal ; le symptôme natif n’a pas été reproduit dans cet environnement.
- Survol des boutons : suivi des coordonnées locales et de l’identité du contrôle, transfert au nouvel aperçu lors du remplacement d’iframe. La cible doit encore correspondre au même bouton aux mêmes coordonnées. La bulle est immédiatement restaurée sans relancer son fade. Aucune chaîne arbitraire ni donnée du site n’est transférée. Les sorties réelles continuent à nettoyer le survol ; le message est limité à la Webview locale, pas d’enregistrement des coordonnées.
- Easter egg du badge version : message d’origine suivi de « Crédits : Ben’ & ChatGPT — création et développement de VWB ». Délai historique de 8 s, autres animations inchangées.

## Validation
- 17/17 suites Node.js, build du bundle et contrôles syntaxiques du bundle et du runtime généré.
- `dev23-responsive-reload-smoke.py` : Chromium Linux, HTML/PHP, 7 largeurs de panneau (520 à 1480 px), fil d’Ariane profond, placement latéral à deux largeurs, translation verticale, relais de coordonnées, contrôle d’identité et texte des crédits.
- `dev23-reload-host-smoke.py` : Chromium réel et script Webview généré, API VS Code simulée ; échange de deux iframes avec documents srcdoc hors ligne, clic de rechargement puis Ctrl+R sur un autre bouton, maintien du tooltip, disparition à la sortie.
- `dev20-layout-smoke.py` et `dev22-header-preview-smoke.py` : réussis sur le code final, HTML et PHP ; dispositions/animations des docks, recherche responsive, survol enfants, progression et mode compact.

## Limites
Pas de validation dans VS Code natif Windows/macOS. Le test du reload utilise des documents hors ligne et ne constitue pas un test de connexion PHP réelle ou de timing garanti au niveau des pixels pendant l'échange. Un changement de position du bouton rend la restauration du tooltip volontairement inapplicable. Le curseur horizontal système n’a pas été reproduit ; vérifier le correctif préventif sur les machines de l’utilisateur. Le test de crédits vérifie leur contenu, pas un nouveau chronométrage du délai historique de huit secondes. L'ancien test d'animation des catégories signalé en DEV.20 n'a pas été relancé.
