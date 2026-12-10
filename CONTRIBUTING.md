# Contribuer à Visual Web Builder

Ben’ valide les contributions et les publications. Aucune licence open source générale n'a encore été choisie ; les conditions de réutilisation et de redistribution restent celles précisées dans le README. Les contributions acceptées peuvent être créditées dans [CONTRIBUTORS.md](CONTRIBUTORS.md).

## Développement
- Utiliser Node.js 22, Git et PHP 8+ pour les tests PHP. Les tests navigateur optionnels utilisent Python, Playwright et Chromium.
- Créer une branche dédiée à partir de la version de référence indiquée par le mainteneur. Garder `main` pour les versions stables.
- Suivre [AGENTS.md](AGENTS.md) et [le guide de développement](docs/DEVELOPMENT.md). Modifier les sources, reconstruire le bundle, ajouter ou adapter les tests, documenter les limites et mettre à jour le changelog.
- Une pull request doit expliquer le problème, la solution, les tests réellement exécutés et les régressions possibles. Pour l'interface, joindre des captures anonymisées si utile. Ne pas inclure de secrets ou de données de projets réels.
- Ne pas modifier le modèle de sécurité PHP, les identifiants de l'extension ou la licence sans discussion préalable. Les fusions et publications restent à la charge du mainteneur.

## Attribution de l’assistance IA
- Les contributions réalisées avec une IA doivent être attribuées de manière transparente, sans remplacer l’auteur humain ni la validation du mainteneur. Pour ChatGPT via le connecteur GitHub, suivre la convention de coauteur documentée dans [AGENTS.md](AGENTS.md) et [CONTRIBUTORS.md](CONTRIBUTORS.md).

Pour les problèmes de sécurité, suivre [SECURITY.md](SECURITY.md) plutôt qu'une issue publique.
