// Briques communes aux golems et au village.
import * as T from '../lib/three.module.min.js';

export const mat = (c, x) => new T.MeshStandardMaterial({ color: c, roughness: 0.7, flatShading: true, ...x });
export const boite = (x, y, z) => new T.BoxGeometry(x, y, z);
export const cyl = (a, b, h, n = 10) => new T.CylinderGeometry(a, b, h, n);
export const boule = (r) => new T.IcosahedronGeometry(r, 1);
export function m(geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(geo, c.isMaterial ? c : mat(c));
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
