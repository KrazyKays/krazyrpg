import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chargerJeu } from './charger.js';

const unite = (K, s = {}) => new K.Unit({ s, side: 'ally', lvl: 1 });

test('dommages : jet × (100 + caractéristique + puissance) / 100 + dommages fixes', () => {
  const K = chargerJeu();
  const lanceur = unite(K, { for: 80, pui: 20, do: 3 });
  assert.equal(K.dmgValue(lanceur, null, { el: 'terre' }, 10, false, true), 23);
});

test('la résistance de la cible est plafonnée à 50 %', () => {
  const K = chargerJeu();
  assert.equal(K.dmgValue(unite(K), unite(K, { reTerre: 90 }), { el: 'terre' }, 20, false, true), 10);
});

test('le bouclier encaisse avant les PV', () => {
  const K = chargerJeu();
  const perso = K.newChar('Brakk', 'ferrailleur');
  const cb = new K.Combat({
    zone: K.ZONES[0],
    room: 0,
    allies: [K.makeCharUnit(perso, K.computeStats(perso))],
    enemies: [K.makeMobUnit('sanglion', 1)],
  });
  const [allie, ennemi] = cb.units;
  allie.shields.push({ amt: 8, dur: 2 });
  cb.damage(ennemi, allie, 10);
  assert.deepEqual([allie.pv, allie.shield], [53, 0]);
});
