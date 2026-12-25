import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chargerJeu } from './charger.js';

const infos = {
  version: 'version abc1234',
  userAgent: 'Téléphone',
  ecran: { largeur: 393, hauteur: 852, ratioPixels: 3 },
};

test('rapport sans erreur', () => {
  assert.equal(
    chargerJeu().formaterRapport({ ...infos, erreurs: [] }),
    'KRAZY RPG version abc1234\nAppareil : Téléphone\nÉcran : 393×852 @3x\nErreurs : aucune',
  );
});

test('rapport avec erreurs', () => {
  const texte = chargerJeu().formaterRapport({ ...infos, erreurs: ['boum (a.js:1)'] });
  assert.match(texte, /Erreurs \(1\) :\n- boum \(a\.js:1\)$/);
});
