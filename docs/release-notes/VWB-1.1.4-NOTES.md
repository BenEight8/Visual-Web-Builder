# VWB 1.1.4 — PUBLIC

Version stable issue de la DEV 49 validée. Cette mise à jour conserve l'identifiant de l'extension et les réglages existants.

## Nouveautés

- **Detached Mode V3 et gestion multi-aperçus :** contrôleur détachable dans une fenêtre VS Code, liste Fichiers web, changement d'aperçu associé, restauration des fenêtres et des onglets via VS Code et reconnexion avec de nouvelles sessions. DM V2 demeure disponible en secours.
- **PHP et Docker (bêta) :** meilleure détection de Compose et des racines web, consultation des chaînes echo littérales, mode de secours HTML interactif sans exécution PHP lorsque Docker est indisponible, reconnexion au rechargement et fenêtre de logs PHP.
- **Centre de mise à jour :** canaux DEV et Public séparés, notes cumulées avec recherche, téléchargement explicite et vérification de taille et SHA-256 avant installation.
- **Centre de paramètres :** recherche, réglages groupés, réinitialisation, personnalisation et synchronisation des préférences.
- **Responsive :** aperçu aux dimensions CSS choisies, rotation et formats personnalisés, dans les limites de l'espace VS Code.

## Interface et corrections

- Explorateur HTML organisé autour de BODY, avec les descendants et fragments de texte visibles ; consultation en lecture seule et survol temporaire lorsque l'édition est verrouillée.
- Harmonisation HTML/PHP/DM des menus, infobulles, couleurs, animations, poignées et barres URL/Zoom ; recherche CSS et favoris améliorés.
- Amélioration du focus clavier, notamment Tab, et restauration native des aperçus ; ancien mode de restauration conservé.
- Nettoyage conservateur du code, sans suppression volontaire de fonctionnalité active. Box Model et comparateur CSS conservés en réserve.

## Installation et limites

VS Code 1.95 ou supérieur. Installer le fichier `visual-web-builder-1.1.4.vsix` depuis **Extensions → … → Installer à partir d'un VSIX**. Une installation DEV doit passer manuellement au VSIX stable : les canaux ne se remplacent pas automatiquement.

Le PHP et DM V3 restent expérimentaux/bêta. Utiliser uniquement des espaces de travail de confiance. Voir le README et SECURITE-ET-LIMITES.md. Les tests Node et Chromium ne constituent pas une certification de sécurité ni une garantie de toutes les configurations natives.

**Crédits :** Ben’ — fondateur et mainteneur ; ChatGPT (OpenAI) — assistance au développement, à l'architecture, au débogage et aux tests.
