// Scène 3D : golems faits de formes simples, animés à partir des événements du moteur.
import * as T from '../lib/three.module.min.js';
import { RAYON, calcul } from '../combat/moteur.js';
import { ENNEMIS, MEMBRES } from '../data/golems.js';
import { mat, boite, cyl, boule, m, groupe } from './formes.js';
import { appliquer, email, argile, bois, bronze, couper, metal, roche, sable, herbe } from './matieres.js';
import { REGIONS } from '../data/quetes.js';
import { creerVillage, LIEUX } from './village.js';

const PAL = {
  moi: { corps: email(0x1f8f8b), clair: argile(0xf3e6cf), sombre: email(0x16494d) },
  mannequin: { corps: bois(0xb98a55), clair: bois(0xe8cfa2), sombre: bois(0x6d4a2a) },
  crabe: { corps: email(0xd9482b), clair: argile(0xffc9a1), sombre: email(0x7c2415) },
  veilleur: { corps: roche(0x6a56a8), clair: roche(0xe6d9ff), sombre: roche(0x332a57) },
  fouisseur: { corps: bois(0x9a6b3f), clair: bois(0xf0d9a8), sombre: bois(0x4d3420) },
  fele: { corps: roche(0x3f4a52), clair: roche(0xf08a3c), sombre: roche(0x23292e) },
  colosse: { corps: bronze(0xb98f3a), clair: bronze(0xf3dc97), sombre: bronze(0x5a4218) },
};
const COEUR = { orage: 0x6fd3ff, braise: 0xff7a2b, ressort: 0xb6e84a };
const ACIER = metal(0x8f9aa3);
// Chaque membre pointe vers +z depuis son attache.
const FORMES = {
  foret: (p) => {
    const f = groupe(
      m(new T.ConeGeometry(0.3, 1, 7), ACIER, 0, 0, 0, Math.PI / 2),
      ...[0, 1, 2].map((i) =>
        m(new T.TorusGeometry(0.28 - i * 0.08, 0.04, 5, 9), metal(0x59626b), 0, 0, -0.3 + i * 0.28),
      ),
    );
    f.position.z = 1.1;
    f.userData.tourne = 'z';
    return [m(cyl(0.22, 0.26, 0.6), p.sombre, 0, 0, 0.3, Math.PI / 2), f];
  },
  volant: (p) => {
    const v = groupe(
      m(new T.TorusGeometry(0.5, 0.1, 6, 16), ACIER),
      m(boite(0.95, 0.09, 0.09), p.clair),
      m(boite(0.09, 0.95, 0.09), p.clair),
    );
    v.position.set(0, 0.5, 0);
    v.userData.tourne = 'z';
    return [m(boite(0.2, 0.5, 0.2), p.sombre, 0, 0.2, 0), v];
  },
  cloche: () => [
    m(cyl(0.08, 0.08, 1), bois(0x7a5330), 0, 0, 0.5, Math.PI / 2),
    m(cyl(0.22, 0.55, 0.8, 12), bronze(0xd6a534), 0, -0.25, 1.1),
    m(boule(0.16), bronze(0x5a4218), 0, -0.68, 1.1),
  ],
  marteau: (p) => [
    m(cyl(0.09, 0.09, 1.5), bois(0x7a5330), 0, 0, 0.75, Math.PI / 2),
    m(boite(0.95, 0.6, 0.6), ACIER, 0, 0, 1.5),
    m(boite(0.16, 0.7, 0.7), p.corps, 0, 0, 1.5),
  ],
  pince: (p) => [
    m(cyl(0.13, 0.17, 0.8), p.sombre, 0, 0, 0.4, Math.PI / 2),
    doigt(p.clair, 0.75, 1),
    doigt(p.clair, 0.75, -1),
  ],
  colossale: (p) => [
    m(cyl(0.2, 0.26, 0.8), p.sombre, 0, 0, 0.4, Math.PI / 2),
    doigt(0xd9482b, 1.25, 1),
    doigt(0xb5371d, 1.25, -1),
  ],
  scie: (p) => [m(boite(0.22, 0.22, 0.9), p.sombre, 0, 0, 0.45), lame()],
  fleau: () => [
    m(cyl(0.07, 0.07, 0.7), bois(0x7a5330), 0, 0, 0.35, Math.PI / 2),
    m(new T.TorusGeometry(0.1, 0.035, 6, 8), ACIER, 0, 0, 0.8),
    m(new T.TorusGeometry(0.1, 0.035, 6, 8), ACIER, 0, 0, 0.96, 0, 1.5),
    m(boule(0.36), metal(0x59626b), 0, 0, 1.35),
    ...[0, 1, 2, 3].map((i) =>
      m(
        new T.ConeGeometry(0.1, 0.28, 5),
        0xf3e6cf,
        Math.cos(i * 1.57) * 0.42,
        Math.sin(i * 1.57) * 0.42,
        1.35,
        0,
        0,
        i * 1.57 - 1.57,
      ),
    ),
  ],
  canon: (p) => [
    m(cyl(0.2, 0.27, 1.25, 12), metal(0x4b545c), 0, 0, 0.6, Math.PI / 2),
    m(new T.TorusGeometry(0.21, 0.06, 6, 12), p.clair, 0, 0, 1.2),
    m(boite(0.5, 0.35, 0.45), p.corps, 0, -0.05, 0.05),
  ],
  soupape: (p) => [
    m(cyl(0.24, 0.3, 0.7, 12), bronze(0xc08a3a), 0, 0, 0.3, Math.PI / 2),
    m(new T.ConeGeometry(0.34, 0.45, 12, 1, true), bronze(0xe0ad5c), 0, 0, 0.8, -Math.PI / 2),
    m(boule(0.12), p.clair, 0, 0.3, 0.2),
  ],
  bouclier: (p) => [
    m(cyl(0.1, 0.1, 0.5), p.sombre, 0, 0, 0.25, Math.PI / 2),
    m(cyl(0.85, 0.75, 0.14, 6), p.clair, 0, 0, 0.6, Math.PI / 2),
    m(boule(0.24), p.corps, 0, 0, 0.7),
  ],
  carapace: () => [
    m(new T.SphereGeometry(0.95, 8, 5, 0, 6.3, 0, 1.5), 0xd9482b, 0, 0, 0.15, Math.PI / 2),
    ...[-0.4, 0, 0.4].map((x) => m(boule(0.16), 0xffc9a1, x, 0.25, 0.95)),
  ],
  epines: (p) => [
    m(boite(0.75, 0.2, 0.75), p.sombre, 0, 0, 0.1),
    ...[-0.25, 0, 0.25].flatMap((x) =>
      [-0.12, 0.24].map((z) => m(new T.ConeGeometry(0.1, 0.55, 5), 0xf3e6cf, x, 0.3, z)),
    ),
  ],
  oeil: () => [
    m(cyl(0.1, 0.16, 0.5), metal(0x332a57), 0, 0, 0.2, Math.PI / 2),
    m(boule(0.32), mat(0xffffff), 0, 0, 0.6),
    m(boule(0.17), mat(0xff3d5a, { emissive: 0xff3d5a, emissiveIntensity: 0.8 }), 0, 0, 0.83),
  ],
  helice: (p) => {
    const h = groupe(m(boite(1.5, 0.05, 0.2), p.clair), m(boite(0.2, 0.05, 1.5), p.clair));
    h.position.y = 0.55;
    h.userData.tourne = 'y';
    return [m(cyl(0.07, 0.1, 0.55), p.sombre, 0, 0.27, 0), h];
  },
};
function doigt(c, l, s) {
  const g = groupe(
    m(boite(0.16 * l, 0.22 * l, 0.75 * l), c, 0.17 * l * s, 0, 0.36 * l),
    m(new T.ConeGeometry(0.13 * l, 0.42 * l, 5), c, 0.1 * l * s, 0, 0.88 * l, Math.PI / 2),
  );
  g.position.z = 0.75;
  g.rotation.y = 0.28 * s;
  g.userData.doigt = s;
  return g;
}
function lame() {
  const g = groupe(
    m(cyl(0.45, 0.45, 0.06, 14), metal(0xcfd6db), 0, 0, 0, 0, 0, Math.PI / 2),
    ...Array.from({ length: 10 }, (_, i) =>
      m(
        new T.ConeGeometry(0.09, 0.18, 3),
        metal(0xcfd6db),
        0,
        Math.cos(i * 0.628) * 0.5,
        Math.sin(i * 0.628) * 0.5,
        i * 0.628,
      ),
    ),
  );
  g.position.z = 1.1;
  g.userData.tourne = 'x';
  return g;
}

const PLACE = {
  bipede: { g: [0.85, 0.35, 0.1], d: [-0.85, 0.35, 0.1], t: [0, 1, 0.05], o: [0, 0.75, -0.6] },
  quatre: { g: [0.75, 0.15, 0.75], d: [-0.75, 0.15, 0.75], o: [0, 0.65, 0.35], p: [0, 0.65, -0.7] },
  crabe: { g: [1.15, 0.1, 0.5], d: [-1.15, 0.1, 0.5], o: [0, 0.45, -0.1] },
  veilleur: { g: [0.7, 0, 0.3], t: [0, 0.75, 0.2], o: [0, 0.95, -0.35] },
  mannequin: {},
};
const patte = (x, z, h, c, r = 0.17) => {
  const g = groupe(m(cyl(r, r * 1.25, h, 7), c, 0, -h / 2, 0), m(boite(r * 2.6, 0.16, r * 3.4), c, 0, -h, 0.1));
  g.position.set(x, 0, z);
  return g;
};

function golem(type, membres, pal, coeur) {
  const g = new T.Group(),
    corps = new T.Group(),
    haut = { bipede: 1.35, quatre: 1.15, crabe: 0.95, veilleur: 1.9, mannequin: 1.4 }[type],
    pattes = [];
  g.add(corps);
  corps.position.y = haut;
  const buste = new T.Group();
  buste.userData.slot = 'buste';
  corps.add(buste);
  const yeux = (x, y, z, r = 0.09) => {
    for (const s of [-1, 1])
      buste.add(m(boule(r), mat(0xffffff, { emissive: 0xfff6d0, emissiveIntensity: 0.9 }), x * s, y, z));
  };
  if (type === 'bipede') {
    buste.add(
      m(boite(1.25, 1.15, 0.85), pal.corps, 0, 0.3, 0),
      m(boite(1.45, 0.3, 0.95), pal.clair, 0, 0.78, 0),
      m(boite(0.9, 0.3, 0.7), pal.sombre, 0, -0.35, 0),
    );
    yeux(0.24, 0.62, 0.45);
    pattes.push(patte(0.36, 0, 1.2, pal.sombre), patte(-0.36, 0, 1.2, pal.sombre));
  }
  if (type === 'quatre') {
    buste.add(
      m(boite(1.15, 0.8, 2), pal.corps, 0, 0.1, 0),
      m(boite(1.3, 0.24, 2.1), pal.clair, 0, 0.5, 0),
      m(boite(0.7, 0.5, 0.4), pal.sombre, 0, 0, 1.1),
    );
    yeux(0.2, 0.08, 1.32);
    for (const [x, z] of [
      [0.5, 0.75],
      [-0.5, 0.75],
      [-0.5, -0.75],
      [0.5, -0.75],
    ])
      pattes.push(patte(x, z, 1, pal.sombre));
  }
  if (type === 'crabe') {
    const c = m(new T.SphereGeometry(1.2, 9, 6), pal.corps);
    c.scale.set(1.15, 0.5, 0.85);
    buste.add(
      c,
      m(cyl(0.05, 0.07, 0.5), pal.sombre, 0.3, 0.6, 0.6),
      m(cyl(0.05, 0.07, 0.5), pal.sombre, -0.3, 0.6, 0.6),
    );
    yeux(0.3, 0.88, 0.6, 0.15);
    for (const x of [1, -1])
      for (const z of [0.45, 0, -0.45]) {
        const l = patte(x * 1.05, z, 0.95, pal.sombre, 0.11);
        l.rotation.z = x * 0.4;
        pattes.push(l);
      }
  }
  if (type === 'veilleur') {
    const c = m(new T.OctahedronGeometry(0.85), pal.corps);
    c.scale.y = 1.35;
    const a = m(new T.TorusGeometry(1.05, 0.08, 6, 20), pal.clair, 0, 0, 0, 1.4);
    a.userData.tourne = 'z';
    buste.add(c, a);
    yeux(0.2, 0.1, 0.62, 0.1);
  }
  if (type === 'mannequin') {
    buste.add(
      m(cyl(0.45, 0.35, 1.3, 9), pal.corps, 0, 0.1, 0),
      m(boite(1.9, 0.16, 0.16), pal.sombre, 0, 0.45, 0),
      m(boule(0.32), pal.clair, 0, 1.05, 0),
      m(new T.TorusGeometry(0.22, 0.05, 6, 14), 0xd9482b, 0, 0.15, 0.42),
      m(cyl(0.12, 0.12, 1.2), pal.sombre, 0, -1, 0),
    );
  }
  for (const p of pattes) corps.add(p);
  const lueur = mat(COEUR[coeur] || 0xfff0b0, { emissive: COEUR[coeur] || 0xfff0b0, emissiveIntensity: 1.1 });
  if (type !== 'mannequin')
    buste.add(
      m(
        boule(0.2),
        lueur,
        ...{ bipede: [0, 0.2, 0.45], quatre: [0, 0.62, 0], crabe: [0, 0.1, 0.98], veilleur: [0, -0.35, 0.5] }[type],
      ),
    );
  const mb = {};
  for (const { slot, id } of membres) {
    const at = PLACE[type][slot];
    if (!at) continue;
    const x = new T.Group();
    x.position.set(...at);
    x.userData.slot = slot;
    const f = groupe(...FORMES[id](pal));
    x.add(f);
    if ('gd'.includes(slot)) x.add(m(boule(0.24), pal.clair));
    x.userData.f = f;
    corps.add(x);
    mb[slot] = { g: x, f, id, t: 9, d: 0.25 };
  }
  g.traverse((o) => {
    if (o.isMesh) o.userData.e0 = o.material.emissive.getHex();
  });
  return { g, corps, buste, pattes, mb, lueur, haut, type, marche: 0, eclat: {}, incl: 0 };
}

export function creerScene(canvas) {
  const rendu = new T.WebGLRenderer({ canvas, antialias: true });
  rendu.setPixelRatio(Math.min(2, devicePixelRatio));
  rendu.shadowMap.enabled = true;
  const sc = new T.Scene();
  sc.background = new T.Color(0xa9dbe0);
  sc.fog = new T.Fog(0xa9dbe0, 26, 60);
  const cam = new T.PerspectiveCamera(38, 1, 0.1, 100);
  sc.add(new T.HemisphereLight(0xe8fbff, 0xc7a878, 1.7));
  const sol = new T.DirectionalLight(0xfff1d6, 2.6);
  sol.position.set(7, 13, 6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, far: 40 });
  sol.shadow.bias = -0.002;
  sc.add(sol);
  const terre = m(new T.CircleGeometry(60, 40), herbe(0xcfe0a4), 0, -0.32, 0, -Math.PI / 2),
    piste = m(cyl(RAYON + 1.6, RAYON + 2.1, 0.3, 40), sable(0xf0e3c8), 0, -0.15, 0),
    rond = m(new T.RingGeometry(3.2, 3.35, 40), sable(0xd8c39b), 0, 0.012, 0, -Math.PI / 2);
  for (const x of [terre, piste, rond]) x.castShadow = false;
  const arene = groupe(piste, rond),
    village = creerVillage();
  sc.add(terre, arene, village.g);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283,
      h = 1 + ((i * 7) % 5) * 0.55;
    arene.add(
      m(
        boite(1.3, h, 0.9),
        i % 3 ? roche(0xe2d0ae) : 0xd9482b,
        Math.cos(a) * 13,
        h / 2 - 0.3,
        Math.sin(a) * 13,
        0,
        -a + 0.3,
      ),
    );
  }
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7 + 0.2,
      r = 24 + ((i * 5) % 7);
    sc.add(
      m(
        new T.ConeGeometry(4 + (i % 3) * 2, 6 + ((i * 3) % 5) * 1.6, 6),
        roche(i % 2 ? 0x86bfae : 0x6fae9f),
        Math.cos(a) * r,
        2,
        Math.sin(a) * r,
      ),
    );
  }

  let G = [],
    debris = [],
    grains = [],
    ombres = 0,
    tourne = 0.5,
    vise = null,
    mode = 'atelier',
    cible = new T.Vector3(0, 1.4, 0),
    dist = 8,
    lent = 0;
  const v = new T.Vector3(),
    ray = new T.Raycaster();
  const jeter = (o) => {
    sc.remove(o);
    o.traverse((x) => {
      x.geometry?.dispose();
      x.material?.dispose();
    });
  };
  function vider() {
    for (const x of [...G.map((y) => y.g), ...debris.map((y) => y.o), ...grains.map((y) => y.o)]) jeter(x);
    G = [];
    debris = [];
    grains = [];
  }
  const liste = (b) =>
    Object.entries(b.m)
      .filter(([, id]) => id)
      .map(([slot, id]) => ({ slot, id }));
  const decor = (k) => {
    const d = REGIONS[k] || REGIONS.fouisseur;
    arene.visible = mode !== 'village';
    village.g.visible = mode === 'village';
    terre.material.color.setHex(d.sol);
    appliquer(terre.material, d.matiere);
    piste.material.color.setHex(d.piste);
    sc.background.setHex(d.ciel);
    sc.fog.color.setHex(d.ciel);
  };
  // Le golem du joueur se promène : même forme qu'un lutteur, pour réutiliser l'animation.
  const promene = {
    x: 0,
    z: 2.5,
    ang: 0,
    chal: 0,
    vac: 0,
    stab: 99,
    ko: 0,
    va: 0,
    vit: 2.4,
    m: [],
    but: null,
    fin: null,
  };
  function placer(b) {
    promene.fin = null;
    mode = 'village';
    vider();
    tourne = 0;
    decor();
    const g = golem(b.chassis, liste(b), PAL.moi, b.coeur);
    g.incl = calcul(b).cote * 0.011;
    g.g.scale.setScalar(0.62);
    G = [g];
    sc.add(g.g);
  }
  function aller(id, fin) {
    promene.but = LIEUX[id].devant;
    promene.fin = fin;
  }
  function marcher(dt) {
    const q = promene;
    q.va = 0;
    if (!q.but) return;
    const dx = q.but.x - q.x,
      dz = q.but.z - q.z,
      d = Math.hypot(dx, dz),
      p = q.vit * 2 * dt;
    if (d <= Math.max(p, 0.05)) {
      const fin = q.fin;
      q.but = q.fin = null;
      fin?.();
      return;
    }
    q.x += (dx / d) * p;
    q.z += (dz / d) * p;
    q.ang = Math.atan2(dx, dz);
    q.va = 1;
  }
  function viserRayon(x, y) {
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), cam);
  }
  // Toucher le village : renvoie le lieu visé, sinon envoie le golem à cet endroit.
  function toucherVillage(x, y) {
    viserRayon(x, y);
    for (let o = ray.intersectObjects([village.g], true)[0]?.object; o; o = o.parent)
      if (o.userData.lieu) return o.userData.lieu;
    const s = ray.intersectObject(terre)[0]?.point;
    if (s) {
      const k = Math.min(1, 4.6 / Math.hypot(s.x, s.z));
      promene.but = { x: s.x * k, z: s.z * k };
      promene.fin = null;
    }
    return null;
  }
  function ecranLieu(id) {
    v.copy(LIEUX[id].etiquette).project(cam);
    return { x: (v.x + 1) / 2, y: (1 - v.y) / 2 };
  }
  function atelier(b) {
    mode = 'atelier';
    decor();
    vider();
    const g = golem(b.chassis, liste(b), PAL.moi, b.coeur);
    g.incl = calcul(b).cote * 0.011;
    G = [g];
    sc.add(g.g);
  }
  function combat(b, en) {
    mode = 'combat';
    decor(en);
    vider();
    tourne = 0.9;
    G = [
      golem(b.chassis, liste(b), PAL.moi, b.coeur),
      golem(ENNEMIS[en].corps || en, liste({ m: ENNEMIS[en].m }), PAL[en], ENNEMIS[en].coeur),
    ];
    G[0].incl = calcul(b).cote * 0.011;
    for (const x of G) sc.add(x.g);
  }
  const qui = (c) => G[c < 0 ? 0 : 1];
  function grain(p, c, n, f = 3, t = 0.6, taille = 0.1) {
    for (let i = 0; i < n && grains.length < 90; i++) {
      const a = (i * 2.4 + ombres++) % 6.28,
        o = m(
          boule(taille * (0.6 + (i % 3) * 0.4)),
          new T.MeshBasicMaterial({ color: c, transparent: true }),
          p.x,
          p.y,
          p.z,
        );
      o.castShadow = false;
      sc.add(o);
      grains.push({ o, vx: Math.cos(a) * f, vy: 1 + (i % 4), vz: Math.sin(a) * f, t, t0: t });
    }
  }
  const ou = (c, slot) => {
    const g = qui(c),
      x = slot && slot !== 'buste' && g.mb[slot];
    (x ? x.g : g.buste).getWorldPosition(v);
    return v.clone();
  };
  function evenement(x) {
    const g = x.qui && qui(x.qui);
    if (x.k === 'frappe') {
      const mb = g.mb[x.slot];
      if (mb) {
        mb.t = 0;
        mb.d = x.delai;
      } else g.tete = 0;
      const M = MEMBRES[x.arme];
      if (M.tir) {
        const a = ou(x.qui, x.slot),
          b = ou(-x.qui, x.vers),
          o = m(
            boule(x.arme === 'oeil' ? 0.12 : 0.2),
            new T.MeshBasicMaterial({ color: x.arme === 'oeil' ? 0xff3d5a : 0x333333 }),
          );
        sc.add(o);
        grains.push({ o, a, b, t: x.delai, t0: x.delai });
      }
      if (M.vapeur) grain(ou(x.qui, x.slot), 0xffffff, 22, 4, 0.9, 0.24);
    }
    if (x.k === 'touche') {
      g.eclat[x.garde || x.slot] = 0.18;
      grain(ou(x.qui, x.slot), x.garde ? 0xffffff : 0xffb347, Math.min(8, (2 + x.n / 8) | 0));
    }
    if (x.k === 'casse') {
      const mb = g.mb[x.slot];
      if (!mb) return;
      grain(ou(x.qui, x.slot), 0xd9482b, 14, 5, 0.8, 0.13);
      sc.attach(mb.g);
      debris.push({ o: mb.g, vx: x.qui * 1.5 + (x.slot === 'g' ? 2 : -2), vy: 6, vz: x.qui * 2, r: 5 });
      delete g.mb[x.slot];
    }
    if (x.k === 'surchauffe') grain(ou(x.qui), 0xffffff, 26, 3.5, 1.2, 0.3);
    if (x.k === 'chute') grain(g.g.position.clone(), 0xe2d0ae, 14, 4, 0.8, 0.22);
    if (x.k === 'fin' && x.qui) {
      qui(x.qui).mort = true;
      grain(ou(x.qui), 0xff7a2b, 40, 6, 1.3, 0.25);
    }
  }
  function maj(e, dt, reel) {
    // Moins de 25 images par seconde pendant 3 s : on retire les motifs.
    lent = reel > 0.04 ? lent + reel : Math.max(0, lent - reel);
    if (lent > 3 && !canvas.dataset.uni) {
      canvas.dataset.uni = 1;
      couper(sc);
    }
    if (mode === 'village') {
      marcher(dt);
      village.anime(performance.now() / 1000);
    }
    for (const [i, g] of G.entries()) {
      const f = mode === 'village' ? promene : e && e.f[i],
        k = 1 - Math.exp(-reel * 14);
      if (f) {
        g.g.position.x += (f.x - g.g.position.x) * (g.pret ? k : 1);
        g.g.position.z += (f.z - g.g.position.z) * (g.pret ? k : 1);
        let da = f.ang - g.g.rotation.y;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        g.g.rotation.y += da * (g.pret ? k : 1);
        g.pret = true;
        const chaud = Math.min(1, f.chal / 100);
        g.lueur.emissiveIntensity = 0.8 + chaud * 2.5;
        if (f.chal > 60 && Math.random() < reel * 9) grain(ou(i ? 1 : -1), 0xffffff, 1, 0.5, 0.9, 0.16);
      }
      const va = f && f.ko <= 0 && !g.mort ? f.va || 0 : 0,
        tomb = (f && f.tombe && f.ko > 0) || g.mort ? 1 : 0;
      g.marche += dt * va * (f ? f.vit : 0) * 3.4;
      g.bascule = (g.bascule || 0) + (tomb - (g.bascule || 0)) * (1 - Math.exp(-reel * 9));
      g.pattes.forEach((p, j) => {
        p.rotation.x = Math.sin(g.marche + (j % 2) * Math.PI) * 0.55 * Math.min(1, va);
      });
      const vac = f && f.stab < 900 ? f.vac / f.stab : 0;
      g.corps.rotation.z = g.incl + Math.sin(performance.now() / 90) * 0.12 * vac;
      g.corps.rotation.x = -g.bascule * 1.35;
      g.corps.position.y =
        g.haut * (1 - g.bascule * 0.62) +
        Math.abs(Math.sin(g.marche)) * 0.07 * Math.min(1, va) +
        (g.type === 'veilleur' && !tomb ? Math.sin(performance.now() / 500) * 0.12 : 0);
      if (g.tete != null) {
        g.tete += dt;
        g.corps.rotation.x += Math.sin(Math.min(1, g.tete / 0.5) * Math.PI) * 0.6;
        if (g.tete > 0.5) g.tete = null;
      }
      for (const s in g.mb) {
        const b = g.mb[s],
          M = MEMBRES[b.id];
        b.t += dt;
        const q = b.t < b.d ? b.t / b.d : Math.max(0, 1 - (b.t - b.d) / 0.35),
          actif = b.t < b.d + 0.35;
        b.f.rotation.set(0, 0, 0);
        b.f.position.z = 0;
        if (b.id === 'marteau') b.f.rotation.x = actif ? (b.t < b.d ? -1.5 + q * 1.9 : 0.4 * q - 0.5 * (1 - q)) : -0.5;
        else if (b.id === 'fleau') {
          b.f.rotation.y = f
            ? (b.sp = (b.sp || 0) + dt * (2 + (f.m.find((x) => x.slot === s)?.tours || 0) * 1.1)) * (s === 'd' ? -1 : 1)
            : 0;
          b.f.rotation.x = -0.1;
        } else if (M.tir) b.f.position.z = actif ? -0.3 * (1 - Math.min(1, b.t / 0.3)) : 0;
        else if (M.cad) b.f.position.z = actif ? q * 0.55 : 0;
        b.f.children.forEach((c) => {
          if (c.userData.doigt) c.rotation.y = (actif ? 0.55 - 0.5 * q : 0.28) * c.userData.doigt;
        });
      }
      g.g.traverse((o) => {
        if (o.userData.tourne) o.rotation[o.userData.tourne] += dt * (o.parent === g.buste ? 1 : 12);
      });
      const peint = (grp, s) => {
        const e1 = (g.eclat[s] = Math.max(0, (g.eclat[s] || 0) - reel)),
          choisi = vise && vise.i === i && vise.slot === s;
        grp.traverse((o) => {
          if (o.isMesh && o.material.emissive && o.material !== g.lueur) {
            const a = e1 > 0 || choisi;
            o.material.emissive.setHex(a ? (e1 > 0 ? 0xffffff : 0xff5a2a) : o.userData.e0);
            o.material.emissiveIntensity = e1 > 0 ? 0.8 : choisi ? 0.45 : 0.9;
          }
        });
      };
      peint(g.buste, 'buste');
      for (const s in g.mb) peint(g.mb[s].g, s);
    }
    for (const d of debris) {
      if (d.o.position.y > 0.25 || d.vy > 0) {
        d.vy -= 16 * dt;
        d.o.position.x += d.vx * dt;
        d.o.position.y = Math.max(0.2, d.o.position.y + d.vy * dt);
        d.o.position.z += d.vz * dt;
        d.o.rotation.x += d.r * dt;
      }
    }
    grains = grains.filter((q) => {
      q.t -= dt;
      if (q.t <= 0) {
        jeter(q.o);
        return false;
      }
      const u = q.t / q.t0;
      if (q.a) {
        q.o.position.lerpVectors(q.b, q.a, u);
        q.o.position.y += Math.sin(u * Math.PI) * 0.5;
      } else {
        q.o.position.x += q.vx * dt;
        q.o.position.y += q.vy * dt;
        q.o.position.z += q.vz * dt;
        q.o.material.opacity = u;
      }
      return true;
    });
    // Caméra
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.dataset.t !== w + 'x' + h) {
      canvas.dataset.t = w + 'x' + h;
      rendu.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
    }
    const but = v;
    let dv = 7.6;
    if (mode === 'combat' && G[1]) {
      but.addVectors(G[0].g.position, G[1].g.position).multiplyScalar(0.5);
      but.y = cam.aspect < 1.4 ? 2.1 : 1.6; // la scène descend pour rester sous le bandeau
      dv = 8.5 + G[0].g.position.distanceTo(G[1].g.position) * 0.85;
    } else if (mode === 'village') {
      but.set(promene.x * 0.4, 1.1, promene.z * 0.4 - 1.2);
      dv = cam.aspect < 1.4 ? 17.5 : 18;
    } else but.set(0, 1.35, 0);
    dv *= Math.max(1, 1.25 / cam.aspect);
    const kc = 1 - Math.exp(-reel * 4);
    cible.lerp(but, kc);
    dist += (dv - dist) * kc;
    const e2 = { combat: 0.5, village: 0.42, atelier: 0.24 }[mode];
    cam.position.set(
      cible.x + Math.sin(tourne) * Math.cos(e2) * dist,
      cible.y + Math.sin(e2) * dist,
      cible.z + Math.cos(tourne) * Math.cos(e2) * dist,
    );
    cam.lookAt(cible);
    rendu.render(sc, cam);
  }
  function pointe(x, y) {
    viserRayon(x, y);
    for (const t of ray.intersectObjects(
      G.map((g) => g.g),
      true,
    ))
      for (let o = t.object; o; o = o.parent)
        if (o.userData.slot) {
          const i = G.findIndex((g) => {
            let q = o;
            while (q) {
              if (q === g.g) return true;
              q = q.parent;
            }
            return false;
          });
          return { i, slot: o.userData.slot };
        }
    return null;
  }
  // Position à l'écran d'une pièce, pour les chiffres de dégâts
  function ecran(c, slot) {
    const p = ou(c, slot);
    p.y += 0.7;
    p.project(cam);
    return { x: (p.x + 1) / 2, y: (1 - p.y) / 2 };
  }
  return {
    atelier,
    combat,
    village: placer,
    aller,
    toucherVillage,
    ecranLieu,
    evenement,
    maj,
    pointe,
    ecran,
    tourner: (d) => {
      tourne += d;
    },
    viser: (x) => {
      vise = x;
    },
  };
}
