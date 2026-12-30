// Matières calculées dans le shader : chaque objet reçoit le motif de ce dont il est fait, sans fichier image.
// Le motif est ancré à la pièce (position locale), il ne glisse donc pas quand elle bouge.
const NUM = Object.fromEntries(
  'argile bois metal bronze roche pierre crepi tuile sable herbe feuille tissu eau email'
    .split(' ')
    .map((n, i) => [n, i + 1]),
);

const OUTILS = `
varying vec3 vB;
vec3 gN; // normale de la face, dans le repère de la pièce
float gPas; // taille d'un pixel sur la pièce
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
float loin(float f) { return 1.0 - smoothstep(0.25, 0.7, gPas * f); }
float gr(float f) { return (br(vB * f + f) - 0.5) * loin(f); }
// z suit la longueur de la pièce
vec3 long3(vec3 p) {
  #if AXE == 0
    return p.yzx;
  #elif AXE == 1
    return p.xzy;
  #else
    return p;
  #endif
}
vec2 plan(vec3 p) { vec3 A = abs(gN); return A.y > max(A.x, A.z) ? p.xz : A.x > A.z ? p.zy : p.xy; }`;

// Carte de rugosité : 0 miroir, 1 mat. Le reflet du ciel est calculé, sans image d'environnement.
const RUGUEUX = `
float gBrut; // métal à nu, qui reflète dans sa propre couleur
float rugosite(vec3 p) {
  vec3 q = long3(p);
  vec2 face = plan(p);
  gBrut = 0.0;
  #if MATIERE == 1 // terre cuite nue : mate, un peu lissée par les mains
    return 0.92 - smoothstep(0.5, 0.75, br(p * 3.0)) * 0.22;
  #elif MATIERE == 14 // émail : brillant, écaillé par endroits
    return mix(0.2, 0.9, max(smoothstep(0.62, 0.68, br(p * 3.2 + 4.0)), smoothstep(0.7, 0.8, br(p * 20.0)) * loin(20.0)));
  #elif MATIERE == 2 // bois ciré, veines mates
    float v = br(vec3(q.xy * 4.0, q.z * 0.8));
    return 0.5 + sin((q.x + q.y * 0.7 + v * 0.5) * 38.0) * -0.16 * loin(9.0) + v * 0.2;
  #elif MATIERE == 3 // métal : poli par l'usage, terne ailleurs
    float u = smoothstep(0.35, 0.65, br(p * 3.5));
    gBrut = 1.0 - u * 0.5;
    return mix(0.2, 0.55, u) + (br(vec3(q.xy * 50.0, q.z * 1.5)) - 0.5) * 0.25 * loin(40.0);
  #elif MATIERE == 4 // bronze poli, vert-de-gris mat
    float vert = smoothstep(0.5, 0.68, br(p * 3.5 + 5.0));
    gBrut = 1.0 - vert;
    return mix(0.24, 0.95, vert);
  #elif MATIERE == 5 // roche : éclats lisses
    return 0.9 - smoothstep(0.55, 0.7, br(p * 2.4 + 3.0)) * 0.4;
  #elif MATIERE == 6 // pavés polis au centre, joints mats
    vec2 T = vec2(0.62, 0.36), b = face / T;
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b), e = min(f, 1.0 - f) * T;
    return mix(0.95, 0.5 + ha(vec3(floor(b), 4.0)) * 0.3, smoothstep(0.02, 0.09, min(e.x, e.y)));
  #elif MATIERE == 8 // tuiles : certaines vernies
    vec2 b = vec2(dot(p, normalize(vec3(gN.z, 0.0, -gN.x) + 1e-5)) / 0.34, p.y / 0.24);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    return mix(0.28, 0.85, ha(vec3(floor(b), 6.0)));
  #elif MATIERE == 10 // herbe
    return 0.85;
  #elif MATIERE == 11 // feuilles cireuses
    return 0.5 + br(p * 9.0) * 0.3;
  #elif MATIERE == 13 // eau
    return 0.1;
  #else // crépi, sable, tissu
    return 0.95;
  #endif
}`;

// Carte de relief : hauteur de la surface, en unités de la pièce.
const HAUTEUR = `
float haut(vec3 p) {
  vec3 q = long3(p);
  vec2 face = plan(p);
  #if MATIERE == 1 || MATIERE == 14 // tour de potier, bosses, pores
    return br(p * 5.0) * 0.05 + sin(p.y * 42.0 + (br(p * 2.0 + 2.0) - 0.5) * 6.0) * 0.0018 * loin(9.0) - smoothstep(0.7, 0.8, br(p * 20.0)) * 0.014 * loin(20.0);
  #elif MATIERE == 2 // veines en creux
    float v = br(vec3(q.xy * 4.0, q.z * 0.8));
    return sin((q.x + q.y * 0.7 + v * 0.5) * 38.0) * 0.008 * loin(9.0) + br(vec3(q.xy * 40.0, q.z * 2.5)) * 0.008 * loin(40.0) + v * 0.03;
  #elif MATIERE == 3 // bosses et rayures
    return smoothstep(0.55, 0.8, br(p * 6.0)) * -0.03 + br(vec3(q.xy * 50.0, q.z * 1.5)) * 0.003 * loin(40.0);
  #elif MATIERE == 4 // coups de marteau
    return abs(br(p * 8.0) - 0.5) * -0.07 + br(p * 3.0) * 0.04;
  #elif MATIERE == 5 // éclats et fissures
    return abs(br(p * 2.4) - 0.5) * 0.16 + br(p * 7.0) * 0.045 * loin(7.0) - (1.0 - smoothstep(0.0, 0.03, abs(br(p * 1.6 + 9.0) - 0.5))) * 0.03 * loin(16.0);
  #elif MATIERE == 6 // blocs bombés, joints creux
    vec2 T = vec2(0.62, 0.36), b = face / T;
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b), e = min(f, 1.0 - f) * T;
    return smoothstep(0.0, 0.07, min(e.x, e.y)) * 0.045 * loin(6.0) + br(p * 9.0) * 0.022 * loin(9.0);
  #elif MATIERE == 7 // grains de crépi
    return br(p * 14.0) * 0.022 * loin(14.0) + br(p * 5.0) * 0.03;
  #elif MATIERE == 8 // chaque tuile recouvre la suivante
    vec2 b = vec2(dot(p, normalize(vec3(gN.z, 0.0, -gN.x) + 1e-5)) / 0.34, p.y / 0.24);
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b);
    float x = (f.x - 0.5) * 2.0;
    return ((1.0 - fract(f.y - 0.45 * x * x)) * 0.07 + (1.0 - x * x) * 0.03) * loin(5.0);
  #elif MATIERE == 9 // ondulations, cailloux
    return sin(face.x * 4.0 + br(p * 0.9) * 9.0) * 0.012 + smoothstep(0.76, 0.86, br(p * 5.0)) * 0.009 * loin(5.0) + br(p * 24.0) * 0.008 * loin(24.0);
  #elif MATIERE == 10 // touffes et brins
    return br(p * 1.6) * 0.1 + br(vec3(p.x * 20.0, p.y * 5.0, 0.0)) * 0.03 * loin(14.0);
  #elif MATIERE == 11 // paquets de feuilles
    return br(p * 6.0) * 0.12 + br(p * 14.0) * 0.04 * loin(14.0);
  #elif MATIERE == 12 // plis
    return br(vec3(p.x * 8.0, p.y * 0.8, p.z * 8.0)) * 0.08;
  #elif MATIERE == 13 // vagues
    return br(vec3(p.x * 0.5, p.y * 1.7, 3.0)) * 0.3;
  #else
    return 0.0;
  #endif
}`;

const MOTIFS = `
{
  gN = normalize(cross(dFdx(vB), dFdy(vB)) + 1e-9);
  gPas = length(fwidth(vB));
  vec3 p = vB, q = long3(p);
  vec2 face = plan(p);
  float k = 1.0;
  #if MATIERE == 1 || MATIERE == 14 // argile : lignes de tour et pores
    float g = gr(2.0), pores = smoothstep(0.7, 0.8, br(p * 20.0)) * loin(20.0);
    k += g * 0.2 + gr(6.0) * 0.14 + sin(p.y * 42.0 + g * 6.0) * 0.035 * loin(9.0) - pores * 0.2;
  #elif MATIERE == 2 // bois : veines dans la longueur
    float v = br(vec3(q.xy * 4.0, q.z * 0.8));
    k += (v - 0.5) * 0.25 + sin((q.x + q.y * 0.7 + v * 0.5) * 38.0) * 0.1 * loin(9.0)
      + (br(vec3(q.xy * 40.0, q.z * 2.5)) - 0.5) * 0.25 * loin(40.0);
  #elif MATIERE == 3 // métal : brossé dans la longueur, usé par endroits
    float u = br(p * 3.5);
    k += (u - 0.5) * 0.22 + (br(vec3(q.xy * 50.0, q.z * 1.5)) - 0.5) * 0.3 * loin(40.0);
  #elif MATIERE == 4 // bronze : martelé, vert-de-gris
    float vert = smoothstep(0.52, 0.75, br(p * 3.5 + 5.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.16, 0.42, 0.33), vert * 0.5);
    k += gr(8.0) * 0.3;
  #elif MATIERE == 5 // roche : grandes taches et fissures
    float fis = 1.0 - smoothstep(0.0, 0.03, abs(br(p * 1.6 + 9.0) - 0.5));
    k += gr(0.6) * 0.25 + gr(2.4) * 0.25 + gr(11.0) * 0.2 - fis * 0.3 * loin(16.0);
  #elif MATIERE == 6 // pierre taillée : blocs et joints
    vec2 T = vec2(0.62, 0.36), b = face / T;
    b.x += 0.5 * mod(floor(b.y), 2.0);
    vec2 f = fract(b), e = min(f, 1.0 - f) * T;
    float joint = 1.0 - smoothstep(0.012, 0.04, min(e.x, e.y));
    k += ((ha(vec3(floor(b), 1.0)) - 0.5) * 0.18 - joint * 0.24) * loin(4.0) + gr(9.0) * 0.18;
  #elif MATIERE == 7 // crépi
    k += gr(1.3) * 0.16 + gr(14.0) * 0.22;
  #elif MATIERE == 8 // tuiles : rangs décalés, bord arrondi
    vec2 b = vec2(dot(p, normalize(vec3(gN.z, 0.0, -gN.x) + 1e-5)) / 0.34, p.y / 0.24);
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
    .replace('#include <common>', `#include <common>${OUTILS}${HAUTEUR}${RUGUEUX}`)
    .replace('#include <color_fragment>', `#include <color_fragment>${MOTIFS}`)
    .replace(
      '#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor = clamp(rugosite(vB), 0.08, 1.0);',
    )
    .replace(
      '#include <normal_fragment_maps>',
      `#include <normal_fragment_maps>
{ // Pente mesurée en décalant le point d'un pixel, et bornée : le bord d'une tuile est une marche.
  vec3 ex = dFdx(vB), ey = dFdy(vB);
  float h = haut(vB), hx = length(ex), hy = length(ey);
  hx = clamp(haut(vB + ex) - h, -hx, hx);
  hy = clamp(haut(vB + ey) - h, -hy, hy);
  vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), r1 = cross(dy, normal), r2 = cross(normal, dx);
  float d = dot(dx, r1);
  normal = normalize(abs(d) * normal - sign(d) * (hx * r1 + hy * r2)); }`,
    )
    .replace(
      '#include <opaque_fragment>',
      `{
  vec3 vue = normalize(vViewPosition), R = inverseTransformDirection(reflect(-vue, normal), viewMatrix);
  float flou = mix(0.06, 0.9, roughnessFactor), lisse = 1.0 - roughnessFactor;
  vec3 ciel = mix(vec3(0.5, 0.42, 0.3), mix(vec3(0.98, 0.97, 0.9), vec3(0.42, 0.72, 0.9), smoothstep(0.05, 0.75, R.y)), smoothstep(-flou, flou, R.y));
  float f = 0.09 + 0.91 * pow(1.0 - saturate(dot(vue, normal)), 4.0);
  outgoingLight += ciel * f * lisse;
  // Deux éclats larges, soleil et ciel de face, d'autant plus nets que la surface est lisse
  float net = mix(6.0, 160.0, lisse * lisse);
  float eclat = pow(saturate(dot(R, normalize(vec3(7.0, 13.0, 6.0)))), net) + 0.6 * pow(saturate(dot(R, normalize(vec3(-3.0, 7.0, 8.0)))), net * 0.5);
  outgoingLight += vec3(1.0, 0.97, 0.88) * eclat * lisse * lisse * (1.0 + gBrut);
  #if MATIERE == 13
    outgoingLight = mix(outgoingLight, ciel, 0.2);
  #endif
  outgoingLight = mix(outgoingLight, ciel * diffuseColor.rgb * 1.7 + totalSpecular * 2.0 + totalEmissiveRadiance, gBrut * lisse * 0.75);
}
#include <opaque_fragment>`,
    );
}

let actif = true;
// axe : 0, 1 ou 2, la longueur de la pièce (sens des veines). Three.js garde un programme par valeur des `defines`.
export function appliquer(o, matiere, axe = 1) {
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
  email = de('email'),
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
