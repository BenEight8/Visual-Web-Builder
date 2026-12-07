# VWB 1.1.4-dev.39 — Source Sync, accès direct

- Source Sync ouvre automatiquement un aperçu HTML/PHP manquant dans un groupe voisin, attend son rendu puis localise la sélection ; un aperçu existant périmé est actualisé si nécessaire. Les fichiers inclus déjà identifiables restent associés à leur aperçu.
- Un simple clic droit suffit : le curseur désigne la balise ; sur l’indentation ou en fin de ligne, VWB cherche la balise la plus proche sur cette ligne uniquement. Sélections partielles et multiples conservées, ambiguïtés et commentaires non interprétés.
- Les actualisations HTML sans rechargement complet transmettent le nouvel identifiant de rendu au moteur Source Sync.
- Le mode Édition/Inspecteur s’active lors d’une localisation explicite valide si nécessaire.
- Commande contextuelle : 🎯 Localiser dans l’aperçu VWB.
- Tests ciblés sur le texte du lien Source Sync Lab, les fins de ligne et les sélections partielles ; validation native VS Code à effectuer.
