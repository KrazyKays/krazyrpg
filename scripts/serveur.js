// Serveur local minimal : sert un dossier sous /krazyrpg/, comme GitHub Pages.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';

const BASE = '/krazyrpg/';
const PORT = 4173;
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };
const dossier = process.argv[2] ?? '.';

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  if (!pathname.startsWith(BASE)) return res.writeHead(302, { location: BASE }).end();
  const fichier = pathname.slice(BASE.length) || 'index.html';
  try {
    const contenu = await readFile(join(dossier, fichier));
    res.writeHead(200, { 'content-type': `${TYPES[extname(fichier)] ?? 'application/octet-stream'}; charset=utf-8` });
    res.end(contenu);
  } catch {
    res.writeHead(404).end();
  }
}).listen(PORT, 'localhost', () => console.log(`http://localhost:${PORT}${BASE}`));
