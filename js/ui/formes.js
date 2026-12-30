// Briques communes aux golems et au village.
import * as T from '../lib/three.module.min.js';
import { appliquer, argile } from './matieres.js';

export const mat = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: 0.7, flatShading: true, ...x });
export const boite = (x, y, z) => new T.BoxGeometry(x, y, z);
export const cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
export const boule = (r) => new T.IcosahedronGeometry(r, 1);
// c : une matière (bois(0x…)), un matériau lisse (mat(0x…)), ou une couleur seule, qui vaut de l'argile
export function m(geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  if (!c.isMaterial) {
    const { c: couleur, matiere } = c.matiere ? c : argile(c);
    geo.computeBoundingBox();
    const t = geo.boundingBox.getSize(new T.Vector3()).toArray();
    c = mat(couleur);
    appliquer(c, matiere, t.indexOf(Math.max(...t)));
  }
  const o = new T.Mesh(geo, c);
  o.position.set(x, y, z);
  o.rotation.set(rx, ry, rz);
  o.castShadow = true;
  o.receiveShadow = true;
  return o;
}
export const groupe = (...l) => {
  const g = new T.Group();
  g.add(...l);
  return g;
};
