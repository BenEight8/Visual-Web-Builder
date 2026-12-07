# VWB 1.1.4-dev.17 — Regroupement des aperçus et SVG du DM

Base : DEV.16. Identifiant conservé ; DM V3 expérimental et PHP bêta.

## Modifications
- Ouverture classique ou depuis Fichiers web : recherche des colonnes actuelles des aperçus existants (sessions et onglets restaurés), exclusion des groupes identifiés comme DM, préférence pour le groupe contenant le plus d’aperçus ; à égalité, groupe source si disponible, puis colonne la plus basse. Depuis le DM, le choix est évalué au moment de créer la Webview, après le démarrage du serveur ; preserveFocus=true. En ouverture classique preserveFocus=false. Si aucun aperçu n’existe, le premier placement classique respecte le réglage existant ; depuis le DM un groupe non-DM existant est préféré au split de dernier recours.
- Les aperçus déjà ouverts ne sont pas regroupés de force. Le placement dépend des colonnes exposées par l’API VS Code, qui ne donne pas une garantie de regroupement entre fenêtres natives indépendantes. Les groupes contenant des DM sont exclus des nouvelles ouvertures dans la mesure où ils sont identifiables. Le tooltip d’activation DM reste inchangé, conformément à la demande.
- Icônes SVG inline de 16 px : flèche entrante pour Rattacher, écran avec flèche pour Afficher l’aperçu, fichier avec chevrons pour Fichiers web. Animation locale 220 ms sur une partie du SVG (translation ou agrandissement), retour fluide, aucune variation de dimensions du bouton ; focus clavier et préférence de mouvement réduit pris en charge.

## Validation
- Build 38 fragments et syntaxe du bundle : OK. 30/30 suites Node.js, dont un nouveau scénario utilisant le vrai serveur HTML/PHP et l’API VS Code simulée (premier aperçu, groupe déjà ouvert, DM sans cible, déplacement/fermeture de groupe, onglets restaurés et conservation du focus demandé).
- Chromium ciblé HTML/PHP : 3 SVG, survol et retour, actions aperçu/fichiers, préférence mouvement réduit. Test DEV.16 HTML/PHP : mode compact sans aperçu, fermeture par croix, tooltip et hauteur maximale stable. Les tests Node.js existants couvrent la fermeture et le rattachement.
- VS Code natif Windows/macOS non testé : le regroupement effectif entre fenêtres auxiliaires et le focus OS restent à confirmer. DM V2, anti-flash et suites exhaustives Chromium d’édition non relancés. Pas de modification intentionnelle des barres ni des animations de permutation.
