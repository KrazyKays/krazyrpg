import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chargerJeu } from './charger.js';

const CLE = 'krazyrpg.v2';

test('la partie est relue après un rechargement, sous la clé krazyrpg.v2', () => {
  let K = chargerJeu();
  K.state.roster.push(K.newChar('Ysolde', 'arcaniste'));
  K.state.eclats = 42;
  K.save();
  K = chargerJeu({ [CLE]: localStorage.getItem(CLE) });
  assert.deepEqual([K.state.roster[0].name, K.state.eclats], ['Ysolde', 42]);
});

test('une sauvegarde illisible donne une partie neuve au lieu de planter', () => {
  const K = chargerJeu({ [CLE]: '{oups' });
  assert.deepEqual([K.state.v, K.state.roster], [2, []]);
});

test('export puis import restitue la partie, accents compris', () => {
  const K = chargerJeu();
  K.state.roster.push(K.newChar('Zélie', 'oracle'));
  const texte = K.exportSave();
  K.resetSave();
  K.importSave(texte);
  assert.equal(K.state.roster[0].name, 'Zélie');
});

test('recycler les doublons garde un exemplaire de chaque objet', () => {
  const K = chargerJeu();
  for (let i = 0; i < 3; i++) K.addItem('sanglier_coiffe');
  assert.deepEqual(K.recycleDuplicates(), { n: 2, gain: 12 }); // 3 + niveau 3, deux fois
  assert.equal(K.state.inv.length, 1);
});
