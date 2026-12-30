// Le village de Terrecuite : cinq lieux autour d'une place, et leurs habitants.
import * as T from '../lib/three.module.min.js';
import { boite, boule, cyl, groupe, m, mat } from './formes.js';
import { argile, bois, bronze, crepi, feuille, metal, pierre, sable, tissu, tuile } from './matieres.js';

const MUR = crepi(0xf3e3c6),
  TUILE = tuile(0xc9553a),
  BOIS = bois(0x7a5330);
const maison = (l, h, p, mur, toit) => [
  m(boite(l, h, p), mur, 0, h / 2, 0),
  m(new T.ConeGeometry(Math.max(l, p) * 0.82, h * 0.75, 4), toit, 0, h * 1.36, 0, 0, Math.PI / 4),
  m(boite(0.75, 1.2, 0.1), BOIS, 0, 0.6, p / 2 + 0.03),
  ...[-1, 1].map((s) => m(boite(0.45, 0.45, 0.08), mat(0x8fd3d6), s * l * 0.33, h * 0.62, p / 2 + 0.03)),
];
function habitant(robe, peau, chapeau) {
  return groupe(
    m(new T.ConeGeometry(0.42, 1.15, 8), tissu(robe), 0, 0.57, 0),
    m(boule(0.26), mat(peau), 0, 1.25, 0),
    m(cyl(0.05, 0.3, 0.3, 8), tissu(chapeau), 0, 1.5, 0),
    ...[-1, 1].map((s) => m(boule(0.04), mat(0x1c2f33), s * 0.1, 1.28, 0.24)),
  );
}
const BATIMENTS = {
  atelier: () => {
    const roue = m(new T.TorusGeometry(0.55, 0.14, 6, 10), metal(0x8f9aa3), 0, 2.35, 1.25);
    roue.userData.tourne = 1;
    return [...maison(2.7, 1.9, 2.1, crepi(0xd8ecea), tuile(0x14706d)), roue];
  },
  forge: () => [
    ...maison(2.5, 1.6, 2, pierre(0xb9a58c), tuile(0x5a4a42)),
    m(boite(0.6, 2.8, 0.6), pierre(0x6d5a4e), 1, 1.4, -0.5),
    m(boite(0.7, 0.35, 0.4), metal(0x4b545c), -1.5, 0.6, 1.3),
    m(cyl(0.2, 0.28, 0.45), BOIS, -1.5, 0.22, 1.3),
    m(boule(0.22), mat(0xff7a2b, { emissive: 0xff7a2b, emissiveIntensity: 1 }), 1, 2.85, -0.5),
  ],
  place: () => [
    ...maison(2.8, 2.1, 2, MUR, TUILE),
    m(boite(0.9, 4.2, 0.9), crepi(0xe6cfa6), 0, 2.1, -0.4),
    m(new T.ConeGeometry(0.85, 1.1, 4), TUILE, 0, 4.7, -0.4, 0, Math.PI / 4),
    m(cyl(0.16, 0.34, 0.45, 10), bronze(0xd6a534), 0, 3.6, 0.15),
  ],
  echoppe: () => [
    ...maison(2.3, 1.6, 1.8, crepi(0xf7e7b9), tuile(0x6b51ad)),
    ...[0, 1, 2, 3, 4].map((i) =>
      m(boite(0.5, 0.08, 1), tissu(i % 2 ? 0xfffaf0 : 0xcf3d20), -1 + i * 0.5, 1.45, 1.3, 0.35),
    ),
    m(boite(0.6, 0.6, 0.6), BOIS, -1.35, 0.3, 1.2, 0, 0.3),
    m(boite(0.5, 0.5, 0.5), bois(0x9a6b3f), 1.35, 0.25, 1.1, 0, -0.4),
    m(boule(0.2), mat(0xe8792b), 1.35, 0.6, 1.1),
  ],
  porte: () => [
    ...[-1.5, 1.5].flatMap((x) => [
      m(boite(0.8, 3, 0.8), pierre(0xe2d0ae), x, 1.5, 0),
      m(new T.ConeGeometry(0.7, 0.8, 4), TUILE, x, 3.4, 0, 0, Math.PI / 4),
    ]),
    m(boite(3, 0.5, 0.6), pierre(0xe2d0ae), 0, 2.6, 0),
    ...[-2.9, 2.9].map((x) => m(boite(2, 1.5, 0.5), pierre(0xd6c096), x, 0.75, 0)),
  ],
};
const GENS = {
  forge: [0x5a4a42, 0xc98f63, 0x2c2a28],
  place: [0x14706d, 0xf0c9a0, 0xfffaf0],
  echoppe: [0x6b51ad, 0x8a5a3c, 0xe8b93c],
  porte: [0xcf3d20, 0xf0c9a0, 0x4b545c],
};
export const LIEUX = Object.fromEntries(
  ['atelier', 'forge', 'place', 'echoppe', 'porte'].map((id, i) => {
    const a = ((i - 2) * 43 * Math.PI) / 180,
      en = (r, d = 0) => new T.Vector3(Math.sin(a + d) * r, 0, -Math.cos(a + d) * r),
      et = en(6.6);
    et.y = id === 'place' ? 3.1 : 2.7;
    return [id, { a, pos: en(7.4), gens: en(5.5, 0.17), devant: en(4), etiquette: et }];
  }),
);

export function creerVillage() {
  const g = new T.Group(),
    vivants = [],
    roues = [];
  const dalle = (r, c, y) => {
    const o = m(new T.CircleGeometry(r, 28), c, 0, y, 0, -Math.PI / 2);
    o.castShadow = false;
    return o;
  };
  g.add(dalle(9.6, sable(0xdccba0), -0.03), dalle(4.9, pierre(0xf0e3c8), 0));
  for (const [id, L] of Object.entries(LIEUX)) {
    const b = groupe(...BATIMENTS[id]());
    b.position.copy(L.pos);
    b.rotation.y = -L.a;
    b.userData.lieu = id;
    b.traverse((o) => o.userData.tourne && roues.push(o));
    g.add(b);
    if (!GENS[id]) continue;
    const h = habitant(...GENS[id]);
    h.position.copy(L.gens);
    h.rotation.y = -L.a;
    h.userData.lieu = id;
    vivants.push(h);
    g.add(h);
  }
  // Fours à pain, arbres et jarres sur le devant, bas pour ne rien cacher
  for (const [x, z, k] of [
    [-6.5, 4.5, 0],
    [-7.8, 2.8, 1],
    [6.6, 4.4, 1],
    [7.9, 2.6, 0],
    [-4.6, 6, 2],
    [4.7, 6, 2],
    [-10.5, -6, 0],
    [10.5, -6, 1],
    [-4.6, -11, 0],
    [4.8, -11, 1],
  ])
    g.add(
      ...(k === 2
        ? [
            m(cyl(0.2, 0.35, 0.6, 8), argile(0xc9553a), x, 0.3, z),
            m(cyl(0.24, 0.18, 0.15, 8), argile(0xe6a37f), x, 0.66, z),
          ]
        : [m(cyl(0.12, 0.18, 0.9, 6), BOIS, x, 0.45, z), m(boule(0.8), feuille(k ? 0x7fb069 : 0xa3c46a), x, 1.4, z)]),
    );
  return {
    g,
    anime(t) {
      vivants.forEach((h, i) => {
        h.position.y = Math.abs(Math.sin(t * 1.6 + i * 1.3)) * 0.07;
      });
      for (const r of roues) r.rotation.z = t * 0.5;
    },
  };
}
