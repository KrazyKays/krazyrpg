import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chargerJeu } from './charger.js';

function equiper(K, perso, ids) {
  for (const id of ids) assert.equal(K.equip(perso, K.addItem(id).uid).ok, true, id);
}

test('un Ferrailleur niveau 1 démarre à 55 PV, 6 PA, 3 PM et 5 % de résistance partout', () => {
  const K = chargerJeu();
  const { s, pvMax } = K.computeStats(K.newChar('Brakk', 'ferrailleur'));
  assert.deepEqual([pvMax, s.pa, s.pm, s.reTerre, s.reAir], [55, 6, 3, 5, 5]);
});

test('passer un niveau donne 5 points de caractéristiques', () => {
  const K = chargerJeu();
  const perso = K.newChar('Brakk', 'ferrailleur');
  assert.equal(K.gainXp(perso, 50), 1);
  assert.deepEqual([perso.lvl, perso.xp, K.ptsFree(perso)], [2, 0, 5]);
});

test('deux pièces du Sanglion activent le palier 2, une seule n’active rien', () => {
  const K = chargerJeu();
  const perso = { ...K.newChar('Brakk', 'ferrailleur'), lvl: 3 };
  K.state.roster.push(perso);
  equiper(K, perso, ['sanglier_coiffe']);
  assert.equal(K.computeStats(perso).sets[0].cur, null);
  equiper(K, perso, ['sanglier_cape']);
  assert.deepEqual(K.computeStats(perso).sets[0].cur, { tier: 2, bonus: { for: 8, vit: 10 } });
});

test('un objet de niveau trop élevé ne s’équipe pas', () => {
  const K = chargerJeu();
  const perso = K.newChar('Brakk', 'ferrailleur');
  assert.equal(K.equip(perso, K.addItem('titan_coiffe').uid).ok, false);
  assert.deepEqual(perso.equip, {});
});

test('trois classes différentes forment une Escouade', () => {
  const K = chargerJeu();
  const equipe = ['ferrailleur', 'oracle', 'rodeur'].map((cls) => K.newChar(cls, cls));
  const actives = K.computeSynergies(equipe).list.filter((x) => x.tier);
  assert.deepEqual(
    actives.map((x) => x.syn.id),
    ['escouade'],
  );
});
