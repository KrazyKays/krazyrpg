// Règles du RPG autour des combats : quêtes, butin, forge, niveaux. Sans affichage.
import { CHASSIS, COEURS, ENNEMIS, MEMBRES, ORGANES } from '../data/golems.js';
import { PNJ, PRIX, QUETES, REGIONS } from '../data/quetes.js';

export const RANG_MAX = 5;
export const FORGE_MAX = 5;
export const neuf = () => ({
  v: 1,
  builds: [
    {
      chassis: 'bipede',
      coeur: 'ressort',
      m: { g: 'pince', d: 'scie', o: 'bouclier' },
      o: [{ id: 'lest' }, null, null],
      si: [['toujours', 'contact']],
      vise: 'armes',
    },
    {
      chassis: 'bipede',
      coeur: 'braise',
      m: { g: 'marteau', d: 'bouclier' },
      o: [{ id: 'lest' }, { id: 'engrenage', vers: 'g' }, null],
      si: [['toujours', 'contact']],
      vise: 'buste',
    },
    {
      chassis: 'bipede',
      coeur: 'braise',
      m: { g: 'scie', d: 'scie' },
      o: [{ id: 'eponge', vers: 'g' }, null, null],
      si: [['toujours', 'contact']],
      vise: 'buste',
    },
  ],
  slot: 0,
  acquis: ['marteau', 'pince', 'scie', 'bouclier', 'engrenage', 'eponge', 'lest', 'bipede', 'ressort', 'braise'],
  forge: {},
  or: 30,
  fer: 0,
  xp: 0,
  niv: 1,
  quetes: {}, // cours, faite ou rendue
  rangs: {}, // plus haut rang battu par ennemi
  records: {},
});
export const possede = (s, id) => s.acquis.includes(id);
export const xpNiveau = (n) => 60 * n;
export const nomDe = (id) => (MEMBRES[id] || ORGANES[id] || CHASSIS[id] || COEURS[id]).n;

export function etatQuete(s, id) {
  const q = QUETES[id];
  return s.quetes[id] || (!q.apres || s.quetes[q.apres] === 'rendue' ? 'offerte' : 'cachee');
}
export const quetesDe = (s, pnj) =>
  Object.keys(QUETES).filter((id) => QUETES[id].de === pnj && etatQuete(s, id) !== 'cachee');
export const ouverte = (s, k) => !REGIONS[k].apres || s.quetes[REGIONS[k].apres] === 'rendue';
export const rangMax = (s, k) => Math.min(RANG_MAX, (s.rangs[k] || 0) + 1);
export const gainRang = (n, rang) => Math.round(n * (1 + 0.5 * (rang - 1)));

export function accepter(s, id) {
  if (etatQuete(s, id) === 'offerte') s.quetes[id] = 'cours';
}
function gagnerXp(s, n) {
  s.xp += n;
  let monte = 0;
  while (s.xp >= xpNiveau(s.niv)) {
    s.xp -= xpNiveau(s.niv);
    s.niv++;
    monte++;
  }
  return monte;
}
const obtenir = (s, id) => {
  if (id && !possede(s, id)) s.acquis.push(id);
};
export function rendre(s, id) {
  if (s.quetes[id] !== 'faite') return null;
  const d = QUETES[id].don;
  s.quetes[id] = 'rendue';
  s.or += d.or || 0;
  s.fer += d.fer || 0;
  for (const x of [d.chassis, d.coeur, d.organe]) obtenir(s, x);
  return { niveaux: gagnerXp(s, 40) };
}
// Résumé d'un combat terminé, tel que les quêtes le jugent.
export function resume(e) {
  const [a, b] = e.f;
  return {
    k: e.ennemi,
    rang: e.rang,
    gagne: e.fin === 'victoire',
    abandon: e.fin === 'arrêt',
    t: e.t,
    arraches: b.m.filter((p) => p.pv <= 0).map((p) => p.id),
    perdus: a.m.filter((p) => p.pv <= 0).length,
    surch: a.st.surch,
    chutesLui: b.st.chutes,
    ordres: e.ev.filter((x) => x.k === 'ordre').length,
  };
}
export function finCombat(s, r) {
  const g = { or: 0, fer: 0, xp: 0, niveaux: 0, pieces: [], quetes: [] },
    R = REGIONS[r.k];
  if (!R || r.abandon) return g; // sinon, abandonner en boucle donnerait de l'expérience
  g.xp = Math.round(gainRang(R.xp, r.rang) * (r.gagne ? 1 : 0.2));
  if (r.gagne) {
    g.or = gainRang(R.or, r.rang);
    s.rangs[r.k] = Math.max(s.rangs[r.k] || 0, r.rang);
    s.records[r.k] = Math.min(s.records[r.k] || 999, Math.round(r.t));
    for (const id of r.arraches)
      if (possede(s, id)) g.fer += 2 + r.rang;
      else {
        obtenir(s, id);
        g.pieces.push(id);
      }
  }
  s.or += g.or;
  s.fer += g.fer;
  g.niveaux = gagnerXp(s, g.xp);
  for (const [id, q] of Object.entries(QUETES))
    if (s.quetes[id] === 'cours' && (!q.ou || q.ou === r.k) && q.ok(r)) {
      s.quetes[id] = 'faite';
      g.quetes.push(id);
    }
  return g;
}
export function acheter(s, id) {
  if (possede(s, id) || s.or < PRIX[id]) return false;
  s.or -= PRIX[id];
  obtenir(s, id);
  return true;
}
export const coutForge = (s, id) => {
  const n = (s.forge[id] || 0) + 1;
  return n > FORGE_MAX ? null : { or: 20 * n, fer: 3 * n };
};
export function forger(s, id) {
  const c = coutForge(s, id);
  if (!c || s.or < c.or || s.fer < c.fer) return false;
  s.or -= c.or;
  s.fer -= c.fer;
  s.forge[id] = (s.forge[id] || 0) + 1;
  return true;
}
// Où trouver une pièce pas encore possédée
export function source(id) {
  const l = Object.keys(ENNEMIS)
    .filter((k) => Object.values(ENNEMIS[k].m).includes(id))
    .map((k) => `à arracher : ${ENNEMIS[k].n}`);
  if (PRIX[id]) l.push(`chez Ninon, ${PRIX[id]} or`);
  for (const q of Object.values(QUETES)) if (Object.values(q.don).includes(id)) l.push(`quête de ${PNJ[q.de].n}`);
  return l.join(' ou ');
}
