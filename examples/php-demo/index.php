<?php require __DIR__ . '/data.inc'; ?>
<!doctype html>
<html lang="fr">
<head><meta charset="utf-8"><title>VWB · Démo PHP</title><link rel="stylesheet" href="style.css"></head>
<body><main><h1><?= htmlspecialchars($title) ?></h1><p>Modifie data.inc, puis enregistre pour tester l’auto-reload.</p><section><?php foreach ($items as $item): ?><article><h2><?= htmlspecialchars($item) ?></h2><p>Élément généré par PHP.</p></article><?php endforeach; ?></section></main></body>
</html>
