# VWB 1.1.2-dev.38 — Source et notifications

Base DEV.37. Le tooltip Source présente désormais le texte principal, le raccourci CSS (lorsqu’il est disponible) et la dernière modification sur des lignes distinctes. La largeur maximale est de 360 px, bornée par le viewport. Aucun espace supplémentaire dans l’en-tête.

La couleur de la dernière modification est assortie au halo de Source : orange clair pour CSS, bleu pour HTML, violet pour PHP/JS. Animation de 780 ms, sans déplacement de bouton. Le réglage showSourceBadge contrôle également le halo. Les réponses aux opérations locales réussies déclenchent le feedback ; les sauvegardes sans changement réel ne le déclenchent pas. Une modification externe détectée par la surveillance du workspace ne déclenche pas ce halo. Le halo peut être interrompu par un remplacement complet du document. La durée et les couleurs ont été choisies pour rester discrètes.

Une notification identique à la notification active remet immédiatement le compteur à sa durée totale sans fermer la bulle ni ajouter de doublon à la file. Le survol et l’état agrandi conservent leur pause. Si elle est en cours de disparition, elle revient et le timer de fermeture précédent est annulé. Les autres notifications restent en file. Le filtrage historique des répétitions après fermeture est conservé.

## Vérifications
- 19/19 fichiers de tests Node.js réussis.
- dev38-source-notice-smoke.py : HTML/PHP simulés, lignes et couleurs du tooltip, halo assorti, disparition et absence de halo sur opération sans changement, géométrie stable, répétitions et file de notifications.
- dev37-source-layout-smoke.py : stabilité de l’en-tête et du scroll sur 4 largeurs en HTML/PHP simulé.
- dev35-php-history-smoke.py : serveur et proxy PHP réels, transport navigateur et API VS Code simulés, édition CSS et trois cycles undo/redo.
- Compilation et syntaxe du bundle/runtime vérifiées. Validation native VS Code macOS/Windows et campagne visuelle complète non effectuées.
