# Visual Web Builder 1.1.3-dev.10 — DM V3 : zoom plus réactif

Version privée expérimentale basée sur la DEV.9, avec le moteur d'interface local original conservé. Modification ciblée du transport du zoom.

## Correctifs

- Le délai fixe de 80 ms pendant le glissement est remplacé par requestAnimationFrame : seule la dernière valeur d'un même frame est transmise. À 60 Hz, l'intervalle nominal d'un frame est 16,7 ms, sans garantie de latence de bout en bout.
- Les commandes intermédiaires sont explicitement distinguées des commandes finales dans le relais. Elles appliquent le zoom au vrai document sans reconstruire ni retransmettre un snapshot complet pour chaque étape. Le heartbeat habituel est conservé.
- Au relâchement, la valeur finale est envoyée immédiatement, même si la dernière valeur intermédiaire a déjà été transmise ; l'agent recalcule et renvoie l'état complet. En cas d'occupation de l'aperçu, la tentative locale est différée de 32 ms au lieu de 100 ms, sous la même limite temporelle.
- Annulation des tâches de zoom en attente au changement de document. Validation des valeurs, du document et de la disponibilité de l'aperçu conservée. Le zoom classique et le relais historique DM V2 ne changent pas de comportement.

## Validation

- 24 suites Node.js réussies, y compris les contrôles du relais et la validation de la marque intermédiaire.
- Tests Chromium DM V3 complets HTML et PHP réussis. Test ciblé : trois modifications dans un même frame (125, 145, 175 %) produisent une seule demande intermédiaire à 175 %, appliquée au document réel sans émission d'un snapshot complet pendant le geste ; la valeur finale est envoyée au relâchement. Drag continu vérifié à 165, 220, 285 et 340 %.
- Le banc de test simule la communication VS Code. Aucun gain de FPS, de CPU ou de latence de bout en bout n'a été mesuré dans VS Code natif. Une latence résiduelle due au relais et au recalcul de la page demeure possible.
- Les limitations de la DEV.9 restent en vigueur. Aucune nouvelle fonction d'édition n'est portée dans cette version.
