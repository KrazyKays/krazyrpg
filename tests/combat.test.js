import assert from 'node:assert/strict';
import { test } from 'node:test';
import { banc, calcul, creer, ordonner, pas } from '../js/combat/moteur.js';
import { EXEMPLES } from '../js/data/golems.js';

const golem = (m, x = {}) => ({
  chassis: 'bipede',
  coeur: 'orage',
  m,
  o: [],
  si: [['toujours', 'contact']],
  vise: 'buste',
  ...x,
});
const jouer = (e) => {
  while (!e.fin) pas(e);
  return e;
};
const premierCoup = (b) => {
  const e = creer(b, 'mannequin');
  while (!e.ev.some((x) => x.k === 'touche')) pas(e);
  return e.ev.find((x) => x.k === 'touche').n;
};

test('un marteau seul fait pencher le golem et coûte de la stabilité', () => {
  const s = calcul(golem({ g: 'marteau' }));
  assert.deepEqual([s.masse, s.pench, s.stab], [24, 24, 22]);
});
test('chaque niveau donne 12 de buste et 4 de charge', () => {
  const s = calcul({ ...golem({}), niv: 3 });
  assert.deepEqual([s.pv, s.charge], [284, 93]);
});
test('la forge au niveau 5 donne 40 % de dégâts et de solidité', () => {
  const b = { ...golem({ g: 'marteau' }), forge: { marteau: 5 } };
  assert.equal(premierCoup(golem({ g: 'marteau' })), 40);
  assert.equal(premierCoup(b), 56);
  assert.equal(creer(b, 'mannequin').f[0].m[0].max, 154);
});
test('même golem et mêmes ordres donnent exactement le même combat', () => {
  const partie = () => {
    const e = creer(EXEMPLES.cocotte.b, 'crabe');
    ordonner(e, 'cible', 'g');
    return JSON.stringify(jouer(e).ev);
  };
  assert.equal(partie(), partie());
});
test('deux scies poussées par des chaudières surchauffent', () => {
  const o = ['g', 'd', 'g'].map((vers) => ({ id: 'chaudiere', vers }));
  assert.ok(banc(golem({ g: 'scie', d: 'scie' }, { o })).surch > 0);
});
test('viser une pièce permet de l’arracher, sinon la Toupie n’arrache rien', () => {
  const arrachees = (cible) => {
    const e = creer(EXEMPLES.toupie.b, 'crabe');
    if (cible) ordonner(e, 'cible', cible);
    return jouer(e)
      .ev.filter((x) => x.k === 'casse' && x.qui > 0)
      .map((x) => x.id);
  };
  assert.deepEqual(arrachees(null), []);
  assert.equal(arrachees('g')[0], 'colossale');
});
test('un adversaire de rang 5 a un buste 80 % plus solide', () => {
  assert.equal(creer(golem({ g: 'marteau' }), 'crabe', 5).f[1].buste.max, 540);
});
