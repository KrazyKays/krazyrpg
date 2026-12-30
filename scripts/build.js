// Copie le jeu dans dist/ et y inscrit le hash court du commit, y compris dans les adresses des fichiers.
import { execSync } from 'node:child_process';
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const version = execSync('git rev-parse --short=7 HEAD').toString().trim();

rmSync('dist', { recursive: true, force: true });
// prototypes/ : pages jetables du skill prototype, présentes seulement le temps d'un test.
for (const chemin of ['css', 'js', 'prototypes'])
  if (existsSync(chemin)) cpSync(chemin, `dist/${chemin}`, { recursive: true });

const source = readFileSync('index.html', 'utf8');
if (!source.includes('version dev')) throw new Error('index.html : repère « version dev » introuvable');
const html = source
  .replace('version dev', `version ${version}`)
  // Sinon un téléphone peut garder jusqu'à 10 min l'ancien JS en cache sous le nouveau numéro de version.
  .replace(/(src|href)="((?:js|css)\/[^"]+)"/g, `$1="$2?v=${version}"`);
writeFileSync('dist/index.html', html);

// Même raison pour les modules importés : sans cela, un nouveau main.js pourrait charger un ancien moteur.js.
for (const f of readdirSync('dist/js', { recursive: true }).filter((f) => f.endsWith('.js') && !f.startsWith('lib'))) {
  const js = readFileSync(`dist/js/${f}`, 'utf8');
  writeFileSync(`dist/js/${f}`, js.replace(/(from '\.[^']+\.js)'/g, `$1?v=${version}'`));
}
console.log(`dist/ prêt, version ${version}`);
