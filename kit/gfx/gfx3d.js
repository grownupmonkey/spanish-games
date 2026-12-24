/* ===================== SGFX3: shared light, water, foliage and façade kit for the three.js (r128) scenes =====================
   Load right after three.min.js and BEFORE the game script (it patches the shadow shader).
     const GFX = SGFX3.create({ renderer, scene, camera, sun, ... });  then call GFX.render() instead of renderer.render(scene, camera).
   What is in here: PCSS soft shadows · screen-space ambient occlusion · volumetric sun shafts and lamp halos · bloom, tone and grade ·
   refractive water with caustics · triplanar PBR detail · translucent leaves and paper · space-colonization trees · shape-grammar façades.
   ?gfx=off | low | high in the page address overrides the automatic quality setting. See kit/gfx/README.md. */
window.__sgfx3 = () => {
'use strict';
const T = window.THREE; if (!T || window.SGFX3) return;
const V3 = T.Vector3, TAU = Math.PI * 2;
const PARAM = (/[?&]gfx=(\w+)/.exec(location.search) || [])[1];
const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const time = { value: 0 };

/* ---------- 1 · soft shadows: percentage-closer soft shadows (contact-hardening), replaces PCFSoft ---------- */
const PCSS = `
uniform float sgNothing;
float sgIGN(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec2 sgVogel(int i, int n, float a){ float r = sqrt((float(i) + .5) / float(n)), th = float(i) * 2.39996323 + a; return r * vec2(cos(th), sin(th)); }
float sgPCSS(sampler2D map, vec2 size, vec3 c){
  vec2 px = 1. / size; float a = sgIGN(gl_FragCoord.xy) * 6.2831853, zb = 0., nb = 0.;
  for (int i = 0; i < 8; i++) { float z = unpackRGBAToDepth(texture2D(map, c.xy + sgVogel(i, 8, a) * px * 9.)); if (z < c.z) { zb += z; nb++; } }
  if (nb < .5) return 1.;
  zb /= nb;
  float pen = clamp((c.z - zb) * 150., 1.1, 9.), s = 0.;
  for (int i = 0; i < 14; i++) s += step(c.z, unpackRGBAToDepth(texture2D(map, c.xy + sgVogel(i, 14, a) * px * pen)));
  return s / 14.;
}
`;
function patchShadows() {
  const k = 'shadowmap_pars_fragment', src = T.ShaderChunk[k]; if (src.includes('sgPCSS')) return;
  const a = src.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )'), b = src.indexOf('#elif defined( SHADOWMAP_TYPE_VSM )', a);
  if (a < 0 || b < 0) return;
  const at = src.indexOf('float getShadow(');
  T.ShaderChunk[k] = src.slice(0, at) + PCSS.replace('uniform float sgNothing;\n', '') + src.slice(at, a) + '#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n shadow = sgPCSS( shadowMap, shadowMapSize, shadowCoord.xyz );\n' + src.slice(b);
}
patchShadows();

/* ---------- 2 · PBR detail: tileable height fields turned into normal + roughness/albedo textures, mapped triplanar in world space ---------- */
const DETAIL = {};
function detail(kind) {
  if (DETAIL[kind]) return DETAIL[kind];
  const N = 256, h = new Float32Array(N * N), rng = mulberry(kind.length * 77 + 5);
  const lattice = (f, seed) => { const g = new Float32Array(f * f), r = mulberry(seed); for (let i = 0; i < g.length; i++) g[i] = r(); return (x, y) => { x *= f / N; y *= f / N; const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), q = (i, j) => g[((j % f + f) % f) * f + (i % f + f) % f]; return (q(xi, yi) * (1 - su) + q(xi + 1, yi) * su) * (1 - sv) + (q(xi, yi + 1) * (1 - su) + q(xi + 1, yi + 1) * su) * sv; }; };
  const o = [lattice(6, 11), lattice(14, 12), lattice(34, 13), lattice(90, 14)];
  const fbm = (x, y) => o[0](x, y) * .4 + o[1](x, y) * .28 + o[2](x, y) * .2 + o[3](x, y) * .12;
  const cells = []; if (kind === 'stone') for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) cells.push([(i + .5 + (rng() - .5) * .55 + (j % 2) * .5) * 32 % N, (j + .5 + (rng() - .5) * .45) * 32, rng()]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let v = fbm(x, y);
    if (kind === 'stone') { let d1 = 1e9, d2 = 1e9, c = 0; for (const p of cells) { let dx = Math.abs(p[0] - x), dy = Math.abs(p[1] - y); dx = Math.min(dx, N - dx); dy = Math.min(dy, N - dy); const d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; c = p[2]; } else if (d < d2) d2 = d; } const e = Math.min(1, (d2 - d1) / 6); v = e * (.72 + c * .2) + v * .16; }
    if (kind === 'wood') v = .5 + .3 * Math.sin((x / N * 14 + o[0](x, y) * 1.6) * TAU) * .5 + o[3](x, y / 6 | 0) * .35;
    if (kind === 'asphalt') v = o[3](x, y) * .7 + o[2](x, y) * .3;
    h[y * N + x] = v;
  }
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N), at = (x, y) => h[((y + N) % N) * N + (x + N) % N], k = { stucco: 5, stone: 4.5, wood: 3, asphalt: 3 }[kind] || 4;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, dx = (at(x - 1, y) - at(x + 1, y)) * k, dy = (at(x, y - 1) - at(x, y + 1)) * k, l = 1 / Math.hypot(dx, dy, 1); im.data[i] = (dx * l * .5 + .5) * 255; im.data[i + 1] = (dy * l * .5 + .5) * 255; im.data[i + 2] = Math.max(0, Math.min(1, at(x, y))) * 255; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return (DETAIL[kind] = t);
}
/* one shader patch for every standard material: optional detail (PBR) and optional back-lighting (translucency) and wind */
function patchMaterial(m, { kind = null, scale = .35, amount = 1, translucent = 0, wind = 0 } = {}) {
  if (m.userData.sg || !m.isMeshStandardMaterial) return m;
  m.userData.sg = true;
  const u = { sgMap: { value: kind ? detail(kind) : null }, sgScale: { value: scale }, sgAmt: { value: amount }, sgTrans: { value: translucent }, sgTime: time, sgWind: { value: wind } };
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => {
    if (prev) prev(s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 sgW; varying vec3 sgN; uniform float sgTime, sgWind;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        ${wind ? `{ vec3 o = vec3(0.);
          #ifdef USE_INSTANCING
            o = instanceMatrix[3].xyz;
          #endif
          float a = sgTime * 1.3 + o.x * .35 + o.z * .27 + position.x * .8; transformed.x += sin(a) * sgWind * position.y; transformed.z += cos(a * .8 + position.z) * sgWind * .7 * position.y; }` : ''}
        vec4 sgP = vec4(transformed, 1.); vec3 sgNo = normal;
        #ifdef USE_INSTANCING
          sgP = instanceMatrix * sgP; sgNo = mat3(instanceMatrix) * sgNo;
        #endif
        sgW = (modelMatrix * sgP).xyz; sgN = normalize(mat3(modelMatrix) * sgNo);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 sgW; varying vec3 sgN; uniform sampler2D sgMap; uniform float sgScale, sgAmt, sgTrans; float sgRough = 0.;');
    if (kind) s.fragmentShader = s.fragmentShader
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 n = normalize(sgN), w = pow(abs(n), vec3(6.)); w /= w.x + w.y + w.z; vec3 p = sgW * sgScale;
          vec3 tx = texture2D(sgMap, p.zy).xyz, ty = texture2D(sgMap, p.xz).xyz, tz = texture2D(sgMap, p.xy).xyz;
          float far = smoothstep(90., 20., length(vViewPosition)) * sgAmt;
          vec3 d = w.x * vec3(0., tx.y - .5, tx.x - .5) + w.y * vec3(ty.x - .5, 0., ty.y - .5) + w.z * vec3(tz.x - .5, tz.y - .5, 0.);
          normal = normalize(normal + (viewMatrix * vec4(d, 0.)).xyz * .8 * far);
          float hgt = w.x * tx.z + w.y * ty.z + w.z * tz.z; vec3 big = texture2D(sgMap, (p.xz + p.y) * .083).xyz;
          diffuseColor.rgb *= mix(1., .89 + hgt * .22, far) * (.94 + big.z * .12);
          roughnessFactor = clamp(roughnessFactor + (.5 - hgt) * .35 * far, .05, 1.); }`);
    if (translucent) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #if NUM_DIR_LIGHTS > 0
        { vec3 L = directionalLights[0].direction; float back = saturate(-dot(geometry.normal, L)) + .15, thru = pow(saturate(-dot(geometry.viewDir, L)), 3.);
          reflectedLight.directDiffuse += diffuseColor.rgb * directionalLights[0].color * (back * .55 + thru * 1.1) * sgTrans; }
        #endif`);
  };
  m.customProgramCacheKey = () => 'sg' + (kind ? 1 : 0) + (translucent ? 1 : 0) + (wind ? 1 : 0);
  m.needsUpdate = true; return m;
}

/* ---------- 3 · space colonization: branches grow toward attraction points scattered through the crown ---------- */
function colonize(rng, { trunk = 1.5, crown = [1.5, 1.25, 1.5], cy = 2.7, pts = 170, step = .2, kill = .32, reach = 1.6 } = {}) {
  const A = []; while (A.length < pts) { const x = rng() * 2 - 1, y = rng() * 2 - 1, z = rng() * 2 - 1, r = x * x + y * y + z * z; if (r > 1 || (r < .12 && rng() < .7)) continue; A.push(new V3(x * crown[0], cy + y * crown[1], z * crown[2])); }
  const nodes = [{ p: new V3(0, 0, 0), up: -1, r: 0, kids: 0 }]; let lean = (rng() - .5) * .16, lz = (rng() - .5) * .16;
  for (let y = step; y < trunk; y += step) nodes.push({ p: new V3(lean * y, y, lz * y), up: nodes.length - 1, r: 0, kids: 0 });
  for (let it = 0; it < 60 && A.length; it++) {
    const pull = new Map();
    for (const a of A) { let b = -1, bd = it < 8 ? 1e9 : reach * reach; for (let i = 0; i < nodes.length; i++) { const d = nodes[i].p.distanceToSquared(a); if (d < bd) { bd = d; b = i; } } if (b >= 0) { const v = a.clone().sub(nodes[b].p).normalize(); pull.has(b) ? pull.get(b).add(v) : pull.set(b, v); } }
    if (!pull.size) break;
    for (const [i, v] of pull) { v.normalize(); v.x += (rng() - .5) * .3; v.z += (rng() - .5) * .3; v.y += .06; nodes.push({ p: nodes[i].p.clone().addScaledVector(v.normalize(), step), up: i, r: 0, kids: 0 }); }
    for (let k = A.length - 1; k >= 0; k--) if (nodes.some(n => n.p.distanceToSquared(A[k]) < kill * kill)) A.splice(k, 1);
  }
  nodes.forEach(n => { if (n.up >= 0) nodes[n.up].kids++; });
  for (let i = nodes.length - 1; i >= 0; i--) { const n = nodes[i]; n.r = n.kids ? Math.pow(n.r, 1 / 2.3) : .014; if (n.up >= 0) nodes[n.up].r += Math.pow(n.r, 2.3); }   // pipe model: a branch is as thick as its twigs together
  return nodes;
}
function treeProto(seed, o = {}) {
  const rng = mulberry(seed), nodes = colonize(rng, o), cy = o.cy || 2.7, leaf = o.leaf || .2, P = [], N = [], I = [], LP = [], LN = [], LC = [], q = new T.Quaternion(), up = new V3(0, 1, 0), a = new V3(), b = new V3();
  const S = 5; nodes.forEach(n => { if (n.up < 0) return; const p0 = nodes[n.up], r0 = Math.min(p0.r, n.r * 1.5) * 1.15, r1 = n.r * 1.05; if (n.r < .016 && rng() < .35) return;
    q.setFromUnitVectors(up, a.copy(n.p).sub(p0.p).normalize()); const at = P.length / 3;
    for (let k = 0; k < S; k++) { const t = k / S * TAU; for (const [c, r] of [[p0.p, r0], [n.p, r1]]) { b.set(Math.cos(t), 0, Math.sin(t)).applyQuaternion(q); P.push(c.x + b.x * r, c.y + b.y * r, c.z + b.z * r); N.push(b.x, b.y, b.z); } }
    for (let k = 0; k < S; k++) { const i = at + k * 2, j = at + ((k + 1) % S) * 2; I.push(i, i + 1, j, j, i + 1, j + 1); } });
  const wood = new T.BufferGeometry(); wood.setAttribute('position', new T.Float32BufferAttribute(P, 3)); wood.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); wood.setIndex(I);
  const col = new T.Color(), c0 = new V3(0, cy, 0);
  const per = o.leaves || 7;
  nodes.forEach(n => { if (n.r > .05) return; for (let k = 0; k < per; k++) {
    const c = new V3(rng() - .5, rng() - .5, rng() - .5).multiplyScalar(leaf * 2.6).add(n.p), d = new V3(rng() - .5, rng() - .35, rng() - .5).normalize(), s = new V3(rng() - .5, rng() - .5, rng() - .5).cross(d).normalize(), L = leaf * (.75 + rng() * .6), W = L * .42;
    const nn = c.clone().sub(c0).normalize().multiplyScalar(.8).add(new V3().crossVectors(s, d).multiplyScalar(.45)).normalize();
    const v = [c, c.clone().addScaledVector(d, L * .5).addScaledVector(s, W), c.clone().addScaledVector(d, L), c.clone().addScaledVector(d, L * .5).addScaledVector(s, -W)];
    const f = .78 + rng() * .4; col.setRGB(f, f * (.96 + rng() * .08), f * .9);
    for (const i of [0, 1, 2, 0, 2, 3]) { LP.push(v[i].x, v[i].y, v[i].z); LN.push(nn.x, nn.y, nn.z); LC.push(col.r, col.g, col.b); }
  } });
  const leaves = new T.BufferGeometry(); leaves.setAttribute('position', new T.Float32BufferAttribute(LP, 3)); leaves.setAttribute('normal', new T.Float32BufferAttribute(LN, 3)); leaves.setAttribute('color', new T.Float32BufferAttribute(LC, 3));
  return { wood, leaves };
}

/* ---------- 4 · instanced kit: everything added under one parent is batched into a few InstancedMeshes on the next frame ---------- */
const KITS = [];
class Kit {
  constructor(parent, lin) { this.parent = parent; this.lin = lin; this.lists = new Map(); KITS.push(this); }
  add(key, make, matrix, color) { let L = this.lists.get(key); if (!L) this.lists.set(key, L = { make, m: [], c: [] }); L.m.push(matrix); L.c.push(color); }
  flush() {
    if (!this.lists.size) return; const col = new T.Color();
    for (const [key, L] of this.lists) { const { geo: g0, mat, cast = true } = L.make(), geo = new T.BufferGeometry(); Object.keys(g0.attributes).forEach(k => geo.setAttribute(k, g0.attributes[k])); geo.setIndex(g0.index);
      const im = new T.InstancedMesh(geo, mat, L.m.length), bb = new T.Box3(), pt = new V3(); L.m.forEach(m => bb.expandByPoint(pt.setFromMatrixPosition(m))); geo.boundingSphere = bb.getBoundingSphere(new T.Sphere()); geo.boundingSphere.radius += this.pad || 9;
      L.m.forEach((m, i) => { im.setMatrixAt(i, m); if (L.c[i] != null) { col.set(L.c[i]); if (this.lin) col.convertSRGBToLinear(); im.setColorAt(i, col); } });
      im.castShadow = cast; im.receiveShadow = true; im.userData.sgKit = key; this.parent.add(im); }
    this.lists.clear();
  }
}
const kitOf = (parent, lin) => parent.userData.sgKit || (parent.userData.sgKit = new Kit(parent, lin));
const flushKits = () => KITS.forEach(k => k.flush());

const PROTO = {};
/* tree(parent, x, y, z, scale, { color, species }) : species 'round' | 'tall' | 'orange' */
const SPECIES = {
  round: { trunk: 1.35, crown: [1.45, 1.1, 1.45], cy: 2.55, pts: 150, leaves: 8, leaf: .2 },
  tall: { trunk: 1.6, crown: [1.2, 1.7, 1.2], cy: 3.3, pts: 170, leaves: 7, leaf: .2 },
  wide: { trunk: 1.5, crown: [2.0, .95, 2.0], cy: 2.75, pts: 190, leaves: 7, leaf: .2 },
  orange: { trunk: 1.15, crown: [1.05, .95, 1.05], cy: 2.1, pts: 120, leaves: 10, leaf: .17 },
};
function palmProto(seed) {
  const rng = mulberry(seed), P = [], N = [], I = [], LP = [], LN = [], LC = [], bend = .5 + rng() * .4, seg = 14, S = 7; const at = t => new V3(Math.sin(t * 1.5) * bend - 0, t, Math.sin(t * 2) * .06);
  for (let i = 0; i <= seg; i++) { const t = i / seg, c = at(t), r = (.05 - .02 * t) * (i % 2 ? 1.12 : .95) + (t < .1 ? .02 * (1 - t * 10) : 0); for (let k = 0; k < S; k++) { const a = k / S * TAU; P.push(c.x * .16 + Math.cos(a) * r * .16 * 1.6, c.y, c.z * .16 + Math.sin(a) * r * .16 * 1.6); N.push(Math.cos(a), 0, Math.sin(a)); if (i < seg) { const p = i * S + k, q = i * S + (k + 1) % S; I.push(p, p + S, q, q, p + S, q + S); } } }
  const top = at(1).multiplyScalar(1); top.x *= .16; top.z *= .16; const tri = (a, b, c, n, f) => { for (const p of [a, b, c]) { LP.push(p.x, p.y, p.z); LN.push(n.x, n.y, n.z); LC.push(f, f, f * .85); } };
  for (let k = 0; k < 15; k++) { const a = k * 2.4 + rng() * .3, len = .34 + rng() * .08, lift = .5 - k / 15 * .75, d = new V3(Math.cos(a), 0, Math.sin(a)), side = new V3(-d.z, 0, d.x), rib = t => top.clone().addScaledVector(d, len * t * (1 - .12 * t)).add(new V3(0, len * (lift * t - 1.05 * t * t), 0));
    for (let j = 1; j <= 15; j++) { const t = j / 15, p = rib(t), q = rib(Math.min(1.02, t + .035)), w = len * .3 * Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI * .93), n = new V3(d.x * .3, .9, d.z * .3), f = .75 + rng() * .4; for (const s of [-1, 1]) tri(p, q, p.clone().addScaledVector(side, s * w).addScaledVector(d, w * .5).add(new V3(0, -w * .45, 0)), n.clone().addScaledVector(side, s * .45).normalize(), f); } }
  const g = (a, b, c, ix) => { const x = new T.BufferGeometry(); x.setAttribute('position', new T.Float32BufferAttribute(a, 3)); x.setAttribute('normal', new T.Float32BufferAttribute(b, 3)); if (c) x.setAttribute('color', new T.Float32BufferAttribute(c, 3)); if (ix) x.setIndex(ix); return x; };
  return { wood: g(P, N, null, I), leaves: g(LP, LN, LC) };
}
let WOOD = null, LEAF = null;
function tree(parent, x, y, z, s = 1, { color = '#5C9A4A', species = 'round', rng = Math.random, lin = true } = {}) {
  const v = Math.floor(rng() * 3), key = species + v;
  const proto = () => PROTO[key] || (PROTO[key] = species === 'palm' ? palmProto(v * 13 + 3) : treeProto(species.length * 100 + v * 7 + 1, SPECIES[species]));
  const m = new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, rng() * TAU, 0)), new V3(s, s * (.92 + rng() * .18), s));
  const k = kitOf(parent, lin);
  k.add('wood-' + key, () => ({ geo: proto().wood, mat: WOOD || (WOOD = patchMaterial(new T.MeshStandardMaterial({ color: lin ? 0x3A2517 : 0x7A5236, roughness: .95 }), { kind: 'wood', scale: 1.4 })) }), m, null);
  k.add('leaf-' + key, () => ({ geo: proto().leaves, mat: LEAF || (LEAF = patchMaterial(new T.MeshStandardMaterial({ color: 0xffffff, vertexColors: true, roughness: .7, side: T.DoubleSide }), { translucent: 1, wind: .012 })) }), m, color);
}

/* ---------- 5 · shape grammar: Building → Base Floor* Cornice ; Floor → Bay+ ; Bay → Window | Balcony | Door | Shop ; Window → Frame Glass Sill (Shutter Shutter) ----------
   Every terminal symbol is one instanced box, so a whole street costs a handful of draw calls. */
const BOX = new T.BoxGeometry(1, 1, 1), ARCH = (() => { const s = new T.Shape(); s.moveTo(-.5, 0); s.absarc(0, 0, .5, Math.PI, 0, true); s.lineTo(-.5, 0); return new T.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 10 }).translate(0, 0, -.5); })();
const STYLES = {
  valencia: { bayW: 3.1, floorH: 3.4, balcony: .62, shutters: .15, arches: .25, winW: 1.25, winH: 2.0, trim: null, shutterCols: ['#3E5B4A', '#5B4636'], rail: '#23232A', doorCols: ['#5B3A26', '#2F4A3E'] },
  habana: { bayW: 3.0, floorH: 3.8, balcony: .5, shutters: .85, arches: .8, winW: 1.2, winH: 2.4, trim: '#F4EEDF', shutterCols: ['#2F7FA3', '#3E8E7E', '#F2EADC', '#C9553F'], rail: '#2B2B33', doorCols: ['#2F6B7A', '#6E4226'] },
  santiago: { bayW: 3.0, floorH: 3.3, balcony: .3, shutters: .1, arches: .1, winW: 1.5, winH: 1.7, trim: null, shutterCols: ['#5B6472'], rail: '#4A4F5E', doorCols: ['#3E3A48', '#5B3A26'] },
};
const glassMat = lin => ({ geo: BOX, cast: false, mat: (() => { const m = new T.MeshStandardMaterial({ color: 0x22304A, roughness: .08, metalness: .55, envMapIntensity: 1.6 }); if (lin) m.color.convertSRGBToLinear(); return m; })() });
const litMat = () => ({ geo: BOX, cast: false, mat: new T.MeshStandardMaterial({ color: 0x201408, emissive: 0xffa448, emissiveIntensity: 1.25, roughness: .5 }) });
const trimMat = () => ({ geo: BOX, mat: patchMaterial(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .8 }), { kind: 'stucco', scale: .5, amount: .6 }) });
const flatTrim = () => ({ geo: BOX, cast: false, mat: new T.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }) });
function facade(parent, world, W, H, { style = 'valencia', trim = '#F6EBDD', wall = '#E8C9A0', lit = 0, rng = Math.random, lin = true, shops = true, skipGround = false } = {}) {
  // `world`: Matrix4 whose origin is the middle of the wall's foot; +z points out of the wall
  const R = STYLES[style], k = kitOf(parent, lin), tr = R.trim || trim, tmp = new T.Matrix4(), I4 = new T.Quaternion();
  const put = (key, make, x, y, z, w, h, d, c) => k.add(key, make, world.clone().multiply(tmp.compose(new V3(x, y, z), I4, new V3(w, h, d))), c);
  const trimBox = (x, y, z, w, h, d, c = tr) => put('trim', trimMat, x, y, z, w, h, d, c), small = (x, y, z, w, h, d, c) => put('small', flatTrim, x, y, z, w, h, d, c);
  const glass = (x, y, w, h) => { const on = rng() < lit; put(on ? 'lit' : 'glass', on ? litMat : () => glassMat(lin), x, y, .0, w, h, .1, null); };
  const floors = Math.max(2, Math.round(H / R.floorH)), fh = H / floors, bays = Math.max(2, Math.round(W / R.bayW)), bw = W / bays, shut = rng() < R.shutters, shutC = R.shutterCols[Math.floor(rng() * R.shutterCols.length)], arches = rng() < R.arches, rhythm = Math.floor(rng() * 3);
  const Window = (x, y, w, h, top) => { glass(x, y + h / 2, w, h); trimBox(x - w / 2 - .09, y + h / 2, .07, .18, h + .2, .2); trimBox(x + w / 2 + .09, y + h / 2, .07, .18, h + .2, .2); trimBox(x, y + h + .13, .1, w + .5, .24, .3); if (top) put('arch', () => ({ geo: ARCH, mat: trimMat().mat }), x, y + h + .22, .06, w + .36, w * .5, .22, tr); small(x, y + h / 2, .07, .06, h, .05, '#EFE6D6'); small(x, y + h * .66, .07, w, .06, .05, '#EFE6D6'); if (shut) for (const s of [-1, 1]) small(x + s * (w * .5 + w * .27 + .16), y + h / 2, .1, w * .5, h, .08, shutC); };
  const Balcony = (x, y, w) => { trimBox(x, y - .1, .45, w, .18, .95); small(x, y + .95, .88, w, .07, .07, R.rail); small(x, y + .08, .88, w, .05, .05, R.rail); const n = Math.max(4, Math.round(w / .3)); for (let i = 0; i <= n; i++) small(x - w / 2 + w * i / n, y + .5, .88, .035, .9, .035, R.rail); for (const s of [-1, 1]) { small(x + s * w / 2, y + .95, .45, .06, .06, .9, R.rail); small(x + s * w / 2, y + .5, .5, .035, .9, .035, R.rail); } };
  // Base
  trimBox(0, .35, .08, W, .7, .2, wall);
  if (!skipGround) for (let b = 0; b < bays; b++) { const x = -W / 2 + bw * (b + .5), h = fh * .7;
    if (shops && rng() < .55) { put(lit ? 'lit' : 'glass', lit ? litMat : () => glassMat(lin), x, h * .5 + .2, 0, bw * .72, h * .8, .1, null); trimBox(x, h + .15, .12, bw * .9, .3, .34); const c = ['#C9553F', '#2F7F6E', '#D99A3A', '#3A5FA8'][Math.floor(rng() * 4)]; if (rng() < .6) { const m = world.clone().multiply(new T.Matrix4().compose(new V3(x, h - .1, .7), new T.Quaternion().setFromEuler(new T.Euler(.38, 0, 0)), new V3(bw * .86, .06, 1.4))); k.add('awning', () => ({ geo: BOX, mat: patchMaterial(new T.MeshStandardMaterial({ color: 0xffffff, roughness: .85, side: T.DoubleSide }), { translucent: .7 }) }), m, c); } }
    else { const dc = R.doorCols[Math.floor(rng() * R.doorCols.length)]; small(x, h * .42 + .1, .05, 1.35, h * .84, .14, dc); trimBox(x - .8, h * .45, .1, .2, h * .9, .26); trimBox(x + .8, h * .45, .1, .2, h * .9, .26); trimBox(x, h * .9 + .1, .12, 1.9, .24, .32); } }
  // Floor* : a string course, then bays in a rhythm of windows and balconies
  for (let f = 1; f < floors; f++) { const y = f * fh; trimBox(0, y, .06, W, .16, .24); const long = f === 1 && rng() < .45, hh = Math.min(R.winH, fh * .66);
    for (let b = 0; b < bays; b++) { const x = -W / 2 + bw * (b + .5), bal = long || (rhythm === 0 ? b % 2 === 0 : rhythm === 1 ? b > 0 && b < bays - 1 : true) && f < floors - 1 && R.balcony > .4 && f % 2 === 1 || rng() < R.balcony * .25; const w = Math.min(R.winW, bw * .52);
      Window(x, y + (bal ? .16 : fh * .24), w, bal ? hh : hh * .82, arches && f === floors - 1); if (bal && !long) Balcony(x, y + .1, Math.min(bw * .86, w + 1)); }
    if (long) Balcony(0, y + .1, W * .94); }
  // Cornice
  trimBox(0, H + .1, .22, W + .3, .36, .6); trimBox(0, H - .3, .1, W, .16, .3); const n = Math.round(W / .8); for (let i = 0; i <= n; i++) trimBox(-W / 2 + W * i / n, H - .1, .26, .2, .26, .34);
}
/* four façades around a box; sides: which of N,S,E,W get full detail */
function dressBox(parent, matrix, w, h, d, o = {}) {
  const f = (x, z, ry, W) => facade(parent, matrix.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, 0, z)), W, h, o);
  const s = o.sides || 'SN'; if (s.includes('S')) f(0, d / 2, 0, w); if (s.includes('N')) f(0, -d / 2, Math.PI, w); if (s.includes('E')) f(w / 2, 0, Math.PI / 2, d); if (s.includes('W')) f(-w / 2, 0, -Math.PI / 2, d);
}

/* ---------- 6 · water: refraction of what lies below, depth absorption, sky reflection, glints and caustics ---------- */
const CAUSTIC = `float sgCaustic(vec2 p, float t){ mat2 m = mat2(-.6667, -.3333, .6667, -.6667) * 1.6; float a = 1.; vec3 k = vec3(p, t * .5); for (int i = 0; i < 3; i++) { k.xy = m * k.xy + vec2(.31, -.17) * t * .3; k.z *= 1.17; vec2 f = fract(k.xy + .18 * sin(k.yx * 3.1 + k.z)) - .5; a = min(a, length(f)); } return pow(a * 1.75, 7.) * 9.; }`;
const WAVE = `vec3 sgWave(vec2 p, float t, float s){ vec2 g = vec2(0.); float a = 1., f = 1.; vec2 d = vec2(.8, .6); for (int i = 0; i < 6; i++) { float ph = dot(p, d) * f + t * (1. + f * .35); g += d * cos(ph + sin(ph * .5)) * a; a *= .72; f *= 1.63; d = mat2(.31, .95, -.95, .31) * d; } return normalize(vec3(-g.x * s, 1., -g.y * s)); }`;
function waterMaterial({ deep = '#0D3F63', shallow = '#4FB7B8', wave = .06, scale = .7, clarity = .5, foam = 0, refl = 1, crest = 0 }) {
  return new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false,
    uniforms: { tC: { value: null }, tD: { value: null }, uRes: { value: new T.Vector2() }, uInvP: { value: new T.Matrix4() }, uCamW: { value: new T.Matrix4() }, uT: time, uDeep: { value: new T.Color(deep).convertSRGBToLinear() }, uShal: { value: new T.Color(shallow).convertSRGBToLinear() }, uSky0: { value: new T.Color() }, uSky1: { value: new T.Color() }, uSunD: { value: new V3(0, 1, 0) }, uSunC: { value: new T.Color() }, uWave: { value: wave }, uScale: { value: scale }, uClar: { value: clarity }, uFoam: { value: foam }, uFogC: { value: new T.Color() }, uFog: { value: new T.Vector2(1e5, 2e5) }, uNaive: { value: 0 }, uRefl: { value: refl }, uCrest: { value: crest } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform sampler2D tC, tD; uniform vec2 uRes, uFog; uniform mat4 uInvP, uCamW; uniform float uT, uWave, uScale, uClar, uFoam, uNaive, uRefl, uCrest; uniform vec3 uDeep, uShal, uSky0, uSky1, uSunD, uSunC, uFogC;
      ${CAUSTIC}${WAVE}
      vec3 at(vec2 uv){ float z = texture2D(tD, uv).x; vec4 p = uInvP * vec4(vec3(uv, z) * 2. - 1., 1.); return (uCamW * vec4(p.xyz / p.w, 1.)).xyz; }
      void main(){ vec2 uv = gl_FragCoord.xy / uRes; vec3 V = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW);
        if (length(at(uv) - cameraPosition) < dist - .02) discard;                       // something stands in front
        float lod = exp(-dist * .012); vec3 n = sgWave(vW.xz * uScale, uT, uWave * (.35 + .65 * lod)); n = normalize(n + (sgWave(vW.zx * uScale * 3.7 + 7., uT * 1.4, uWave * .8) - vec3(0., 1., 0.)) * .5 * lod);
        vec2 off = n.xz * .55 * min(1., 9. / dist) * vec2(1., -1.) * .22; vec2 ruv = clamp(uv + off, .002, .998); vec3 b = at(ruv);
        if (length(b - cameraPosition) < dist || b.y > vW.y + .02) { ruv = uv; b = at(uv); }   // never refract what is above the surface
        float depth = min(length(b - vW), 60.); vec3 bed = texture2D(tC, ruv).rgb; if (uNaive > .5) bed = pow(bed, vec3(2.2));
        bed *= 1. + sgCaustic(b.xz * 1.1 + n.xz * .3, uT) * uSunC * .55 * exp(-depth * .5);     // light focused on the bottom
        float ab = 1. - exp(-depth * uClar); vec3 body = mix(bed * mix(vec3(1.), uShal * 1.6, min(1., depth * uClar)), mix(uShal * .5, uDeep, ab), ab);
        float fr = .02 + .98 * pow(1. - max(dot(n, V), 0.), 5.); vec3 r = reflect(-V, n); vec3 sky = mix(uSky1, uSky0, smoothstep(0., .55, abs(r.y))) * uRefl;
        vec3 c = mix(body, sky, clamp(fr, 0., .85)); vec3 h = normalize(uSunD + V); c += uSunC * (pow(max(dot(n, h), 0.), 420.) * 9. + pow(max(dot(r, uSunD), 0.), 24.) * .35);
        c += uCrest * uShal * (smoothstep(.02, .2, n.z + n.x * .4) - .25) * smoothstep(320., 30., dist);
        c += uFoam * smoothstep(.35, .0, depth) * .5; c = mix(c, uFogC, smoothstep(uFog.x, uFog.y, dist)); if (uNaive > .5) c = pow(c, vec3(1. / 2.2)); gl_FragColor = vec4(c, 1.); }` });
}

/* ---------- 7 · the renderer: scene → water → AO + shafts → bloom → grade → FXAA ---------- */
const FSV = 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const AO_VOL = `varying vec2 v; uniform sampler2D tD, tS; uniform mat4 uInvP, uCamW, uSunM; uniform vec2 uPx; uniform vec3 uSunD, uCam; uniform float uRad, uAO, uVol, uProj, uMax, uT; 
  #include <packing>
  vec3 vp(vec2 uv){ float z = texture2D(tD, uv).x; vec4 p = uInvP * vec4(vec3(uv, z) * 2. - 1., 1.); return p.xyz / p.w; }
  float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
  float hash(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
  void main(){ vec3 p = vp(v); float z = -p.z, ao = 1., vol = 0., j = ign(gl_FragCoord.xy);
    if (uAO > 0. && z < uMax * 1.5) { vec3 l = p - vp(v - vec2(uPx.x, 0.)), r = vp(v + vec2(uPx.x, 0.)) - p, d = p - vp(v - vec2(0., uPx.y)), u = vp(v + vec2(0., uPx.y)) - p; vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
      float R = min(uRad * uProj / z, .12), o = 0.; for (int i = 0; i < 12; i++) { float a = float(i) * 2.399963 + j * 6.2832, q = sqrt((float(i) + .5) / 12.) * R; vec3 s = vp(v + vec2(cos(a) * uPx.x / uPx.y, sin(a)) * q) - p; float dd = dot(s, s); o += max(0., dot(n, s) - .012 * z * .1 - .02) / (dd + .02 + .02 * uRad) * smoothstep(uRad * uRad * 2., 0., dd); }
      ao = clamp(1. - o * uAO * uRad * .3, 0., 1.); ao = mix(ao, 1., smoothstep(uMax * .8, uMax * 1.5, z)); }
    if (uVol > 0.) { vec3 w = (uCamW * vec4(p, 1.)).xyz, dir = w - uCam; float L = min(length(dir), uMax); dir = normalize(dir); float st = L / 18., s = 0.;
      for (int i = 0; i < 18; i++) { vec3 q = uCam + dir * (float(i) + j) * st; vec4 c = uSunM * vec4(q, 1.); c.xyz /= c.w; float lit = 1.; if (c.x > 0. && c.x < 1. && c.y > 0. && c.y < 1. && c.z < 1.) lit = step(c.z - .002, unpackRGBAToDepth(texture2D(tS, c.xy))); s += lit * exp(-max(q.y, 0.) * .045) * (.55 + .9 * noise(q * .16 + vec3(uT * .12, 0., uT * .07))); }
      float mu = dot(dir, uSunD), g = .62; vol = s * st * uVol * (.10 + .5 * (1. - g * g) / pow(1. + g * g - 2. * g * mu, 1.5)) * .0016; }
    gl_FragColor = vec4(ao, vol, min(z, 9999.), 1.); }`;
const BLUR = `varying vec2 v; uniform sampler2D t; uniform vec2 uD; void main(){ vec4 c = texture2D(t, v); float w = 1.; vec2 s = c.xy; for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec4 q = texture2D(t, v + uD * float(i)); float k = exp(-float(i * i) * .12) * step(abs(q.z - c.z), .04 * c.z + .15); s += q.xy * k; w += k; } gl_FragColor = vec4(s / w, c.z, 1.); }`;
const BRIGHT = `varying vec2 v; uniform sampler2D t; uniform vec2 uD; uniform float uTh, uNaive; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec3 q = min(texture2D(t, v + uD * (vec2(mod(float(i), 2.), floor(float(i) / 2.)) * 2. - 1.)).rgb, vec3(6.)); if (uNaive > .5) q = pow(max(q, 0.), vec3(2.2)); float l = max(q.r, max(q.g, q.b)); c += q * smoothstep(uTh, uTh + .7, l); } gl_FragColor = vec4(c * .25, 1.); }`;
const GAUSS = `varying vec2 v; uniform sampler2D t; uniform vec2 uD; void main(){ vec3 c = texture2D(t, v).rgb * .227; c += (texture2D(t, v + uD * 1.385).rgb + texture2D(t, v - uD * 1.385).rgb) * .316; c += (texture2D(t, v + uD * 3.231).rgb + texture2D(t, v - uD * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.); }`;
const NL = 8, NW = 2;
const FINAL = `varying vec2 v; uniform sampler2D tC, tF, tB1, tB2, tD; uniform mat4 uInvP, uCamW; uniform vec3 uSunC, uCam, uTintS, uTintH; uniform vec4 uLP[${NL}]; uniform vec3 uLC[${NL}]; uniform vec4 uWP[${NW}], uWQ[${NW}]; uniform float uNaive, uExp, uBloom, uVig, uT, uSat, uCaus, uMax, uOn; uniform int uNL;
  ${CAUSTIC}
  vec3 tone(vec3 x){ x *= uExp; vec3 a = clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); return a; }
  void main(){ vec3 c = max(texture2D(tC, v).rgb, 0.); if (uNaive > .5) c = pow(c, vec3(2.2)); vec4 f = texture2D(tF, v);
    float z = texture2D(tD, v).x; vec4 p4 = uInvP * vec4(vec3(v, z) * 2. - 1., 1.); vec3 w = (uCamW * vec4(p4.xyz / p4.w, 1.)).xyz, dir = normalize(w - uCam); float L = min(length(w - uCam), uMax * 4.);
    float lum = dot(c, vec3(.299, .587, .114)); if (uOn > .5) { float k = mix(f.x, 1., smoothstep(.55, 1.6, lum)); c *= mix(vec3(k), vec3(1.), vec3(.10, .05, 0.) * (1. - k)); }        // occlusion mostly removes ambient light, and leaves it a little warm
    for (int i = 0; i < ${NW}; i++) if (uWP[i].w > 0. && z < 1.) { vec3 d = abs(w - uWP[i].xyz) - vec3(uWQ[i].x, 0., uWQ[i].z); float out2 = length(max(vec2(d.x, d.z), 0.)), up = w.y - uWP[i].y; if (up > .03) c += c * uSunC * sgCaustic(vec2(w.x + w.y * .6, w.z - w.y * .8) * uWQ[i].w, uT) * uCaus * exp(-out2 / uWP[i].w * 3. - up / uWP[i].w * 2.); }
    if (uOn > .5) c += uSunC * f.y;
    for (int i = 0; i < ${NL}; i++) { if (i >= uNL) break; vec3 q = uCam - uLP[i].xyz; float b = dot(dir, q), cc = dot(q, q), s = 1. / sqrt(max(cc - b * b, .004)); c += uLC[i] * s * (atan((L + b) * s) - atan(b * s)) * uLP[i].w; }                                  // closed-form scattering around each lamp
    c += (texture2D(tB1, v).rgb * .6 + texture2D(tB2, v).rgb * .75) * uBloom;
    c = tone(c); float l2 = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l2), c, uSat); c = mix(c * uTintS, c * uTintH, smoothstep(.12, .75, l2));
    vec2 e = v - .5; c *= 1. - uVig * smoothstep(.22, .95, dot(e, e) * 2.4); c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
    c += (fract(sin(dot(gl_FragCoord.xy + fract(uT) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .012; gl_FragColor = vec4(c, dot(c, vec3(.299, .587, .114))); }`;
const FXAA = `varying vec2 v; uniform sampler2D t; uniform vec2 uPx; void main(){ vec4 m = texture2D(t, v); float a = texture2D(t, v + vec2(-1., -1.) * uPx).a, b = texture2D(t, v + vec2(1., -1.) * uPx).a, c = texture2D(t, v + vec2(-1., 1.) * uPx).a, d = texture2D(t, v + uPx).a; float lo = min(m.a, min(min(a, b), min(c, d))), hi = max(m.a, max(max(a, b), max(c, d)));
  if (hi - lo < max(.04, hi * .1)) { gl_FragColor = vec4(m.rgb, 1.); return; } vec2 g = vec2(-((a + b) - (c + d)), (a + c) - (b + d)); float r = 1. / (min(abs(g.x), abs(g.y)) + max((a + b + c + d) * .03125, .0078)); g = clamp(g * r, -8., 8.) * uPx; vec3 A = .5 * (texture2D(t, v - g * .1667).rgb + texture2D(t, v + g * .1667).rgb), B = A * .5 + .25 * (texture2D(t, v - g * .5).rgb + texture2D(t, v + g * .5).rgb); float lb = dot(B, vec3(.299, .587, .114)); gl_FragColor = vec4(lb < lo || lb > hi ? A : B, 1.); }`;

function create(o) {
  const { renderer, scene, camera, sun } = o, naive = !!o.naive, gl2 = renderer.capabilities.isWebGL2;
  const cfg = Object.assign({ ao: 1.1, aoRadius: 1.6, vol: 1, volMax: 120, exposure: 1, bloom: .55, threshold: .95, vignette: .32, sat: 1.06, caustics: .35, tintS: '#EEF0FF', tintH: '#FFF9EE', env: .45, autoPBR: true }, o.cfg || {});
  let tier = PARAM === 'off' || !gl2 ? 0 : PARAM === 'low' ? 1 : PARAM === 'high' ? 3 : 2, locked = !!PARAM;
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.Camera(); quad.frustumCulled = false; qs.add(quad);
  const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: FSV, fragmentShader: fs, uniforms: Object.assign({}, ...Object.entries(u).map(([k, v]) => ({ [k]: v && v.isShared ? v.ref : { value: v } }))), depthTest: false, depthWrite: false });
  const invP = { value: null }, camW = { value: null }, camP = { value: new V3() }, sunD = { value: new V3() }, sunC = { value: new T.Color() }, sh = r => ({ isShared: true, ref: r });
  const mAO = mk(AO_VOL, { tD: null, tS: null, uInvP: sh(invP), uCamW: sh(camW), uSunM: new T.Matrix4(), uPx: new T.Vector2(), uSunD: sh(sunD), uCam: sh(camP), uRad: 1, uAO: 1, uVol: 1, uProj: 1, uMax: 100, uT: sh(time) });
  const mBlur = mk(BLUR, { t: null, uD: new T.Vector2() }), mBr = mk(BRIGHT, { t: null, uD: new T.Vector2(), uTh: 1, uNaive: naive ? 1 : 0 }), mG = mk(GAUSS, { t: null, uD: new T.Vector2() });
  const v4s = n => Array.from({ length: n }, () => new T.Vector4()), v3s = n => Array.from({ length: n }, () => new V3());
  const mF = mk(FINAL, { tC: null, tF: null, tB1: null, tB2: null, tD: null, uInvP: sh(invP), uCamW: sh(camW), uSunC: sh(sunC), uCam: sh(camP), uTintS: new T.Color(), uTintH: new T.Color(), uLP: v4s(NL), uLC: v3s(NL), uWP: v4s(NW), uWQ: v4s(NW), uNaive: naive ? 1 : 0, uExp: 1, uBloom: 1, uVig: .3, uT: sh(time), uSat: 1, uCaus: 1, uMax: 100, uOn: 1, uNL: 0 });
  const mFx = mk(FXAA, { t: null, uPx: new T.Vector2() }), mCopy = mk('varying vec2 v; uniform sampler2D t; void main(){ gl_FragColor = texture2D(t, v); }', { t: null });
  let RTs = null, size = new T.Vector2(), scale = 1;
  const rt = (w, h, type = T.HalfFloatType, depth) => { const r = new T.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !!depth }); r.texture.generateMipmaps = false; if (depth) { r.depthTexture = new T.DepthTexture(w | 0, h | 0, T.UnsignedIntType); } return r; };
  function targets() {
    const s = renderer.getDrawingBufferSize(new T.Vector2()), w = Math.max(2, Math.round(s.x * scale)), h = Math.max(2, Math.round(s.y * scale));
    if (RTs && size.x === w && size.y === h) return RTs;
    if (RTs) Object.values(RTs).forEach(r => { r.depthTexture && r.depthTexture.dispose(); r.dispose(); });
    size.set(w, h); return (RTs = { a: rt(w, h, T.HalfFloatType, true), b: rt(w, h), f1: rt(w / 2, h / 2), f2: rt(w / 2, h / 2), b1: rt(w / 4, h / 4), b1b: rt(w / 4, h / 4), b2: rt(w / 16, h / 16), b2b: rt(w / 16, h / 16), l: rt(w, h, T.UnsignedByteType) });
  }
  const pass = (m, to) => { quad.material = m; renderer.setRenderTarget(to); renderer.render(qs, qc); };

  /* ---- environment light from the sky, so metal, glass and paint have something to reflect ---- */
  let envBg = null; const pm = gl2 && tier ? new T.PMREMGenerator(renderer) : null, envs = new Map(), sky0 = new T.Color(), sky1 = new T.Color(), hemis = [];
  function syncEnv() {
    const bg = scene.background; if (bg === envBg) return; envBg = bg; if (!bg) return;
    let e = envs.get(bg);
    if (!e) {
      const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d');
      if (bg.isTexture && bg.image) { g.drawImage(bg.image, 0, 0, bg.image.width, bg.image.height, 0, 0, 64, 17); } else { g.fillStyle = '#' + (bg.getHexString ? bg.getHexString() : '334'); g.fillRect(0, 0, 64, 32); }
      const px = y => { const d = g.getImageData(8, y, 1, 1).data; return new T.Color(d[0] / 255, d[1] / 255, d[2] / 255).convertSRGBToLinear(); };
      g.fillStyle = cfg.ground || '#6a5648'; g.fillRect(0, 17, 64, 15); const zen = px(3), hor = px(15);
      const t = new T.CanvasTexture(c); t.mapping = T.EquirectangularReflectionMapping; if (!naive) t.encoding = T.sRGBEncoding;
      e = { zen, hor, env: pm ? pm.fromEquirectangular(t).texture : null }; envs.set(bg, e);
    }
    sky0.copy(e.zen); sky1.copy(e.hor); if (e.env && cfg.env) scene.environment = e.env;
  }

  /* ---- look after new objects as the game adds them ---- */
  const seen = new WeakSet(), late = [], waters = [], lamps = []; let n = 0; const box3 = new T.Box3(), sz = new V3(), variants = new Map();
  const matOf = (mesh, m) => {
    if (!m || !m.isMeshStandardMaterial) return m;
    if (cfg.env && m.envMapIntensity === 1) m.envMapIntensity = cfg.env;
    if (m.userData.sg || mesh.isSkinnedMesh || mesh.userData.sgKit || m.transparent || !cfg.autoPBR) return m;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox(); mesh.geometry.boundingBox.getSize(sz); sz.multiply(mesh.getWorldScale(new V3()));
    const s = [Math.abs(sz.x), Math.abs(sz.y), Math.abs(sz.z)].sort((a, b) => b - a), big = cfg.big || 3; if (mesh.isInstancedMesh || s[1] < big || m.metalness > .3) return m;
    const kind = cfg.kind ? cfg.kind(mesh, m, s) : s[2] < .4 && s[0] > 20 ? 'asphalt' : 'stucco'; if (!kind) return m;
    const opt = { kind, scale: cfg.detailScale || (kind === 'stone' ? .5 : .3), amount: cfg.detail || .8 };
    if (!cfg.shared || (cfg.inPlace || []).includes(m)) return patchMaterial(m, opt);
    const k = m.uuid + kind; if (!variants.has(k)) { const c = m.clone(); c.userData = {}; if (m.map) c.map = m.map; variants.set(k, patchMaterial(c, opt)); } return variants.get(k);
  };
  function adopt() {
    flushKits();
    scene.traverse(ob => { if (seen.has(ob)) return; seen.add(ob);
      if (ob.isHemisphereLight || ob.isAmbientLight) hemis.push(ob);
      if (ob.isMesh && ob.material) ob.material = Array.isArray(ob.material) ? ob.material.map(m => matOf(ob, m)) : matOf(ob, ob.material);
      if (ob.isSprite && ob.material.depthTest === false) late.push(ob); });
  }
  const shown = ob => { for (let p = ob; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; };

  function addWater(mesh, w = {}) { mesh.material = waterMaterial(w); mesh.castShadow = mesh.receiveShadow = false; mesh.visible = false; mesh.userData.sgWater = Object.assign({ reach: 5, scale: .55, caustics: true }, w); mesh.userData.on = true; seen.add(mesh); waters.push(mesh); return mesh; }
  const addLamp = (obj, color = '#FFC98A', power = .05) => { const l = { obj, color: new T.Color(color).convertSRGBToLinear(), power, on: 1 }; lamps.push(l); return l; };

  let last = performance.now(), slow = 0, fast = 0, frames = 0;
  function govern() { // settle on what this computer can do: 3 full, 2 normal, 1 light, 0 plain
    const now = performance.now(), dt = now - last; last = now; if (locked || document.hidden || dt > 400 || ++frames < 40) return;
    if (dt > 30) { slow++; fast = 0; } else { slow = Math.max(0, slow - .6); if (dt < 17.6) fast++; }
    if (slow > 45) { slow = 0; frames = 0; if (scale > .72) scale -= .15; else if (tier > 0) { tier--; if (tier === 1) scale = .85; } }
  }
  function render(dt) {
    time.value = performance.now() / 1000 % 3600; if (n++ % 20 === 0) adopt(); govern(); G.tier = tier; G.scale = scale;
    if (!tier) { waters.forEach(w => { w.visible = w.userData.on; }); if (waters.length) plainWater(); renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
    syncEnv(); const R = targets(), late2 = late.filter(s => s.visible), W = waters.filter(w => w.userData.on && w.parent && shown(w.parent)), bg = scene.background, auto = renderer.shadowMap.autoUpdate;
    late2.forEach(s => s.visible = false); waters.forEach(w => w.visible = false);
    renderer.setRenderTarget(R.a); renderer.render(scene, camera);
    invP.value = camera.projectionMatrixInverse; camW.value = camera.matrixWorld; camP.value.setFromMatrixPosition(camera.matrixWorld);
    sunD.value.copy(sun.position).sub(sun.target.position).normalize(); sunC.value.copy(sun.color).multiplyScalar(sun.intensity); if (naive) sunC.value.convertSRGBToLinear();
    let col = R.a;
    if (W.length || late2.length) {   // water and always-on-top sprites go over a copy, so they can read what is behind them
      mCopy.uniforms.t.value = R.a.texture; pass(mCopy, R.b); col = R.b; const ac = renderer.autoClear; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; scene.background = null;
      const kids = scene.children, holder = render.holder || (render.holder = new T.Scene());
      W.forEach(w => { const u = w.material.uniforms; u.tC.value = R.a.texture; u.tD.value = R.a.depthTexture; u.uRes.value.copy(size); u.uInvP.value = invP.value; u.uCamW.value = camW.value; u.uSunD.value = sunD.value; u.uSunC.value = sunC.value; u.uSky0.value = sky0; u.uSky1.value = sky1; u.uNaive.value = naive ? 1 : 0; if (scene.fog) { u.uFogC.value.copy(scene.fog.color); if (naive) u.uFogC.value.convertSRGBToLinear(); u.uFog.value.set(scene.fog.near, scene.fog.far); }
        const p = w.parent, i = p.children.indexOf(w); w.updateWorldMatrix(true, false); const auto2 = w.matrixAutoUpdate, mw = w.matrixWorld.clone(); p.children.splice(i, 1); holder.children = [w]; w.parent = holder; w.matrixAutoUpdate = false; const ml = w.matrix.clone(); w.matrix.copy(mw); w.visible = true; renderer.setRenderTarget(col); renderer.render(holder, camera); w.visible = false; w.matrix.copy(ml); w.matrixAutoUpdate = auto2; w.parent = p; p.children.splice(i, 0, w); });
      if (late2.length) { const ls = late2.filter(s => shown(s.parent)); holder.children = ls.map(s => { s.visible = true; s.updateWorldMatrix(true, false); return s; }); holder.autoUpdate = false; renderer.setRenderTarget(col); renderer.render(holder, camera); holder.autoUpdate = true; holder.children = []; late2.forEach(s => s.visible = true); }
      renderer.autoClear = ac; renderer.shadowMap.autoUpdate = auto; scene.background = bg; void kids;
    }
    const full = tier >= 2, u = mAO.uniforms;
    if (full) {
      u.tD.value = R.a.depthTexture; u.uPx.value.set(1 / size.x, 1 / size.y); u.uRad.value = cfg.aoRadius; u.uAO.value = cfg.ao; u.uProj.value = camera.projectionMatrix.elements[5] * .5; u.uMax.value = cfg.volMax;
      const sm = sun.shadow && sun.shadow.map; u.uVol.value = sm ? cfg.vol : 0; u.tS.value = sm ? sm.texture : null; if (sm) u.uSunM.value.copy(sun.shadow.matrix);
      pass(mAO, R.f1); mBlur.uniforms.t.value = R.f1.texture; mBlur.uniforms.uD.value.set(2 / size.x, 0); pass(mBlur, R.f2); mBlur.uniforms.t.value = R.f2.texture; mBlur.uniforms.uD.value.set(0, 2 / size.y); pass(mBlur, R.f1);
    }
    mBr.uniforms.t.value = col.texture; mBr.uniforms.uTh.value = cfg.threshold; mBr.uniforms.uD.value.set(1 / size.x, 1 / size.y); pass(mBr, R.b1);
    const g2 = (s, d, w, h) => { mG.uniforms.t.value = s.texture; mG.uniforms.uD.value.set(1 / w, 0); pass(mG, d); mG.uniforms.t.value = d.texture; mG.uniforms.uD.value.set(0, 1 / h); pass(mG, s); };
    g2(R.b1, R.b1b, size.x / 4, size.y / 4); mCopy.uniforms.t.value = R.b1.texture; pass(mCopy, R.b2); g2(R.b2, R.b2b, size.x / 16, size.y / 16);
    const f = mF.uniforms; f.tC.value = col.texture; f.tF.value = R.f1.texture; f.tB1.value = R.b1.texture; f.tB2.value = R.b2.texture; f.tD.value = R.a.depthTexture; f.uExp.value = cfg.exposure; f.uBloom.value = cfg.bloom; f.uVig.value = cfg.vignette; f.uSat.value = cfg.sat; f.uCaus.value = cfg.caustics; f.uMax.value = cfg.volMax; f.uOn.value = full ? 1 : 0; f.uTintS.value.set(cfg.tintS).convertSRGBToLinear(); f.uTintH.value.set(cfg.tintH).convertSRGBToLinear();
    const LS = lamps.filter(l => l.on > 0 && l.obj.parent && shown(l.obj)).map(l => { const p = l.obj.getWorldPosition(new V3()); return { l, p, d: p.distanceTo(camP.value) }; }).sort((a, b) => a.d - b.d).slice(0, NL);
    f.uNL.value = LS.length; LS.forEach(({ l, p }, i) => { f.uLP.value[i].set(p.x, p.y, p.z, l.power * l.on); f.uLC.value[i].set(l.color.r, l.color.g, l.color.b); });
    for (let i = 0; i < NW; i++) { const w = W.filter(x => x.userData.sgWater.caustics)[i]; if (!w) { f.uWP.value[i].w = 0; continue; } const p = w.getWorldPosition(new V3()), s = w.userData.sgWater; f.uWP.value[i].set(p.x, p.y, p.z, s.reach); f.uWQ.value[i].set((s.half || [2, 2])[0], 0, (s.half || [2, 2])[1], s.scale); }
    pass(mF, R.l); mFx.uniforms.t.value = R.l.texture; mFx.uniforms.uPx.value.set(1 / size.x, 1 / size.y); pass(mFx, null);
  }
  const plainMat = new Map(); function plainWater() { waters.forEach(w => { if (!plainMat.has(w)) { plainMat.set(w, 1); w.material = new T.MeshStandardMaterial({ color: 0x2B7FB0, roughness: .2, transparent: true, opacity: .85 }); } }); }
  const G = { render, cfg, addWater, addLamp, tree: (p, x, y, z, s, t) => tree(p, x, y, z, s, Object.assign({ lin: !naive }, t)), facade: (p, m, w, h, t) => facade(p, m, w, h, Object.assign({ lin: !naive }, t)), dressBox: (p, m, w, h, d, t) => dressBox(p, m, w, h, d, Object.assign({ lin: !naive }, t)), patch: patchMaterial, tier, scale, setTier(t) { tier = t; locked = true; }, hemis };
  window.__gfx = G; return G;
}
window.SGFX3 = { create, patchMaterial, colonize, treeProto, detail };
};
window.__sgfx3();   // a page that loads three.js later calls this again itself
