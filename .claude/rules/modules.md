---
paths:
  - "js/**"
  - "index.html"
---

# Modules du jeu

- Modules ES natifs, sans bundler. Le jeu doit donc être servi (`npm run dev`) : ouvrir `index.html` par double-clic ne marche pas.
- `js/data/`, `js/core/` et `js/combat/` ne touchent jamais au DOM ni à Three.js. L'affichage est dans `js/main.js` et `js/ui/`.
- Écrire les imports sous la forme `from './fichier.js'`, avec des apostrophes : `scripts/build.js` y ajoute `?v=<hash>` pour qu'un téléphone ne mélange pas deux versions.
- Aucun hasard dans `js/combat/` : même golem et mêmes ordres = même combat.
- Les clics passent par la délégation de `js/main.js` : `data-a="nom"` appelle `ACT.nom(data-v, dataset)`.
- Pendant un combat, mettre à jour les boutons en place : les recréer à chaque image fait perdre les appuis.
- L'interface est écrite avec `innerHTML` : n'y mettre aucun texte saisi par le joueur sans l'échapper (il n'y en a pas aujourd'hui).

## Matières
`js/ui/matieres.js` dessine le motif de chaque matière dans le shader, sans image : la couleur dans `MOTIFS`, le relief dans `HAUTEUR` (`haut(p)`, appelée trois fois par pixel, donc à garder légère), la brillance dans `RUGUEUX`. Tout nouvel objet déclare la sienne : `m(geo, bois(0x7a5330), …)`. Une couleur seule vaut de l'argile ; `mat(0x…)` reste lisse (yeux, lueurs, vitres, peau). Le sol d'une région se choisit avec `matiere` dans `REGIONS`, son ciel avec `ciel` (couleur) et `soir: true` (soleil couchant) ; `js/ui/ciel.js` en tire le fond, l'éclairage ambiant et les reflets, une seule fois par région.

## Three.js
`js/lib/three.module.min.js` est la version 0.187.0 réduite aux classes utilisées. Pour utiliser une classe de plus, le régénérer hors du dépôt, avec la liste complète des classes `T.…` de `js/ui/` :
```bash
npm i three@0.187.0 esbuild
echo "export { BoxGeometry, Mesh, … } from 'three';" > e.js
npx esbuild e.js --bundle --minify --format=esm --legal-comments=inline --outfile=<dépôt>/js/lib/three.module.min.js
```
