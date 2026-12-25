---
paths:
  - "js/**"
  - "index.html"
---

# Scripts classiques et espace de noms `K`

Le jeu n'utilise ni modules ni bundler, et doit continuer à s'ouvrir par double-clic sur `index.html` (`file://`).
- Pas d'`import` / `export` ni de `fetch` de fichiers locaux dans `js/`. Chaque fichier est une fonction `(function (K) { … })(window.K);` qui expose ce qu'il partage sur `K`.
- L'ordre des `<script>` d'`index.html` est l'ordre des dépendances. Nouveau fichier = nouvelle balise au bon endroit ; `tests/charger.js` lit cette liste.
- `js/core/`, `js/data/` et `js/combat/` ne touchent jamais au DOM. L'affichage est dans `js/ui/`.
- L'interface est écrite avec `innerHTML` : tout texte saisi ou importé par le joueur (nom de personnage…) passe par `K.esc()`.
- Les clics passent par la délégation de `js/main.js` : `data-act="nom"` appelle `K.Actions.nom`.
