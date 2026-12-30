// Ciel HDR calculé : une image panoramique à grande plage de lumière, dessinée une fois par région,
// qui sert de fond, d'éclairage ambiant et de reflet. Aucun fichier image.
import * as T from '../lib/three.module.min.js';

const JOUR = {
  soleil: [7, 13, 6],
  lumiere: 3.1,
  teinte: 0xffe9c4,
  ambiance: 0.8,
  couchant: 0,
  horizon: [0xf4f6ee, 0.2],
  zenith: [0x1f78c0, 0.75],
  sol: 0.6,
};
const SOIR = {
  soleil: [-11, 6, 5],
  lumiere: 4.2,
  teinte: 0xffb87c,
  ambiance: 1.15,
  couchant: 1,
  horizon: [0xf7a45e, 0.6],
  zenith: [0x5a62a8, 0.7],
  sol: 0.45,
};
// Valeurs de Three.js, dont les noms ne sont pas dans la version réduite
const DEMI_FLOTTANT = 1016,
  LINEAIRE = 1006,
  PANORAMA = 303,
  INTERIEUR = 1;

const PANORAMIQUE = `
varying vec2 vU; uniform vec3 uH, uZ, uG, uS, uL; uniform float uB;
float ha(vec3 p) { p = fract(p * 0.3183 + vec3(0.71, 0.113, 0.419)) * 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float br(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(ha(i), ha(i + vec3(1, 0, 0)), f.x), mix(ha(i + vec3(0, 1, 0)), ha(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(ha(i + vec3(0, 0, 1)), ha(i + vec3(1, 0, 1)), f.x), mix(ha(i + vec3(0, 1, 1)), ha(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float nuee(vec3 p) { return br(p) * 0.5 + br(p * 2.1 + 3.0) * 0.25 + br(p * 4.3 + 7.0) * 0.14 + br(p * 8.7) * 0.07 + br(p * 17.0) * 0.04; }
void main() {
  float a = (vU.x - 0.5) * 6.2831853, e = (vU.y - 0.5) * 3.14159265;
  vec3 d = vec3(cos(a) * cos(e), sin(e), sin(a) * cos(e));
  float h = max(0.0, d.y), s = max(0.0, dot(d, uS));
  vec3 c = mix(uH, uZ, 1.0 - exp(-h * 5.0));
  c += uL * (pow(s, 6.0) * 0.12 + pow(s, 60.0) * 0.5) * (0.4 + uB);
  // Nuages : rangés près de l'horizon, éclairés du côté du soleil
  vec3 q = vec3(d.x * 3.2, d.y * 8.0, d.z * 3.2) + 11.0;
  float n = nuee(q), dens = smoothstep(0.47, 0.6, n) * smoothstep(0.0, 0.05, d.y) * (1.0 - smoothstep(0.55, 0.95, d.y));
  float face = clamp(0.5 + (n - nuee(q + uS * vec3(0.35, 0.9, 0.35))) * 3.5, 0.0, 1.0);
  c = mix(c, mix(mix(uH, uZ, 0.45) * 0.85, uL * 1.35 + 0.1, face), dens * 0.92);
  c += uL * smoothstep(0.9988, 0.9994, s) * 45.0 * (1.0 - dens * 0.8);
  c = mix(uG, c, smoothstep(-0.22, -0.12, d.y));
  gl_FragColor = vec4(c, 1.0);
}`;
const FOND = `
varying vec3 vD; uniform sampler2D tCiel;
void main() {
  vec3 d = normalize(vD);
  vec2 u = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  gl_FragColor = vec4(textureLod(tCiel, u, 0.0).rgb, 1.0);
  #include <colorspace_fragment>
}`;

// Renvoie la fonction qui met le ciel, la brume et le soleil aux couleurs d'une région.
export function creerCiel(rendu, sc, soleil) {
  const image = new T.WebGLRenderTarget(1024, 512, {
      type: DEMI_FLOTTANT,
      magFilter: LINEAIRE,
      minFilter: LINEAIRE,
      depthBuffer: false,
    }),
    pmrem = new T.PMREMGenerator(rendu),
    u = {
      uH: { value: new T.Color() }, // horizon
      uZ: { value: new T.Color() }, // zénith
      uG: { value: new T.Color() }, // sol
      uS: { value: new T.Vector3() }, // direction du soleil
      uL: { value: new T.Color() }, // sa couleur
      uB: { value: 0 }, // 1 : soleil couchant
    },
    plein = new T.Mesh(
      new T.PlaneGeometry(2, 2),
      new T.ShaderMaterial({
        uniforms: u,
        depthTest: false,
        vertexShader: 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: PANORAMIQUE,
      }),
    ),
    scene = new T.Scene(),
    cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    fond = new T.Mesh(
      new T.SphereGeometry(50, 32, 16),
      new T.ShaderMaterial({
        side: INTERIEUR,
        depthWrite: false,
        uniforms: { tCiel: { value: image.texture } },
        vertexShader:
          'varying vec3 vD; void main() { vD = position; gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0)).xyww; }',
        fragmentShader: FOND,
      }),
    ),
    c = new T.Color();
  let env = null,
    region = null;
  image.texture.mapping = PANORAMA;
  // Reflet de 64 px par face au lieu de 256 : seize fois moins de calcul à chaque région, sans perte visible car aucune
  // matière n'est un vrai miroir. Three.js n'a pas de réglage public : à revérifier à chaque montée de version.
  pmrem._setSize = () => (pmrem._cubeSize = 64);
  plein.frustumCulled = false;
  scene.add(plein);
  // Centré sur la caméra, au plus loin (xyww), et dessiné en dernier : seuls les pixels encore vides sont calculés
  fond.renderOrder = 1;
  fond.frustumCulled = false;
  sc.add(fond);

  const dessiner = () => {
    rendu.setRenderTarget(image);
    rendu.render(scene, cam);
    rendu.setRenderTarget(null);
    env = pmrem.fromEquirectangular(image.texture, env);
    sc.environment = env.texture;
  };
  // Le téléphone peut vider la mémoire graphique quand l'onglet passe en arrière-plan : sans ceci, le ciel revient noir.
  rendu.domElement.addEventListener('webglcontextrestored', dessiner);

  return (r) => {
    if (r === region) return;
    region = r;
    const h = r.soir ? SOIR : JOUR;
    u.uS.value.set(...h.soleil).normalize();
    u.uL.value.setHex(h.teinte);
    u.uB.value = h.couchant;
    u.uG.value.setHex(r.sol).multiplyScalar(h.sol);
    u.uH.value.setHex(r.ciel).lerp(c.setHex(h.horizon[0]), h.horizon[1]);
    u.uZ.value.setHex(r.ciel).lerp(c.setHex(h.zenith[0]), h.zenith[1]);
    soleil.position.set(...h.soleil);
    soleil.color.setHex(h.teinte);
    soleil.intensity = h.lumiere;
    sc.fog.color.copy(u.uH.value);
    sc.environmentIntensity = h.ambiance;
    dessiner();
  };
}
