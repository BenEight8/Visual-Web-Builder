# VWB 1.1.4-dev.36 — Détection et disposition de l’Update Center

- Vérification silencieuse toutes les 20 secondes en DEV connecté à GitHub, même sans ouvrir la popup ; point et bordure bleus diffusés automatiquement en classique et DM V3. Les vérifications anonymes sont espacées de 2 minutes et les limites GitHub sont respectées.
- Popup dimensionnée à la hauteur utile, sans plafond artificiel de 520 px. Priorité au placement près du bouton si la hauteur le permet, sinon utilisation de l’espace disponible dans la fenêtre.
- En-tête et boutons fixes, seule la partie centrale défile lorsque nécessaire, avec barre de défilement fine et discrète. Animations et blocage du clic droit conservés.
- Pas de réinitialisation de la popup si une vérification automatique retrouve exactement la même version. Téléchargement et installation restent explicites.
- Tests automatisés ; contrôle visuel natif VS Code à effectuer.
