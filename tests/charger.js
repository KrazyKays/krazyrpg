// Charge la logique du jeu (core, data, combat) dans Node, dans l'ordre d'index.html, et renvoie K.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

export function chargerJeu(sauvegarde = {}) {
  const stock = new Map(Object.entries(sauvegarde));
  const localStorage = {
    getItem: (cle) => stock.get(cle) ?? null,
    setItem: (cle, valeur) => stock.set(cle, String(valeur)),
  };
  Object.defineProperty(globalThis, 'localStorage', { value: localStorage, configurable: true });
  globalThis.window = globalThis;
  const html = readFileSync('index.html', 'utf8');
  for (const [, fichier] of html.matchAll(/src="(js\/(?:core|data|combat)\/[^"]+)"/g))
    vm.runInThisContext(readFileSync(fichier, 'utf8'), { filename: fichier });
  globalThis.K.load();
  return globalThis.K;
}
