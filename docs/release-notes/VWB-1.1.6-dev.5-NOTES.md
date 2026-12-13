# VWB 1.1.6-dev.5

- Restauration native : aucune création de fenêtre de secours, aucun déplacement ou affichage forcé. Reconnexion par les serializers existants, sans minuteur de réouverture ; les onglets masqués non encore chargés restent en attente.
- DM : Maj + clic sur Rattacher revient à l’aperçu associé, avec indication contextuelle.
- Favoris : étoile et commandes de tri restent lisibles même quand la propriété CSS est inapplicable. Déplacement par glisser-déposer dans le Shadow DOM, indication avant/après, aperçu flottant et animation des déplacements par les trois commandes. Commandes de tri regroupées dans l’en-tête du paramètre.
