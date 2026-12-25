# Bons et mauvais tests (`node --test`)

Adapté de Matt Pocock (voir `.claude/CREDITS.md`). En tête de fichier :
```js
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chargerJeu } from './charger.js';
```

## Bon : comportement observable
```js
test('la résistance de la cible est plafonnée à 50 %', () => {
  const K = chargerJeu();
  assert.equal(K.dmgValue(unite(K), unite(K, { reTerre: 90 }), { el: 'terre' }, 20, false, true), 10);
});
```
Interface publique uniquement, décrit le QUOI, une assertion logique.

## Mauvais : détail d'implémentation
```js
test('dmgValue appelle res', (t) => {
  const cible = unite(K);
  const espion = t.mock.method(cible, 'res');
  K.dmgValue(unite(K), cible, { el: 'terre' }, 20, false, true);
  assert.equal(espion.mock.callCount(), 1);
});
```
Signaux : mock d'un module interne, nombre ou ordre d'appels, nom qui décrit le COMMENT.

## Mauvais : tautologique
```js
test('le recyclage rapporte des éclats', () => {
  const objet = K.addItem('sanglier_coiffe');
  assert.equal(K.recycle(objet.uid), 3 + K.ITEMS[objet.id].lvl); // recalcule comme le code
});
```
## Bon : attendu indépendant
```js
test('recycler une Hure de Sanglion rapporte 6 éclats', () => {
  assert.equal(K.recycle(K.addItem('sanglier_coiffe').uid), 6);
});
```

## Hasard et temps
Le jeu utilise `Math.random()`. Dans le test, `t.mock.method(Math, 'random', () => 0)` donne toujours le tirage minimal (et `K.chance` réussit toujours) ; `() => 0.999` donne le maximum. Pour un combat, `cb.fast = true` divise les pauses par 3.
