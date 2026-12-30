import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { neuf } from '../js/core/monde.js';
import { charger, sauver } from '../js/core/sauvegarde.js';

let stock;
const installer = (x) => Object.defineProperty(globalThis, 'localStorage', { configurable: true, ...x });
beforeEach(() => {
  stock = new Map();
  installer({ value: { getItem: (k) => stock.get(k) ?? null, setItem: (k, v) => stock.set(k, v) } });
});

test('une partie sauvegardée est retrouvée à l’identique', () => {
  const s = { ...neuf(), or: 123, quetes: { accueil: 'cours' } };
  sauver(s);
  assert.deepEqual(charger(), s);
});
test('la sauvegarde de l’ancien jeu reste intacte et n’empêche pas de commencer', () => {
  stock.set('krazyrpg.v2', '{"v":2}');
  assert.deepEqual(charger(), neuf());
  sauver(neuf());
  assert.equal(stock.get('krazyrpg.v2'), '{"v":2}');
});
test('une sauvegarde illisible donne une partie neuve', () => {
  stock.set('krazyrpg.golems', '{abîmée');
  assert.deepEqual(charger(), neuf());
});
test('un navigateur qui bloque le stockage laisse jouer', () => {
  installer({
    get() {
      throw new Error('SecurityError');
    },
  });
  assert.deepEqual(charger(), neuf());
  sauver(neuf());
});
