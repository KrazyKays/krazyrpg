// Prototype jetable. Règles des golems : simulation à pas fixe, sans affichage ni hasard.
export const DT = 0.05;
export const RAYON = 9;
export const LIMITE = 90;

// cote : décalage latéral de l'attache, haut : pèse sur la stabilité
const bras = [
  { id: 'g', n: 'Bras gauche', cote: -1 },
  { id: 'd', n: 'Bras droit', cote: 1 },
];
export const CHASSIS = {
  bipede: {
    n: 'Deux jambes',
    txt: 'Rapide, mais se renverse facilement.',
    pv: 260,
    vit: 3.2,
    stab: 48,
    charge: 85,
    att: [...bras, { id: 't', n: 'Tête', cote: 0, haut: 1 }, { id: 'o', n: 'Dos', cote: 0, haut: 1 }],
  },
  quatre: {
    n: 'Quatre pattes',
    txt: 'Lent et très stable, porte plus lourd.',
    pv: 300,
    vit: 2.1,
    stab: 80,
    charge: 105,
    att: [...bras, { id: 'o', n: 'Dos avant', cote: 0, haut: 1 }, { id: 'p', n: 'Dos arrière', cote: 0, haut: 1 }],
  },
};
export const COEURS = {
  orage: { n: "Cœur d'orage", txt: 'Chaque coup reçu charge ton prochain coup : +20 % de dégâts, cumulable 8 fois.' },
  braise: { n: 'Cœur de braise', txt: 'Plus tu es chaud, plus tu frappes fort : jusqu’à +90 % à 100 de chaleur.' },
  ressort: {
    n: 'Cœur à ressort',
    txt: 'Chaque coup porté accélère tes membres de 4 %, jusqu’à +80 %. Tout est perdu si tu tombes ou surchauffes.',
  },
};
// deg : dégâts, cad : secondes entre deux coups, por : portée, chal : chaleur par coup, choc : déséquilibre infligé
export const MEMBRES = {
  buste: {
    n: 'Coup de tête',
    masse: 0,
    pv: 0,
    deg: 8,
    cad: 1.4,
    por: 1.6,
    chal: 2,
    choc: 5,
    cache: 1,
    txt: 'Quand il ne reste plus aucune arme.',
  },
  marteau: {
    n: 'Marteau',
    masse: 24,
    pv: 110,
    deg: 40,
    cad: 2.4,
    por: 2.2,
    chal: 13,
    choc: 30,
    txt: 'Lent, lourd, déséquilibre beaucoup la cible.',
  },
  pince: {
    n: 'Pince',
    masse: 13,
    pv: 90,
    deg: 12,
    cad: 1.2,
    por: 1.9,
    chal: 6,
    choc: 5,
    arrache: 2,
    txt: 'Dégâts multipliés par 2 sur les membres : l’outil pour arracher.',
  },
  scie: {
    n: 'Scie',
    masse: 11,
    pv: 70,
    deg: 5.5,
    cad: 0.4,
    por: 1.8,
    chal: 3.2,
    choc: 1,
    txt: 'Coups très rapides, chauffe vite.',
  },
  fleau: {
    n: 'Fléau',
    masse: 18,
    pv: 80,
    deg: 12,
    cad: 1.1,
    por: 2.6,
    chal: 6,
    choc: 7,
    tour: 1,
    txt: 'Chaque coup ajoute 12 % de dégâts au suivant, jusqu’à +180 %. Tomber remet à zéro.',
  },
  canon: {
    n: 'Canon',
    masse: 19,
    pv: 60,
    deg: 19,
    cad: 2.5,
    por: 9,
    chal: 18,
    choc: 9,
    tir: 1,
    txt: 'Frappe de loin.',
  },
  soupape: {
    n: 'Soupape',
    masse: 10,
    pv: 75,
    deg: 0,
    cad: 0.5,
    por: 2.8,
    chal: 0,
    choc: 14,
    vapeur: 1,
    txt: 'À partir de 75 de chaleur, en relâche 60 d’un coup sur l’ennemi : 75 de dégâts.',
  },
  bouclier: {
    n: 'Bouclier',
    masse: 17,
    pv: 230,
    garde: 0.5,
    txt: 'Encaisse la moitié des dégâts destinés aux autres pièces.',
  },
  epines: {
    n: 'Épines',
    masse: 14,
    pv: 130,
    renvoi: 0.4,
    txt: 'Renvoie 40 % des dégâts reçus au contact, n’importe où sur le golem.',
  },
  colossale: {
    n: 'Pince colossale',
    masse: 28,
    pv: 135,
    deg: 20,
    cad: 1.9,
    por: 2.3,
    chal: 10,
    choc: 14,
    arrache: 1.6,
    butin: 'crabe',
    txt: 'Arrachée au Grand Crabe. Dégâts multipliés par 1,6 sur les membres.',
  },
  carapace: {
    n: 'Carapace',
    masse: 25,
    pv: 255,
    garde: 0.55,
    renvoi: 0.15,
    butin: 'crabe',
    txt: 'Arrachée au Grand Crabe. Encaisse 55 % des dégâts et en renvoie 15 %.',
  },
  oeil: {
    n: 'Œil ardent',
    masse: 12,
    pv: 60,
    deg: 9,
    cad: 0.9,
    por: 8,
    chal: 7,
    choc: 2,
    tir: 1,
    butin: 'veilleur',
    txt: 'Arraché au Veilleur. Rayon rapide à longue portée.',
  },
  helice: {
    n: 'Hélice',
    masse: 7,
    pv: 60,
    vite: 0.45,
    froid: 4,
    butin: 'veilleur',
    txt: 'Arrachée au Veilleur. +45 % de vitesse, refroidit de 4 par seconde.',
  },
};
// Chaque organe est relié à une attache, sauf ceux qui agissent sur tout le golem.
export const ORGANES = {
  chaudiere: { n: 'Chaudière', masse: 5, txt: 'Membre relié : +40 % de dégâts, mais +60 % de chaleur.' },
  engrenage: { n: 'Engrenage', masse: 4, txt: 'Membre relié : +35 % de cadence, mais -25 % de solidité.' },
  eponge: { n: 'Éponge', masse: 4, txt: 'Membre relié : 55 % de chaleur en moins.' },
  renfort: { n: 'Renfort', masse: 7, txt: 'Membre relié : +80 % de solidité.' },
  siphon: { n: 'Siphon', masse: 5, txt: 'Membre relié : 25 % de ses dégâts réparent ton buste.' },
  lest: { n: 'Lest', masse: 15, global: 1, txt: 'Tout le golem : +32 de stabilité.' },
};
export const SI = {
  toujours: 'Toujours',
  chaud: 'Si je dépasse 65 de chaleur',
  faible: 'Si mon buste est sous 40 %',
  loin: 'Si l’ennemi est loin',
  sol: 'Si l’ennemi est à terre',
};
export const ALORS = {
  contact: 'aller au contact',
  distance: 'rester à distance',
  souffler: 'cesser de frapper pour refroidir',
  garde: 'tenir la garde (-30 % de dégâts reçus)',
};
export const VISEES = { buste: 'Le buste', armes: 'Les armes', faible: 'Le membre le plus abîmé' };

export const ENNEMIS = {
  mannequin: {
    n: 'Mannequin',
    q: 'Il ne fait rien. Regarde ton golem bouger, chauffer et vaciller.',
    pv: 99999,
    stab: 9999,
    vit: 0,
    inerte: 1,
    m: {},
    si: [],
    vise: 'buste',
  },
  crabe: {
    n: 'Le Grand Crabe',
    q: 'Très solide au contact. Sa carapace encaisse tant qu’elle tient.',
    pv: 300,
    stab: 58,
    vit: 1.9,
    m: { g: 'colossale', d: 'pince', o: 'carapace' },
    si: [['toujours', 'contact']],
    vise: 'armes',
  },
  veilleur: {
    n: 'Le Veilleur',
    q: 'Fragile, mais il te tient à distance et te brûle de loin.',
    pv: 330,
    stab: 40,
    vit: 3.1,
    m: { g: 'canon', t: 'oeil', o: 'helice' },
    si: [['toujours', 'distance']],
    vise: 'buste',
  },
};

// Poids, équilibre et vitesse d'un build : tout ce que l'atelier affiche.
export function calcul(b) {
  const c = CHASSIS[b.chassis];
  let masse = 0,
    cote = 0,
    haut = 0,
    stab = c.stab,
    froid = 5,
    vite = 1;
  for (const a of c.att) {
    const m = MEMBRES[b.m[a.id]];
    if (!m) continue;
    const p = m.masse;
    masse += p;
    cote += p * a.cote;
    if (a.haut) haut += p;
    vite += m.vite || 0;
    froid += m.froid || 0;
  }
  for (const x of b.o)
    if (x) {
      masse += ORGANES[x.id].masse;
      if (x.id === 'lest') stab += 32;
    }
  const pench = Math.abs(cote);
  return {
    masse,
    charge: c.charge,
    cote,
    pench,
    froid,
    pv: c.pv,
    stab: Math.max(6, Math.round(stab - pench * 1.1 - haut * 0.35)),
    vit: c.vit * vite * (1 - 0.4 * Math.min(1, masse / c.charge)),
  };
}
const piece = (slot, id, o = []) => {
  const m = MEMBRES[id],
    a = (x) => o.filter((y) => y && y.id === x && y.vers === slot).length;
  const pv = Math.round(m.pv * 1.8 ** a('renfort') * 0.75 ** a('engrenage'));
  return {
    slot,
    id,
    pv,
    max: pv,
    deg: (m.deg || 0) * 1.4 ** a('chaudiere'),
    cad: m.cad / 1.35 ** a('engrenage'),
    chal: (m.chal || 0) * 1.6 ** a('chaudiere') * 0.45 ** a('eponge'),
    siphon: 0.25 * a('siphon'),
    att: 0.4,
    tours: 0,
    inflige: 0,
  };
};
function lutteur(cote, d) {
  return {
    cote,
    x: 0,
    z: cote * 5,
    ang: 0,
    chal: 0,
    vac: 0,
    ko: 0,
    charges: 0,
    elan: 0,
    ordre: null,
    ordreT: 0,
    vise: d.vise,
    cible: null,
    si: d.si,
    inerte: d.inerte,
    coeur: d.coeur,
    stab: d.stab,
    pench: d.pench,
    vit: d.vit,
    froid: d.froid,
    buste: { ...piece('buste', 'buste'), pv: d.pv, max: d.pv },
    m: d.m,
    st: { chutes: 0, surch: 0, subi: 0, inflige: 0, renvoi: 0, chalMax: 0 },
  };
}
export function creer(b, ennemi) {
  const s = calcul(b),
    e = ENNEMIS[ennemi];
  const moi = lutteur(-1, {
    ...s,
    coeur: b.coeur,
    si: b.si,
    vise: b.vise,
    m: CHASSIS[b.chassis].att.filter((a) => b.m[a.id]).map((a) => piece(a.id, b.m[a.id], b.o)),
  });
  const lui = lutteur(1, { ...e, froid: 9, m: Object.entries(e.m).map(([k, id]) => piece(k, id)) });
  return { ennemi, t: 0, f: [moi, lui], file: [], ev: [], fin: null };
}

const vif = (f) => f.m.filter((p) => p.pv > 0);
const arme = (p) => MEMBRES[p.id].cad;
export const ecart = (e) => Math.hypot(e.f[0].x - e.f[1].x, e.f[0].z - e.f[1].z);
const dire = (e, k, x) => e.ev.push({ t: e.t, k, ...x });

function choisir(f, o) {
  const v = vif(o);
  if (f.cible) {
    const p = f.cible === 'buste' ? o.buste : v.find((x) => x.slot === f.cible);
    if (p) return p;
    f.cible = null;
  }
  if (f.vise === 'armes') {
    const a = v.filter((p) => arme(p)).sort((x, y) => y.deg / y.cad - x.deg / x.cad)[0];
    if (a) return a;
  }
  if (f.vise === 'faible' && v.length) return [...v].sort((x, y) => x.pv - y.pv)[0];
  return o.buste;
}
function regle(e, f) {
  const o = e.f[f === e.f[0] ? 1 : 0],
    d = ecart(e);
  if (f.ordre === 'repli') return 'repli';
  for (const [si, alors] of f.si)
    if (
      si === 'toujours' ||
      (si === 'chaud' && (f.chal > 65 || (f.souffle && f.chal > 25))) ||
      (si === 'faible' && f.buste.pv < f.buste.max * 0.4) ||
      (si === 'loin' && d > 4.5) ||
      (si === 'sol' && o.ko > 0)
    )
      return alors;
  return 'contact';
}
function abime(e, f, o, p, n, src) {
  p.pv = Math.max(0, p.pv - n);
  o.st.subi += n;
  f.st.inflige += n;
  if (src) src.inflige += n;
  if (p.pv > 0) return;
  if (p === o.buste) {
    if (!e.fin) {
      e.fin = o.cote > 0 ? 'victoire' : 'défaite';
      dire(e, 'fin', { qui: o.cote });
    }
  } else {
    dire(e, 'casse', { qui: o.cote, slot: p.slot, id: p.id, par: src ? src.id : 'epines' });
    if (f.cible === p.slot) f.cible = null;
  }
}
// Un coup arrive : bouclier, protection du buste, renvoi, choc.
function touche(e, h) {
  const f = e.f[h.de],
    o = e.f[1 - h.de],
    src = h.p,
    M = MEMBRES[src.id];
  let p = h.vers === 'buste' ? o.buste : o.m.find((x) => x.slot === h.vers && x.pv > 0) || o.buste;
  let n = h.n;
  if (p !== o.buste && M.arrache) n *= M.arrache;
  if (p === o.buste) n *= 1 - 0.1 * vif(o).length;
  if (o.ko > 0) n *= 1.5;
  if (o.mode === 'garde') n *= 0.7;
  const g = vif(o).find((x) => MEMBRES[x.id].garde && x !== p && o.ko <= 0);
  let bloque = 0;
  if (g) {
    bloque = n * MEMBRES[g.id].garde;
    n -= bloque;
    abime(e, f, o, g, bloque, src);
  }
  abime(e, f, o, p, n, src);
  const tot = n + bloque;
  dire(e, 'touche', { qui: o.cote, slot: p.slot, n: Math.round(tot), arme: src.id, garde: g ? g.slot : null });
  if (src.siphon) f.buste.pv = Math.min(f.buste.max, f.buste.pv + tot * src.siphon);
  if (o.coeur === 'orage') o.charges = Math.min(8, o.charges + 1);
  if (f.coeur === 'ressort') f.elan = Math.min(20, f.elan + 1);
  if (!M.tir) {
    const r = vif(o).reduce((t, x) => t + (MEMBRES[x.id].renvoi || 0), 0);
    if (r) {
      const k = tot * r;
      o.st.renvoi += k;
      const cible = src.pv > 0 ? src : f.buste;
      cible.pv > 0 && abime(e, o, f, cible, k, null);
    }
  }
  if (!o.inerte && o.ko <= 0) {
    o.vac += M.choc * (o.mode === 'garde' ? 0.5 : 1);
    if (o.vac > o.stab) chute(e, o);
  }
}
function chute(e, f) {
  f.ko = 1.8;
  f.koMax = 1.8;
  f.tombe = true;
  f.vac = 0;
  f.elan = 0;
  for (const p of f.m) p.tours = 0;
  f.st.chutes++;
  dire(e, 'chute', { qui: f.cote });
}

export function pas(e) {
  if (e.fin) return;
  e.t = Math.round((e.t + DT) * 100) / 100;
  for (const i of [0, 1]) {
    const f = e.f[i],
      o = e.f[1 - i];
    if (f.inerte) continue;
    f.mode = regle(e, f);
    f.souffle = f.mode === 'souffler';
    if (f.ordreT > 0 && (f.ordreT -= DT) <= 0) f.ordre = null;
    f.chal = Math.max(0, f.chal - f.froid * DT * (f.mode === 'souffler' || f.mode === 'repli' ? 3 : f.ko > 0 ? 2 : 1));
    f.vac = Math.max(0, f.vac - 8 * DT);
    if (f.ko > 0) {
      f.ko -= DT;
      if (f.ko <= 0) f.tombe = false;
      continue;
    }
    // Déplacement
    const d = ecart(e) || 0.01,
      ux = (o.x - f.x) / d,
      uz = (o.z - f.z) / d,
      armes = vif(f).filter(arme),
      A = armes.length ? armes : [f.buste];
    const proche = A.length ? Math.min(...A.map((p) => MEMBRES[p.id].por)) + 0.7 : 2;
    let v = 0,
      tg = 0;
    if (f.mode === 'contact' || f.mode === 'garde') v = d > proche ? (f.mode === 'garde' ? 0.35 : 1) : 0;
    if (f.mode === 'distance') {
      const lon = Math.max(3, ...A.map((p) => MEMBRES[p.id].por)) * 0.8;
      v = d > lon ? 1 : d < lon - 1 ? -0.8 : 0;
      tg = 0.35;
    }
    if (f.mode === 'repli') {
      v = -1.2;
      tg = 0.3;
    }
    if (f.mode === 'souffler') v = -0.4;
    f.x += (ux * v - uz * tg) * f.vit * DT;
    f.z += (uz * v + ux * tg) * f.vit * DT;
    const r = Math.hypot(f.x, f.z);
    if (r > RAYON) {
      f.x *= RAYON / r;
      f.z *= RAYON / r;
    }
    f.va = Math.abs(v) + tg;
    f.ang = Math.atan2(ux, uz);
    if (f.vac > f.stab) {
      chute(e, f);
      continue;
    }
    // Attaques
    if (f.mode === 'souffler' || f.mode === 'repli') continue;
    for (const p of A) {
      const M = MEMBRES[p.id];
      p.att -= DT * (1 + 0.04 * f.elan);
      if (p.att > 0 || d > M.por + 1) {
        if (p.att < 0) p.att = 0;
        continue;
      }
      if (M.vapeur && f.chal < 75) continue;
      let n = p.deg;
      if (M.vapeur) {
        n = 75;
        f.chal -= 60;
      }
      if (M.tour) {
        n *= 1 + 0.12 * p.tours;
        p.tours = Math.min(15, p.tours + 1);
      }
      if (f.coeur === 'braise') n *= 1 + 0.009 * Math.min(100, f.chal);
      if (f.coeur === 'orage' && f.charges) {
        n *= 1 + 0.2 * f.charges;
        f.charges = 0;
      }
      if (f.ordre === 'force') n *= 1.5;
      p.att = p.cad;
      f.chal += p.chal;
      const delai = M.tir ? Math.round((d / 20) * 20) / 20 : 0.25,
        c = choisir(f, o);
      e.file.push({ t: e.t + delai, de: i, p, vers: c.slot, n });
      dire(e, 'frappe', { qui: f.cote, slot: p.slot, arme: p.id, vers: c.slot, delai });
      f.vac += (f.pench || 0) * 0.3; // un golem de travers se déséquilibre lui-même en frappant
    }
    f.st.chalMax = Math.max(f.st.chalMax, f.chal);
    if (f.chal >= 100) {
      f.chal = 45;
      f.ko = 2.4;
      f.koMax = 2.4;
      f.elan = 0;
      f.st.surch++;
      dire(e, 'surchauffe', { qui: f.cote });
      abime(e, o, f, f.buste, 12, null);
    }
  }
  e.file = e.file.filter((h) => {
    if (h.t > e.t + 1e-6 || e.fin) return true;
    touche(e, h);
    return false;
  });
  if (!e.fin && e.t >= LIMITE) {
    e.fin = 'temps';
    dire(e, 'fin', { qui: 0 });
  }
}
export function ordonner(e, k, x) {
  const f = e.f[0];
  if (k === 'cible') f.cible = f.cible === x ? null : x;
  if (k === 'force') {
    f.ordre = 'force';
    f.ordreT = 4;
    f.chal += 25;
  }
  if (k === 'repli') {
    f.ordre = 'repli';
    f.ordreT = 2.5;
  }
  dire(e, 'ordre', { ordre: k });
}
// Test sur mannequin : 20 secondes, sans ordre.
export function banc(b) {
  const e = creer(b, 'mannequin');
  while (e.t < 20) pas(e);
  const f = e.f[0];
  return {
    deg: Math.round(f.st.inflige),
    surch: f.st.surch,
    chalMax: Math.round(f.st.chalMax),
    par: f.m.map((p) => ({ id: p.id, slot: p.slot, n: Math.round(p.inflige) })),
  };
}
export const EXEMPLES = {
  toupie: {
    n: 'La Toupie',
    d: 'Deux fléaux équilibrés qui s’emballent.',
    b: {
      chassis: 'bipede',
      coeur: 'ressort',
      m: { g: 'fleau', d: 'fleau', t: 'epines' },
      o: [{ id: 'lest' }, { id: 'engrenage', vers: 'g' }, { id: 'siphon', vers: 'd' }],
      si: [['toujours', 'contact']],
      vise: 'buste',
    },
  },
  cocotte: {
    n: 'La Cocotte',
    d: 'Chauffe exprès, puis relâche tout par la soupape.',
    b: {
      chassis: 'bipede',
      coeur: 'braise',
      m: { g: 'scie', d: 'scie', t: 'soupape', o: 'bouclier' },
      o: [
        { id: 'chaudiere', vers: 'g' },
        { id: 'chaudiere', vers: 'd' },
        { id: 'siphon', vers: 't' },
      ],
      si: [['toujours', 'contact']],
      vise: 'armes',
    },
  },
  ermite: {
    n: "Le Bernard-l'ermite",
    d: 'Encaisse, renvoie, puis place un énorme coup.',
    b: {
      chassis: 'quatre',
      coeur: 'orage',
      m: { g: 'marteau', d: 'bouclier', o: 'epines', p: 'epines' },
      o: [
        { id: 'renfort', vers: 'd' },
        { id: 'siphon', vers: 'g' },
        { id: 'chaudiere', vers: 'g' },
      ],
      si: [
        ['faible', 'garde'],
        ['toujours', 'contact'],
      ],
      vise: 'buste',
    },
  },
};
