// Matières calculées dans le shader : chaque objet reçoit le motif de ce dont il est fait, sans fichier image.
// Le motif est ancré à la pièce (position locale), il ne glisse donc pas quand elle bouge.
const NUM = Object.fromEntries(
  'argile bois metal bronze roche pierre crepi tuile sable herbe feuille tissu eau'
    .split(' ')
    .map((n, i) => [n, i + 1]),
);
const RUGOSITE = { metal: 0.42, bronze: 0.45, eau: 0.35, sable: 0.95, herbe: 0.95, crepi: 0.9 };

const OUTILS = `
varying vec3 vB;
float ha(vec3 p) { p = fract(p * 0.3183 + vec3(0.71, 0.113, 0.419)) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float br(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(ha(i), ha(i + vec3(1, 0, 0)), f.x), mix(ha(i + vec3(0, 1, 0)), ha(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(ha(i + vec3(0, 0, 1)), ha(i + vec3(1, 0, 1)), f.x), mix(ha(i + vec3(0, 1, 1)), ha(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}
// Bruit centré sur 0, effacé quand un pixel couvre trop de motif : sinon il scintille au loin.
float loin(float f) { return 1.0 - smoothstep(0.25, 0.7, length(fwidth(vB)) * f); }
float gr(float f) { return (br(vB * f + f) - 0.5) * loin(f); }`;

const MOTIFS = `
{
  vec3 p = vB, N = normalize(cross(dFdx(vB), dFdy(vB)) + 1e-9), A = abs(N);
  #if AXE == 0
    vec3 q = p.yzx;
  #elif AXE == 1
    vec3 q = p.xzy;
  #else
    vec3 q = p;
  #endif
  vec2 face = A.y > max(A.x, A.z) ? p.xz : A.x > A.z ? p.zy : p.xy;
  float k = 1.0;
  #if MATIERE == 1 // argile : lignes de tour et pores
    float g = gr(2.0), pores = smoothstep(0.7, 0.8, br(p * 20.0)) * loin(20.0);
    relief = gr(6.0) * 0.02;
    k += g * 0.2 + gr(6.0) * 0.14 + sin(p.y * 42.0 + g * 6.0) * 0.035 * loin(9.0) - pores * 0.2;
  #elif MATIERE == 2 // bois : veines dans la longueur
    float v = br(vec3(q.xy * 4.0, q.z * 0.8));
    k += (v - 0.5) * 0.25 + sin((q.x + q.y * 0.7 + v * 0.5) * 38.0) * 0.1 * loin(9.0)
      + (br(vec3(q.xy * 40.0, q.z * 2.5)) - 0.5) * 0.25 * loin(40.0);
  #elif MATIERE == 3 // métal : brossé dans la longueur, usé par endroits
    float u = br(p * 3.5);
    k += (u - 0.5) * 0.22 + (br(vec3(q.xy * 50.0, q.z * 1.5)) - 0.5) * 0.3 * loin(40.0);
    rugueux = u * 0.4 - 0.15;
  #elif MATIERE == 4 // bronze : martelé, vert-de-gris
    float vert = smoothstep(0.52, 0.75, br(p * 3.5 + 5.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.42, 0.33), vert * 0.5);
    k += gr(8.0) * 0.3;
    relief = gr(8.0) * 0.02;
    rugueux = vert * 0.4;
  #elif MATIERE == 5 // roche : grandes taches et fissures
    float fis = 1.0 - smoothstep(0.0, 0.03, abs(br(p * 1.6 + 9.0) - 0.5));
    k += gr(0.6) * 0.25 + gr(2.4) * 0.25 + gr(11.0) * 0.2 - fis * 0.3 * loin(16.0);
    relief = gr(2.4) * 0.05 - fis * 0.01 * loin(16.0);
  #elif MATIERE == 6 // pierre taillée : blocs et joints
    vec2 T = vec2(0.62, 0.36), b = face / T;
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b), e = min(f, 1.0 - f) * T;
    float joint = 1.0 - smoothstep(0.012, 0.04, min(e.x, e.y));
    k += ((ha(vec3(floor(b), 1.0)) - 0.5) * 0.18 - joint * 0.24) * loin(4.0) + gr(9.0) * 0.18;
  #elif MATIERE == 7 // crépi
    k += gr(1.3) * 0.16 + gr(14.0) * 0.22;
    relief = gr(14.0) * 0.012;
  #elif MATIERE == 8 // tuiles : rangs décalés, bord arrondi
    vec2 b = vec2(dot(p, normalize(vec3(N.z, 0.0, -N.x) + 1e-5)) / 0.34, p.y / 0.24);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b);
    float bas = f.y - 0.45 * pow(abs(f.x - 0.5) * 2.0, 2.0);
    k += ((ha(vec3(floor(b), 2.0)) - 0.5) * 0.22 - (1.0 - smoothstep(0.0, 0.22, bas)) * 0.32) * loin(4.0);
  #elif MATIERE == 9 // sable et terre battue
    k += gr(0.5) * 0.12 + gr(2.2) * 0.07 + gr(24.0) * 0.12 - smoothstep(0.78, 0.84, br(p * 5.0)) * 0.1 * loin(5.0);
  #elif MATIERE == 10 // herbe : touffes et brins
    k += gr(0.35) * 0.25 + gr(1.6) * 0.16 + (br(vec3(p.x * 20.0, p.y * 5.0, 0.0)) - 0.5) * 0.4 * loin(14.0);
  #elif MATIERE == 11 // feuillage : paquets de feuilles
    float f = br(p * 6.0);
    k += (smoothstep(0.35, 0.65, f) - 0.5) * 0.3 + gr(14.0) * 0.3;
    relief = f * 0.03;
  #elif MATIERE == 12 // tissu : plis tombants et trame
    k += (br(vec3(p.x * 8.0, p.y * 0.8, p.z * 8.0)) - 0.5) * 0.3 + sin(face.x * 130.0) * sin(face.y * 130.0) * 0.08 * loin(30.0);
  #elif MATIERE == 13 // eau : crêtes claires
    k += (1.0 - smoothstep(0.0, 0.05, abs(br(vec3(p.x * 0.5, p.y * 1.7, 3.0)) - 0.5))) * 0.22 + gr(0.3) * 0.15;
  #endif
  diffuseColor.rgb *= k;
}`;

function dessiner(s) {
  s.vertexShader = s.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vB;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position;');
  s.fragmentShader = s.fragmentShader
    .replace('#include <common>', `#include <common>${OUTILS}`)
    .replace('#include <color_fragment>', `#include <color_fragment>\nfloat relief = 0.0, rugueux = 0.0;${MOTIFS}`)
    .replace(
      '#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + rugueux, 0.2, 1.0);',
    )
    .replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
{ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx);
  float d = dot(dx, r1);
  normal = normalize(abs(d) * normal - sign(d) * (dFdx(relief) * r1 + dFdy(relief) * r2)); }`,
    );
}

let actif = true;
// axe : 0, 1 ou 2, la longueur de la pièce (sens des veines). Three.js garde un programme par valeur des `defines`.
export function appliquer(o, matiere, axe = 1) {
  o.roughness = RUGOSITE[matiere] ?? 0.75;
  if (!actif) return;
  o.defines.MATIERE = NUM[matiere];
  o.defines.AXE = axe;
  o.onBeforeCompile = dessiner;
  o.needsUpdate = true;
}
// Appareil trop lent : retour aux couleurs unies.
export function couper(scene) {
  actif = false;
  scene.traverse((o) => {
    if (!o.material?.defines?.MATIERE) return;
    delete o.material.defines.MATIERE;
    delete o.material.defines.AXE;
    o.material.onBeforeCompile = () => {};
    o.material.needsUpdate = true;
  });
}
// bois(0x7a5330) : une couleur et sa matière, à donner à m()
const de = (matiere) => (c) => ({ c, matiere });
export const argile = de('argile'),
  bois = de('bois'),
  metal = de('metal'),
  bronze = de('bronze'),
  roche = de('roche'),
  pierre = de('pierre'),
  crepi = de('crepi'),
  tuile = de('tuile'),
  sable = de('sable'),
  herbe = de('herbe'),
  feuille = de('feuille'),
  tissu = de('tissu');
