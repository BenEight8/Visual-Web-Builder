# VWB 1.1.4-dev.21 — HTML dans le DM V3 et marge verticale

Base DEV.20 privée, PHP bêta.

## Modifications
- La catégorie HTML du DM V3 utilise les champs du moteur d’origine : balise, texte, ID, classes, attributs propres à la balise, choix/attributs booléens, attributs personnalisés, duplication et suppression avec confirmation. La sélection multiple propose les cibles individuelles ou une suppression groupée confirmée. Source statique vérifiée uniquement ; pas de réécriture des éléments dynamiques.
- Transmission de données bornées, sans injecter de DOM utilisateur dans le contrôleur. Actions filtrées par document/sélection, validation du relais, protection source, confirmation de suppression et historique existant. Les attributs réservés et événements inline ne sont pas modifiables via le DM.
- Correction de la signature source après les mutations HTML synchronisées (attributs, renommage, duplication, suppression) : le contrôle de source périmée est maintenu. La protection est volontairement stricte ; un rechargement peut être nécessaire après une édition externe.
- PHP : affichage de la catégorie HTML avec les attributs réels et le texte du DOM rendu, en lecture seule. Le serveur PHP autorise uniquement les mutations CSS vérifiées et ne possède pas encore de moteur d’écriture HTML PHP avec historique. L’édition HTML PHP complète n’est donc pas livrée.
- 12 px supplémentaires réservés sous le bandeau DM, avec le même calcul lorsque celui-ci est épinglé ou masqué. La hauteur maximum ne saute pas au survol.

## Validation
- Build 38 fragments et syntaxe du bundle : OK. 32/32 tests Node.js, y compris le relais HTML et ses protections.
- Chromium et serveur HTML local : texte, classes, attribut standard et personnalisé, suppression d’attribut, booléen, renommage h1→h2, duplication, annulation de confirmation et suppression confirmée : OK. Le premier test de suppression avait mis en évidence une signature périmée ; après correction, la séquence complète passe.
- Chromium PHP : données HTML réelles et verrouillage en lecture seule : OK.
- Chromium géométrie HTML/PHP (1500×750) : hauteur maximale 565 px, identique avec bandeau épinglé ou masqué/réaffiché ; 94 px entre panneau et bandeau dans cette configuration (réserve des barres comprise).
- VS Code natif, suppression multiple de bout en bout, tous les champs individuels, DM V2 et tests exhaustifs d’édition/anti-flash non retestés. Pas de publication.
