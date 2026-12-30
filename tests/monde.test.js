import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calcul, creer, pas } from '../js/combat/moteur.js';
import * as W from '../js/core/monde.js';
import { CHASSIS, COEURS, ENNEMIS, MEMBRES, ORGANES } from '../js/data/golems.js';
import { PNJ, QUETES, REGIONS } from '../js/data/quetes.js';

const combat = (x) => ({
  k: 'fouisseur',
  rang: 1,
  gagne: true,
  t: 20,
  arraches: [],
  perdus: 0,
  surch: 0,
  chutesLui: 0,
  ordres: 0,
  ...x,
});

test('une quête acceptée, accomplie puis rendue donne sa récompense une seule fois', () => {
  const s = W.neuf();
  assert.equal(W.rendre(s, 'accueil'), null);
  W.accepter(s, 'accueil');
  assert.deepEqual(W.finCombat(s, combat()).quetes, ['accueil']);
  assert.equal(s.or, 50);
  W.rendre(s, 'accueil');
  assert.equal(s.or, 90);
  assert.equal(W.rendre(s, 'accueil'), null);
  assert.equal(s.or, 90);
});
test('une quête non acceptée ne s’accomplit pas', () => {
  assert.deepEqual(W.finCombat(W.neuf(), combat()).quetes, []);
});
test('une pièce arrachée est gagnée, puis devient de la ferraille', () => {
  const s = W.neuf(),
    r = combat({ arraches: ['foret'] });
  assert.deepEqual(W.finCombat(s, r).pieces, ['foret']);
  assert.equal(W.finCombat(s, r).fer, 3);
});
test('une défaite ne donne ni or ni pièce, seulement un peu d’expérience', () => {
  const g = W.finCombat(W.neuf(), combat({ gagne: false, arraches: ['foret'] }));
  assert.deepEqual([g.or, g.pieces, g.xp], [0, [], 6]);
});
test('abandonner ne rapporte rien', () => {
  const e = creer(W.neuf().builds[0], 'fouisseur');
  pas(e);
  e.fin = 'arrêt';
  assert.equal(W.finCombat(W.neuf(), W.resume(e)).xp, 0);
});
test('gagner 60 d’expérience fait passer au niveau 2', () => {
  const s = W.neuf();
  W.finCombat(s, combat());
  assert.equal(W.finCombat(s, combat()).niveaux, 1);
  assert.deepEqual([s.niv, s.xp], [2, 0]);
});
test('battre un rang ouvre le suivant, jusqu’à 5', () => {
  const s = W.neuf();
  assert.equal(W.rangMax(s, 'fouisseur'), 1);
  W.finCombat(s, combat());
  assert.equal(W.rangMax(s, 'fouisseur'), 2);
  W.finCombat(s, combat({ rang: 5 }));
  assert.equal(W.rangMax(s, 'fouisseur'), 5);
});
test('acheter et forger demandent d’avoir de quoi payer', () => {
  const s = W.neuf();
  assert.equal(W.acheter(s, 'fleau'), false);
  assert.equal(W.forger(s, 'scie'), false);
  Object.assign(s, { or: 80, fer: 3 });
  assert.equal(W.acheter(s, 'fleau'), true);
  assert.equal(W.forger(s, 'scie'), true);
  assert.deepEqual([s.or, s.fer, s.forge.scie], [0, 0, 1]);
});
test('les golems de départ sont montables et battent le Fouisseur', () => {
  const s = W.neuf();
  for (const b of s.builds) {
    for (const id of [b.chassis, b.coeur, ...Object.values(b.m), ...b.o.filter(Boolean).map((o) => o.id)])
      assert.ok(W.possede(s, id), id);
    const poids = calcul(b);
    assert.ok(poids.masse <= poids.charge);
    const e = creer(b, 'fouisseur');
    while (!e.fin) pas(e);
    assert.equal(e.fin, 'victoire');
  }
});
test('chaque pièce s’obtient quelque part et toutes les quêtes sont atteignables', () => {
  const s = W.neuf();
  for (const id of [MEMBRES, ORGANES, CHASSIS, COEURS].flatMap(Object.keys))
    assert.ok(id === 'buste' || W.possede(s, id) || W.source(id), `${id} introuvable`);
  for (let i = 0; i < 12; i++) {
    for (const p in PNJ) for (const q of W.quetesDe(s, p)) W.accepter(s, q);
    for (const k in REGIONS)
      if (W.ouverte(s, k)) W.finCombat(s, combat({ k, arraches: Object.values(ENNEMIS[k].m), chutesLui: 2 }));
    for (const q in s.quetes) W.rendre(s, q);
  }
  for (const q in QUETES) assert.equal(s.quetes[q], 'rendue', q);
});
