# Sécurité et limites — Visual Web Builder 1.1.4-dev.3

## Projets locaux : confiance obligatoire

Les opérations d’édition écrivent réellement dans les fichiers du projet. Les mutations VWB utilisent un jeton de session, des contrôles Host/Origin/Content-Type et des validations de chemins réels. Le workspace doit être approuvé dans VS Code. Le serveur statique HTML refuse certains fichiers sensibles et liens symboliques sortants, mais ce filtre n’identifie pas tous les secrets.

**Le runtime VWB et le JavaScript de la page locale inspectée partagent encore un contexte et une origine.** Un script hostile exécuté dans un workspace approuvé peut potentiellement accéder aux capacités de la session. Le Shadow DOM ne constitue pas une isolation de privilèges. Le jeton de session ne remplace pas une isolation d’origine. N’approuvez pas un projet inconnu pour contourner cette restriction. Utilisez des projets de confiance et conservez une sauvegarde ou un historique Git avant toute écriture.

## PHP bêta

Le serveur PHP intégré exécute le code avec les permissions de l’utilisateur, sans sandbox. GET et POST peuvent provoquer des actions métier, indépendamment de l’éditeur. Utilisez une racine web appropriée et ne placez pas de secrets dans les ressources publiquement servies. Le filtrage statique HTML ne s’applique pas au serveur applicatif PHP. La détection Docker utilise les conteneurs en cours d’exécution et leurs montages ; VWB ne les démarre ni ne les arrête automatiquement.

Les mutations PHP/HTML généré sont refusées. L’édition CSS vise des fichiers locaux canoniques et des règles vérifiées, avec contrôles d’empreinte et d’historique. Une règle partagée peut avoir des effets sur d’autres éléments/pages. Les modifications complexes ou ambiguës peuvent être refusées. Les applications utilisant des règles Apache `.htaccess`, des routes réécrites, WebSockets, CSP, configurations de vhosts, URL absolues ou frameworks spécifiques peuvent nécessiter des adaptations.

Les cookies HTTP sont encapsulés pour l’aperçu (AES-256-GCM, clé et espace de noms par session, cookies Secure/SameSite=None/Partitioned). Ils ne sont pas stockés en clair par VWB dans les fichiers ou l’historique. Une réouverture peut nécessiter une nouvelle authentification. Cette adaptation ne reproduit pas toutes les règles SameSite ni les cookies JavaScript `document.cookie`, et ne protège pas contre un projet local hostile. Le proxy n’enregistre pas les corps POST ; ceux-ci sont limités à 16 Mo. Le rechargement PHP utilise GET, sans renvoi automatique du POST. Après un arrêt brutal de VS Code, vérifier les processus PHP restants.

Les dialogues alert/confirm/prompt sont relayés vers VS Code dans un aperçu visible et approuvé. Le texte provient du site ; ne confirmez pas aveuglément une demande inconnue.

## Navigation externe

Le récupérateur HTTP valide les résolutions IPv4/IPv6 avant chaque requête, épingle les adresses validées, limite les redirections à cinq, la durée totale à quinze secondes et la lecture/décompression à six Mio. L’inspecteur statique utilise une CSP avec nonce ; le navigateur intégré dispose d’un sandbox HTTP. Les scripts du mode interactif restent autorisés dans son bac à sable et toutes les ressources/navigation du navigateur ne transitent pas par ce récupérateur. Ce mécanisme n’est pas une isolation réseau générale ni une garantie contre les sites hostiles. Préférer le navigateur système pour les sites non fiables. L’édition locale est indisponible pour les pages externes.

## Données locales et laboratoire

Les préférences d’interface et certaines informations de session sont mémorisées localement. L’historique des modifications peut contenir des états avant/après des fichiers ; éviter d’y introduire des secrets. Le contrôle natif de position du curseur sur macOS est local et désactivable via `visualWebBuilderDev.macNativeHoverExit`. Le presse-papiers privilégié VS Code est protégé par des contrôles et, pour les écritures concernées, un consentement.

Le laboratoire Développeur est expérimental. Son code fixe n’est pas une authentification robuste et ne constitue pas une frontière de sécurité ; les protections d’édition s’appliquent indépendamment de ce verrou. Tester les opérations d’écriture sur des exemples dédiés.

## Detached Mode V3 — expérimental

Le DM est réservé aux aperçus locaux de confiance. La fenêtre détachée exécute le moteur d’interface d’origine ; l’aperçu conserve le contrôle du DOM et des écritures. La séparation des fenêtres ne constitue pas une nouvelle isolation de sécurité du projet. Les opérations avancées non portées (édition HTML complète, catégorie Avancé, pseudo-états, breakpoints) nécessitent le mode classique. La recherche distante est limitée à 2 000 éléments. Le DM V2 reste un repli expérimental. En cas de dysfonctionnement, rattacher le panneau ou recharger VS Code.

## Validation

La version repose sur la 1.1.3-dev.15 et des tests automatisés Node.js et Chromium. Les tests ne couvrent pas toutes les plateformes, versions de VS Code, configurations PHP ou sites externes ; ils ne constituent pas un audit de sécurité indépendant. Les risques résiduels ci-dessus demeurent. Le PHP et les fonctions expérimentales ne doivent pas être présentés comme une compatibilité universelle.

## Laboratoire DM 1.1.4-dev.3

La saisie d’URL du DM accepte uniquement les pages locales validées par le moteur source. Les prévisualisations CSS temporaires sont limitées aux propriétés existantes et à la sélection courante ; elles n’écrivent pas dans les fichiers avant validation explicite. Le transfert de fenêtre ne contrôle qu’un aperçu à la fois et vérifie le document des actions. La disposition DM ne conserve que des préférences d’interface autorisées. Plusieurs fenêtres peuvent enregistrer des dispositions concurrentes ; la dernière sauvegarde prévaut. Le regroupement explicite d’un aperçu déjà détaché ferme uniquement son ancien contrôleur ; l’autre action révèle son onglet sans le fermer. Le site et l’historique restent intacts ; l’état local de l’ancien contrôleur n’est pas garanti. Les sessions occupées ou périmées sont refusées. Le transfert conserve les contrôles d’identité du document, de confiance et de focus. Les Options DM, le diagnostic et la restauration automatique expérimentale ont été retirés. Le modèle d’isolation privilégiée du code source n’a pas été refondu.


## DMMP 1.1.4-dev.5

La liste se limite aux onglets texte locaux HTML/HTM/PHP et aux aperçus VWB. Elle ne parcourt pas le disque et ne lance aucun serveur. L’ouverture à la demande vérifie à nouveau l’onglet et le workspace de confiance. Cliquer sur un fichier PHP peut exécuter son code selon le serveur PHP configuré : ouvrir uniquement des projets fiables et des fichiers destinés à être affichés. Les aperçus ouverts restent actifs jusqu’à leur fermeture explicite. Le placement natif dans un groupe/une fenêtre dépend de VS Code.


## Persistance des sessions — DEV.27

Le stockage workspaceState conserve les préférences autorisées par fichier d’entrée ; l’ordre des catégories et les favoris restent globaux. Les états Webview permettent à VS Code de restaurer les onglets ; les connexions et jetons sont renouvelés. Le nouveau mécanisme de préférences ne sauvegarde ni contenu HTML/CSS, ni sélection, ni ancien jeton. L’historique d’édition n’est plus écrit ni restauré entre sessions ; les anciennes données ne sont pas effacées automatiquement. La fermeture brutale et la restauration des fenêtres natives restent à valider.
