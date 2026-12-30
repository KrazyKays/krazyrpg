# Bons et mauvais tests (`node --test`)

Adapté de Matt Pocock (voir `.claude/CREDITS.md`). En tête de fichier :
```js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as W from '../js/core/monde.js';
```

## Bon : comportement observable
```js
test('battre un rang ouvre le suivant', () => {
  const s = W.neuf();
  W.finCombat(s, combat({ rang: 1 }));
  assert.equal(W.rangMax(s, 'fouisseur'), 2);
});
```
Interface publique uniquement, décrit le QUOI, une assertion logique.

## Mauvais : détail d'implémentation
Vérifier que `finCombat` écrit dans `s.rangs`, ou qu'il appelle telle fonction interne. Signaux : mock d'un module interne, nombre ou ordre d'appels, nom qui décrit le COMMENT.

## Mauvais : tautologique
```js
assert.equal(calcul(b).stab, Math.round(48 - calcul(b).pench * 1.1)); // recalcule comme le code
```
## Bon : attendu indépendant
```js
test('un marteau seul fait tomber la stabilité à 22', () => {
  assert.equal(calcul(golem({ g: 'marteau' })).stab, 22);
});
```

## Temps
Un combat avance avec `pas(e)` (0,05 s) jusqu'à `e.fin`. Il n'y a aucun hasard à neutraliser.
