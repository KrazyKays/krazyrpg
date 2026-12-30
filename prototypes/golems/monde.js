// Règles du RPG autour des combats : quêtes, butin, forge, niveaux. Sans affichage.
import { MEMBRES, ORGANES, CHASSIS, COEURS, ENNEMIS } from './moteur.js';

export const RANG_MAX = 5;
export const FORGE_MAX = 5;
// or et xp : gains au rang 1 ; apres : quête à rendre pour ouvrir la région
export const REGIONS = {
  fouisseur: { n: 'Les prés blancs', or: 20, xp: 30, sol: 0xcfe0a4, piste: 0xf0e3c8, ciel: 0xa9dbe0 },
  fele: { n: 'La carrière', or: 35, xp: 50, apres: 'accueil', sol: 0xd9b48a, piste: 0xe9cfa8, ciel: 0xf3d9b0 },
  crabe: { n: 'La grève rouge', or: 45, xp: 60, apres: 'accueil', sol: 0x7cc4c9, piste: 0xf2d5a7, ciel: 0xbfe6ea },
  veilleur: { n: 'La vieille tour', or: 50, xp: 70, apres: 'greve', sol: 0x9fb0a0, piste: 0xd5d2c4, ciel: 0xc9c3e0 },
  colosse: {
    n: 'Le champ des cloches',
    or: 150,
    xp: 150,
    apres: 'tour',
    sol: 0xc9a67a,
    piste: 0xe8d9b8,
    ciel: 0xf0b98f,
  },
};
export const PNJ = {
  maud: {
    n: 'Maud',
    r: 'doyenne',
    lieu: 'place',
    bonjour: 'Terrecuite tient debout grâce à des mains comme les tiennes.',
  },
  basile: {
    n: 'Basile',
    r: 'forgeron',
    lieu: 'forge',
    bonjour: 'Apporte-moi de la ferraille, je rends tes pièces plus dures.',
  },
  ninon: {
    n: 'Ninon',
    r: 'marchande',
    lieu: 'echoppe',
    bonjour: 'Tout est d’occasion, rien n’est garanti, tout fonctionne.',
  },
  aristide: {
    n: 'Aristide',
    r: 'gardien de la porte',
    lieu: 'porte',
    bonjour: 'Montre-moi comment ton golem se bat, pas seulement s’il gagne.',
  },
};
// ok(r) juge un combat terminé. don : récompense, avec or, fer, chassis, coeur ou organe.
export const QUETES = {
  accueil: {
    de: 'maud',
    n: 'Du bruit dans les prés',
    dit: 'Un fouisseur retourne nos champs toutes les nuits. Ton golem saurait l’arrêter ?',
    but: 'Bats le Fouisseur',
    ou: 'fouisseur',
    ok: (r) => r.gagne,
    don: { or: 40 },
  },
  foret: {
    de: 'basile',
    n: 'La mèche qui perce tout',
    apres: 'accueil',
    dit: 'Son foret traverse n’importe quel bouclier. Rapporte-le entier : arrache-le avant de détruire le buste.',
    but: 'Arrache le Foret du Fouisseur et gagne',
    ou: 'fouisseur',
    ok: (r) => r.gagne && r.arraches.includes('foret'),
    don: { or: 30, fer: 8 },
  },
  greve: {
    de: 'maud',
    n: 'La grève est à nous',
    apres: 'accueil',
    dit: 'Les pêcheurs n’osent plus sortir : un crabe énorme garde la plage.',
    but: 'Bats le Grand Crabe',
    ou: 'crabe',
    ok: (r) => r.gagne,
    don: { or: 60, chassis: 'quatre' },
  },
  calme: {
    de: 'ninon',
    n: 'La tête froide',
    apres: 'accueil',
    dit: 'Le Fêlé a brûlé trois de mes charrettes en surchauffant. Prouve-moi que le tien se maîtrise.',
    but: 'Bats le Fêlé sans surchauffer',
    ou: 'fele',
    ok: (r) => r.gagne && !r.surch,
    don: { or: 40, organe: 'renfort' },
  },
  bascule: {
    de: 'aristide',
    n: 'Par terre',
    apres: 'accueil',
    dit: 'Un golem à terre prend moitié plus de dégâts. Montre-moi que tu l’as compris.',
    but: 'Fais tomber un ennemi 2 fois dans un combat gagné',
    ok: (r) => r.gagne && r.chutesLui >= 2,
    don: { or: 70, fer: 6 },
  },
  armure: {
    de: 'basile',
    n: 'L’armure du Crabe',
    apres: 'greve',
    dit: 'Sa carapace et sa pince colossale, dans le même combat. En échange, un cœur que je garde depuis longtemps.',
    but: 'Arrache la Carapace et la Pince colossale, puis gagne',
    ou: 'crabe',
    ok: (r) => r.gagne && ['carapace', 'colossale'].every((x) => r.arraches.includes(x)),
    don: { fer: 10, coeur: 'orage' },
  },
  tour: {
    de: 'maud',
    n: 'L’œil dans la tour',
    apres: 'greve',
    dit: 'Quelque chose nous observe et tire sur les voyageurs. Il faudra le rattraper.',
    but: 'Bats le Veilleur',
    ou: 'veilleur',
    ok: (r) => r.gagne,
    don: { or: 100 },
  },
  aile: {
    de: 'ninon',
    n: 'Une hélice pour mon enseigne',
    apres: 'greve',
    dit: 'Tu gardes l’original, je veux seulement la copier. Marché conclu ?',
    but: 'Arrache l’Hélice du Veilleur et gagne',
    ou: 'veilleur',
    ok: (r) => r.gagne && r.arraches.includes('helice'),
    don: { or: 50, organe: 'siphon' },
  },
  intact: {
    de: 'aristide',
    n: 'Sans une égratignure',
    apres: 'greve',
    dit: 'Reviens de la grève avec toutes tes pièces. Toutes.',
    but: 'Bats le Grand Crabe sans perdre de pièce',
    ou: 'crabe',
    ok: (r) => r.gagne && !r.perdus,
    don: { or: 120, fer: 12 },
  },
  muet: {
    de: 'aristide',
    n: 'Laisse-le faire',
    apres: 'tour',
    dit: 'Un bon golem n’a pas besoin qu’on lui crie dessus.',
    but: 'Bats le Veilleur sans donner aucun ordre',
    ou: 'veilleur',
    ok: (r) => r.gagne && !r.ordres,
    don: { or: 120, fer: 12 },
  },
  cloches: {
    de: 'maud',
    n: 'Le champ des cloches',
    apres: 'tour',
    dit: 'Le Colosse s’est réveillé. S’il descend jusqu’ici, il ne restera rien de Terrecuite.',
    but: 'Bats le Colosse',
    ou: 'colosse',
    ok: (r) => r.gagne,
    don: { or: 300, fer: 25 },
  },
  sourd: {
    de: 'basile',
    n: 'Faire taire la cloche',
    apres: 'tour',
    dit: 'Cette cloche est du plus beau bronze que j’aie entendu. Et subi.',
    but: 'Arrache la Cloche du Colosse et gagne',
    ou: 'colosse',
    ok: (r) => r.gagne && r.arraches.includes('cloche'),
    don: { or: 150, fer: 20 },
  },
};
export const PRIX = { fleau: 60, epines: 70, soupape: 50, canon: 100, chaudiere: 60, renfort: 60, siphon: 90 };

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
