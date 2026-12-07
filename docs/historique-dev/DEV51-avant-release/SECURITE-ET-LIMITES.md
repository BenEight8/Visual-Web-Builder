## Navigation unifiée — 1.1.2-dev.2 (30 novembre 2026)

- Barre d’adresse éditable, suggestions locales et historique, raccourci Cmd/Ctrl+L, validation Entrée, annulation Échap/perte de focus. Précédent, Suivant et Actualiser/Arrêter déplacés dans la barre sans réduction de leurs dimensions ; largeur par défaut 540 px, poignée et reset conservés.
- Navigation sur le serveur courant ; autres origines HTTP(S) ouvertes dans le navigateur système après confirmation. Protocoles dangereux, chemins réservés, fichiers HTML hors workspace et liens symboliques sortants refusés. Pas de changement automatique de serveur ni de conversion HTML/PHP dans un même aperçu.
- Préparation de la nouvelle page en arrière-plan ; conservation de la page actuelle lors des erreurs détectées. Pas de répétition automatique d’un POST. Les écritures HTML/CSS et Source ciblent la page HTML affichée, plutôt que le fichier initial.
**Limite :** la navigation locale ne rend pas les pages de projet non fiables sûres ; l’isolation complète des capacités VWB n’est pas garantie. Les adresses saisies externes ne sont pas intégrées à l’éditeur. Les anciennes fonctions de navigation externe gardent leurs propres restrictions.

# Sécurité et limites — VWB 1.1.1 STABLE

## Protections intégrées

- Mutations HTTP locales soumises à un jeton de session et à des validations Host/Origin/Content-Type.
- Écritures limitées au dossier approuvé, avec vérification du chemin réel contre les liens symboliques sortant du workspace.
- Consentement avant écriture privilégiée dans le presse-papiers VS Code, lecture privilégiée protégée ; CSP de la Webview parente limitée.
- Tests automatisés inclus : 13 contrôles HTTP, 7 tests presse-papiers et 4 tests de fichiers.

## Risque résiduel : scripts du site inspecté

**Le JavaScript exécuté par une page locale inspectée partage encore une origine et un contexte avec le runtime VWB.** Un script malveillant exécuté dans un workspace déjà approuvé pourrait théoriquement accéder aux informations injectées dans le document et agir avec des privilèges de la session. Le Shadow DOM/top layer protège l'apparence, pas les privilèges JavaScript. Le jeton ne remplace pas une isolation d'origine.

**Mesure d'utilisation :** inspecter/modifier uniquement des projets de confiance. Éviter d'approuver un workspace inconnu juste pour permettre l'édition. Une future évolution de sécurité peut isoler les opérations privilégiées hors du contexte de la page.

## Limites de validation

- Les différents scénarios manuels antérieurs et les tests Chromium automatisés ne garantissent pas l'absence de régressions sur toutes les versions de VS Code/macOS/Windows.
- Le fonctionnement avec des pages hostiles n'a pas été certifié dans la phase de release. Ne pas présenter cette version comme auditée par un tiers.

## Validation et suivi

- Tests d'isolation CSS et sept parcours fonctionnels confirmés sur Mac avant stabilisation.
- L'utilisateur a confirmé le bon fonctionnement de la RC.1 sur Mac.
- Recompilation, tests Node.js et tests Chromium ciblés réalisés pour cette livraison. Ces tests ne remplacent pas un audit externe.

## PHP expérimental (1.1.2-dev.2)

Le serveur PHP intégré exécute réellement le projet avec les permissions de l’utilisateur ; il ne constitue pas un bac à sable. Ne jamais exécuter un projet non fiable. Les requêtes GET et POST peuvent déclencher des écritures ou des actions métier. Le processus écoute sur 127.0.0.1 avec un jeton de passerelle, et VWB refuse toutes les mutations HTML/PHP et les routes génériques d’édition en mode PHP. Seules les routes dédiées à une feuille .css locale canonique acceptent les mutations ; règle unique, empreinte de lecture et document non modifié sont vérifiés, Undo/Redo exige le fichier attendu. Le jeton est accessible aux scripts du projet : les scripts locaux approuvés peuvent solliciter ces routes. Ce contrôle n’est pas une isolation de sécurité contre un projet hostile. Le serveur est arrêté lors de la fermeture normale ; après un arrêt brutal du host, vérifier les processus PHP restants. Le workspace est la racine web : ne pas y placer de données sensibles accessibles comme ressources publiques. Les POST du projet sont autorisés uniquement en même origine, dans un workspace approuvé, avec un corps limité à 16 Mo (sans stockage ni journalisation VWB). Les routes internes conservent leur jeton et les protections CSS. PATH_INFO, les redirections externes et les frameworks ne sont pas couverts.


## Correctif PHP : racine web et redirections (DEV.2)

- Détection du dossier `public` contenant le fichier PHP, y compris `www/public`. La racine du workspace reste utilisée pour surveiller les sauvegardes et les inclusions. Réglage `visualWebBuilderDev.phpDocumentRoot` : chemin relatif au workspace, vide pour détection automatique. Fermer et rouvrir l’aperçu après changement.
- L’URL initiale, les actions de formulaire, les ressources CSS et les redirections relatives/absolues locales suivent la racine web. Les chemins hors de cette racine ne sont pas servis.
- Titre du document et URL courante transmis à la webview ; rechargement PHP par GET sur la page réellement affichée, sans renvoyer automatiquement le POST. Message explicite en cas de fichier introuvable ou de réponse HTML vide en navigation.
- Tests : 8 suites Node.js dont PHP 8.4 réel, scénario imbriqué `www/public` avec POST, cookie, redirection et titre du dashboard, CSS et surveillance du workspace ; Chromium CSS et messages de titre via transport/API simulés. Validation native VS Code/macOS et projet original à faire. Le serveur PHP intégré n’interprète pas les règles Apache `.htaccess` ; les routes réécrites nécessitent un futur support spécifique.

## DEV.2 — Docker et gestes CSS PHP (30 novembre 2026)

- En workspace approuvé, détection Docker Compose en cours d’exécution via `docker compose ps --format json` et montages bind reconnus. VWB utilise un relais HTTP local vers le port publié ; aucun démarrage/arrêt de conteneur. La racine Apache principale est détectée si `apache2ctl` la retourne. Si la configuration est ambiguë, choisir explicitement `visualWebBuilderDev.phpExistingServerUrl` et `visualWebBuilderDev.phpDocumentRoot`. Ouvrir une page PHP sous la racine web, pas un fichier de configuration interne.
- Le serveur PHP intégré reste disponible en dehors de Docker. Pour l’utiliser malgré un fichier Compose, désactiver `visualWebBuilderDev.phpAutoDocker`.
- En inspection PHP, sélectionner un élément puis une règle CSS locale vérifiée ; les contrôles CSS usuels écrivent cette règle. Les règles partagées affectent tous les éléments correspondants, potentiellement sur d’autres pages. Les poignées et Alt-glisser sont disponibles pour une seule cible correspondant à une règle unique hors contexte conditionnel. Les gestes sont enregistrés dans une transaction CSS annulable. Aucune modification des fichiers PHP ou du HTML généré. Pas de création automatique de sélecteur CSS, de gestes multiples ni de simulation des états/breakpoints PHP dans cette version.
- Sur serveur existant, la feuille CSS servie doit correspondre exactement au fichier local ; les feuilles générées/minifiées ou externes restent protégées. Le relais accepte HTTP loopback, GET/HEAD/POST et les redirections locales ; les applications avec URL absolues, cookies de domaine/HTTPS, CSP, WebSockets ou configurations de vhosts particulières peuvent nécessiter des adaptations. Il ne reproduit pas toutes les fonctions d’un reverse proxy. Les protections VWB n’isolent pas le JavaScript d’un projet approuvé du runtime injecté.
- Tests : 9 suites Node.js (détection Docker simulée, serveur HTTP réel pour le relais, PHP intégré), Chromium avec passerelle simulée pour l’API VS Code et le transport, édition CSS ordinaire et gestes. Docker Desktop et VS Code macOS non disponibles dans l’environnement de test.

## DEV.7 — Cookies PHP dans l’aperçu local

- Les cookies HTTP émis par le serveur PHP sont adaptés à l’aperçu local : `Secure; SameSite=None; Partitioned` (CHIPS). Les attributs `HttpOnly`, `Path`, `Expires` et `Max-Age` d’origine sont conservés. Les domaines locaux sont normalisés en cookies host-only ; les domaines externes sont refusés.
- Chaque aperçu reçoit un espace de noms aléatoire et une clé AES-256-GCM en mémoire. Les valeurs d’origine sont encapsulées dans le navigateur, puis restaurées uniquement par le proxy de cet aperçu. Les cookies non préfixés, d’autres aperçus et les valeurs invalides ne sont pas transmis. Aucun cookie PHP brut ni clé n’est écrit dans les fichiers ou l’historique de VWB. Les nouvelles clés à la réouverture d’un aperçu nécessitent une nouvelle authentification.
- Les protections Host/Origin/Sec-Fetch-Site des POST, les jetons CSRF du site, le code PHP et le navigateur externe restent inchangés. Le passage à SameSite=None s’applique uniquement à la représentation du cookie dans l’aperçu ; la partition navigateur et les gardes de requêtes compensent cette adaptation, sans constituer une sandbox contre un workspace ou un processus local malveillant. Les règles SameSite de l’application ne sont donc pas reproduites à l’identique dans l’aperçu.
- Le support est limité aux cookies émis via Set-Cookie ; les applications qui lisent ou écrivent directement les noms/valeurs d’origine via `document.cookie` ou Cookie Store API, les cookies volumineux proches de la limite navigateur (encapsulation plus longue) et les navigateurs sans CHIPS ne sont pas pris en charge par ce correctif. Les cookies d’anciens aperçus sont inutilisables une fois leurs clés perdues ; le navigateur les élimine selon leur durée de vie/quotas.
- Pas de changement volontaire des fonctions de survol, de l’interface, de l’édition CSS ni des animations. 1.1.1 STABLE inchangée.


## DEV.8 — Dialogues JavaScript
- Pont synchrone pour alert, confirm, prompt des pages locales intégrées, installé avant le JavaScript du site. L'extension utilise les dialogues VS Code (showInformationMessage modal et showInputBox). Confirmation positive uniquement sur OK explicite ; refus/erreur/timeout renvoient false/null. Origine locale, jeton d'aperçu, workspace approuvé et aperçu visible exigés ; un dialogue simultané au maximum. Aucun texte de dialogue ni réponse journalisé par VWB. Les sites externes et la navigation hors iframe ne sont pas modifiés.
Depuis DEV.9, les appels synchrones ne sont plus soumis à la limite serveur de 60 s. Le dialogue autorisé suspend temporairement la récupération de l’aperçu ; la durée effective dépend du navigateur et de VS Code. Ce mécanisme ne constitue pas une sandbox pour les scripts d’un workspace approuvé. Les dialogues sont étiquetés VWB et le texte est fourni par la page.

## DEV.43 — protections supplémentaires

Le moteur de récupération externe valide maintenant les résolutions IPv4/IPv6 avant chaque requête, épingle les adresses DNS validées et limite les redirections à cinq, la durée totale à quinze secondes et la lecture à six Mio. L'inspecteur statique utilise une politique CSP avec nonce du runtime ; le document du navigateur intégré est également sandboxé par en-tête HTTP. Les scripts du mode navigateur interactif restent autorisés dans son bac à sable : les ressources et navigations du navigateur ne passent pas toutes par le récupérateur HTTP. Ce n'est pas une isolation réseau générale ni une garantie contre tout contenu hostile.

Le serveur statique HTML refuse certains fichiers cachés, clés, secrets nommés, bases SQL et sauvegardes, y compris derrière des liens symboliques. Ce filtre n'identifie pas tous les secrets possibles et ne s'applique pas au serveur applicatif PHP. La limite fondamentale de l'exécution du runtime dans la page locale de confiance demeure. La console VWB historique, son stockage de commandes/logs et ses messages d'évaluation ont été supprimés ; les DevTools Chromium et le diagnostic d'erreur restent disponibles.
