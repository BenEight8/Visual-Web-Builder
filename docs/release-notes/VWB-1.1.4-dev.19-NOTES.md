# VWB 1.1.4-dev.19 — Placement interdit et liste vide

Base DEV.18. Version privée expérimentale, DM V3 et PHP bêta.

## Modifications
- Les coins occupés interdits participent à la même détection géométrique que les coins autorisés, mais restent non validables. Les règles de placement et les seuils de 35/48 px, approche de 300 px, sont conservés.
- Réutilisation du tooltip de permutation : « ⊘ Placement impossible », rouge, mêmes ancrages et trajet adaptatif (droite/diagonale/courbe), animation des tirets de 480 ms. Contour rouge de la barre déplacée, puis de la cible au contact. À l'arrivée, les tirets se masquent comme pour le guide bleu.
- Hors emplacement disponible, après un déplacement significatif, avertissement rouge sans ligne (aucune cible réelle). Sur une destination autorisée, retour aux indications ordinaires. Aucun changement de position au relâchement interdit ; retour animé de 280 ms. Nettoyage des états lors du relâchement, d'Échap ou de l'annulation.
- Le tooltip conserve son placement adaptatif existant ; il peut être masqué si aucun emplacement sans chevauchement n'est disponible. Aucun changement des dimensions enregistrées ni du moteur d'édition.

- Correctif DMMP : ouverture normale avec 0 fichier et 0 aperçu ; message intégré « Aucun fichier web ouvert. », actualisation en direct conservée. Pas de notification pour ce cas normal.

## Validation initiale (placement interdit)
- Build 38 fragments et syntaxe : OK. 31/31 suites Node.js, dont test dédié (coin interdit, géométrie invalide, absence de cible, retour à un échange autorisé).
- Chromium : 4 scénarios rouges (HTML/PHP, URL et Zoom), animation, ancrages, retour sans déplacement, cible libre et échange bleu ; 8 permutations de régression à 1740 px, URL 460/1600 px, HTML/PHP.
 - Glissements, annulation et clavier : HTML/PHP réussis, écart maximal échantillonné de 0 px.
- Mode classique HTML : échec du test de temporisation du fondu à deux reprises ; cause non établie, aucune modification du moteur de fondu.
- VS Code natif, DM V2, anti-flash et suites exhaustives d’édition non retestés. Pas de publication.

## Validation du correctif DMMP
- Build et syntaxe OK, 31/31 suites Node.js, dont test étendu du relais VS Code simulé (liste initiale vide, actualisation, fermeture).
- Chromium : 2/2 scénarios HTML/PHP (ouverture vide, absence de notification, actualisation, fermeture et réouverture).
- VS Code natif et autres tests Chromium non relancés pour ce correctif. Version conservée à 1.1.4-dev.19 à la demande.
