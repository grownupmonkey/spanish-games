/* =====================================================================
   THE CITY AND THE DRIVE (three.js r128)
   A simplified downtown grid (5 × 5 corners, real street names, not a real map),
   a semi-automatic car (the student signals, brakes and sets the speed),
   the examiner's spoken route, faults, the parking manoeuvre and the crash on the way back.
   ===================================================================== */
const rnd = (a, b) => a + Math.random() * (b - a);
const B = 44, RW = 12, LANE = 3, GN = 5, CENTER = { i: 2, j: 2 };
const R_NODE = 9.5, R_ROUND = 15, RING = 10.5;
const V50 = 8, V30 = 4.8, KMH = 50 / V50;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const dirKey = (d) => Object.keys(DIRS).find(k => DIRS[k][0] === d[0] && DIRS[k][1] === d[1]);
const rightOf = d => [-d[1], d[0]], leftOf = d => [d[1], -d[0]];
const nodePos = n => V3(n.i * B, 0, -n.j * B);
const stepNode = (n, d) => ({ i: n.i + d[0], j: n.j - d[1] });
const inGrid = n => n.i >= 0 && n.j >= 0 && n.i < GN && n.j < GN;
const isCenter = n => n.i === CENTER.i && n.j === CENTER.j;
const nKey = n => `${n.i},${n.j}`;
const segKey = (a, b) => `${nKey(a)}>${nKey(b)}`;
const vd = d => V3(d[0], 0, d[1]);
const turnTo = (d, a) => a === 'L' ? leftOf(d) : a === 'R' ? rightOf(d) : d;
const streetAlong = (n, d) => d[0] !== 0 ? STREETS_EW[n.j] : STREETS_NS[n.i];
const streetAcross = (n, d) => d[0] !== 0 ? STREETS_NS[n.i] : STREETS_EW[n.j];
const enStreet = s => /^la /.test(s) ? s : s;   // "en la Alameda", "en Teatinos"

/* ---------- renderer ---------- */
const view = $id('view3d');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
$id('sceneHost').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xE8D2C2, 120, 420);
const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 1200);
const hemi = new THREE.HemisphereLight(0xD6E6FF, 0xA88466, .72); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xFFE2B8, 1.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 260 }); sun.shadow.bias = -.0005;
scene.add(sun, sun.target);
const GFX = SGFX3.create({ renderer, scene, camera, sun, cfg: { env: .45, shared: true, vol: .22, volMax: 160, exposure: .95, bloom: .3, threshold: 1.1, ao: 1.1, aoRadius: 1.5, vignette: .3, tintS: '#E9EEFF', tintH: '#FFF6E8' } });
hemi.intensity *= .8;
function resize() { const w = view.clientWidth || 800, h = view.clientHeight || 500; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
window.addEventListener('resize', resize); setTimeout(resize, 0);

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }
const MAT = {};
const M = (color, o = {}) => { const k = color + JSON.stringify(o); if (MAT[k]) return MAT[k]; const m = new THREE.MeshStandardMaterial(Object.assign({ color, roughness: .82, metalness: 0 }, o)); m.color.convertSRGBToLinear(); return (MAT[k] = m); };
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene, shadow = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/* ---------- sky and looks ---------- */
const skyTex = k => canvasTex(512, 512, (g, w, h) => {
  const stops = k === 'rain' ? [['#6E7A8C', 0], ['#9AA6B6', .6], ['#C3C6CC', 1]] : [['#4E7FC8', 0], ['#9EC3EC', .5], ['#F2D2B0', .86], ['#F7C493', 1]];
  const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([c, s]) => gr.addColorStop(s, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
});
const SKY = { sun: skyTex('sun'), rain: skyTex('rain') };
let WEATHER = 'sun';
function setWeather(w) {
  WEATHER = w; scene.background = SKY[w];
  if (w === 'rain') { scene.fog.color.set(0xB8BEC8).convertSRGBToLinear(); scene.fog.near = 60; scene.fog.far = 300; hemi.intensity = .62; sun.intensity = .5; Object.assign(GFX.cfg, { vol: .12, vignette: .42, tintH: '#F2F6FF', sat: .95 }); ROAD_MAT.roughness = .35; ROAD_MAT.metalness = .1; }
  else { scene.fog.color.set(0xE8D2C2).convertSRGBToLinear(); scene.fog.near = 120; scene.fog.far = 420; hemi.intensity = .58; sun.intensity = 1.3; Object.assign(GFX.cfg, { vol: .22, vignette: .3, tintH: '#FFF6E8', sat: 1.06 }); ROAD_MAT.roughness = .92; ROAD_MAT.metalness = 0; }
  rain.visible = w === 'rain';
}

/* ---------- the city (built once) ---------- */
const ROAD_MAT = new THREE.MeshStandardMaterial({ color: 0x3B3D48, roughness: .92 }); ROAD_MAT.color.convertSRGBToLinear(); GFX.patch(ROAD_MAT, { kind: 'asphalt', scale: .45, amount: .7 });
const city = new THREE.Group(); scene.add(city);
mesh(new THREE.PlaneGeometry(1600, 1600).rotateX(-Math.PI / 2), M('#8C8F86'), 88, -.05, -88, city, false);
const lo = -B, hi = (GN - 1) * B + B;
for (let j = 0; j < GN; j++) mesh(box(hi - lo + RW, .1, RW), ROAD_MAT, (lo + hi) / 2, 0, -j * B, city, false);
for (let i = 0; i < GN; i++) mesh(box(RW, .1, hi - lo + RW), ROAD_MAT, i * B, .01, -(lo + hi) / 2, city, false);
const lineMat = M('#F4F1E6'), yelMat = M('#F2C14E');
for (let j = 0; j < GN; j++) for (let x = lo; x < hi; x += 6) { if ([...Array(GN).keys()].some(i => Math.abs(x + 1.5 - i * B) < RW / 2 + 3)) continue; mesh(box(3, .02, .22), j === 0 ? yelMat : lineMat, x + 1.5, .07, -j * B, city, false); }
for (let i = 0; i < GN; i++) for (let z = lo; z < hi; z += 6) { if ([...Array(GN).keys()].some(j => Math.abs(z + 1.5 - j * B) < RW / 2 + 3)) continue; mesh(box(.22, .02, 3), lineMat, i * B, .07, -(z + 1.5), city, false); }
/* crosswalks and stop lines at every regular corner */
for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) {
  if (isCenter({ i, j })) continue;
  const c = nodePos({ i, j });
  for (const k of ['N', 'E', 'S', 'W']) {
    const d = DIRS[k], dv = vd(d), rv = vd(rightOf(d));
    for (let t = -4.5; t <= 4.5; t += 1.5) { const p = c.clone().addScaledVector(dv, -(RW / 2 + 1.4)).addScaledVector(rv, t); const m = mesh(box(d[0] ? 2.2 : .9, .02, d[0] ? .9 : 2.2), lineMat, p.x, .075, p.z, city, false); }
    const sl = c.clone().addScaledVector(dv, -(R_NODE - .2)).addScaledVector(rv, LANE); mesh(box(d[0] ? .4 : 5.2, .02, d[0] ? 5.2 : .4), lineMat, sl.x, .076, sl.z, city, false);
  }
}
/* the roundabout in the middle (Plaza) */
{ const c = nodePos(CENTER);
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.5, 15.5, 48).rotateX(-Math.PI / 2), ROAD_MAT); ring.position.set(c.x, .03, c.z); ring.receiveShadow = true; city.add(ring);
  mesh(new THREE.CylinderGeometry(6.5, 6.8, .5, 40), M('#C9C2B2'), c.x, .25, c.z, city);
  mesh(new THREE.CylinderGeometry(6, 6, .55, 40), M('#5E9A4E'), c.x, .3, c.z, city);
  // the fountain: refractive water with caustics on the bottom and on the monument
  mesh(new THREE.CylinderGeometry(3.3, 3.4, .8, 40, 1, true), M('#D8D0BE', { side: 2 }), c.x, .75, c.z, city); mesh(new THREE.TorusGeometry(3.32, .14, 8, 40).rotateX(Math.PI / 2), M('#E6DECC'), c.x, 1.15, c.z, city); mesh(new THREE.CylinderGeometry(3.3, 3.3, .04, 40), M('#8FC3C6'), c.x, .6, c.z, city, false);
  GFX.addWater(mesh(new THREE.CircleGeometry(3.28, 40).rotateX(-Math.PI / 2), M('#4FA3C0'), c.x, 1.02, c.z, city, false), { deep: '#1D6A86', shallow: '#7FD6D8', wave: .10, scale: 1.6, clarity: .5, half: [2.3, 2.3], reach: 4, scale2: .6 });
  mesh(new THREE.CylinderGeometry(1.1, 1.4, 5, 12), M('#D8D0BE'), c.x, 2.8, c.z, city);
  mesh(new THREE.SphereGeometry(1.2, 16, 12), M('#B8893E', { metalness: .5, roughness: .4 }), c.x, 6.1, c.z, city);
  for (let a = 0; a < 6; a++) GFX.tree(city, c.x + Math.cos(a * 1.047) * 4.8, .55, c.z + Math.sin(a * 1.047) * 4.8, .75, { species: 'orange', color: '#4F8A3F' });
}
/* sidewalks and buildings */
const FACADES = ['#E6D3B3', '#D9B98F', '#EFE5D2', '#C9A27E', '#B8C2C9', '#E2C9A6', '#D7CFC4', '#A9B4BE', '#E8D9C0'];
const winTex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); for (let y = 10; y < h; y += 32) for (let x = 10; x < w; x += 30) { g.fillStyle = 'rgba(40,52,74,.78)'; g.fillRect(x, y, 18, 20); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 2, y + 2, 6, 6); } });
winTex.wrapS = winTex.wrapT = THREE.RepeatWrapping;
const CORNER = {};   // corner buildings, keyed by world quadrant
for (let bi = -1; bi < GN; bi++) for (let bj = -1; bj < GN; bj++) {
  const x0 = bi * B + RW / 2, x1 = (bi + 1) * B - RW / 2, z0 = -bj * B - RW / 2, z1 = -(bj + 1) * B + RW / 2;
  mesh(box(x1 - x0, .28, z0 - z1), M('#C8C3B8'), (x0 + x1) / 2, .14, (z0 + z1) / 2, city, false);
  const blockG = new THREE.Group(); city.add(blockG);
  const inset = 2.6, gx0 = x0 + inset, gx1 = x1 - inset, gz0 = z0 - inset, gz1 = z1 + inset, mx = (gx0 + gx1) / 2, mz = (gz0 + gz1) / 2;
  for (const [ax, bx] of [[gx0, mx - .6], [mx + .6, gx1]]) for (const [az, bz] of [[gz0, mz + .6], [mz - .6, gz1]]) {
    const w = bx - ax, d = az - bz, h = rnd(9, bi === 1 && bj === 1 ? 34 : 24), col = FACADES[Math.floor(Math.random() * FACADES.length)];
    const b = mesh(box(w, h, d), M(col, { roughness: .86, side: 0 }), (ax + bx) / 2, h / 2 + .28, (az + bz) / 2, city);
    // façades from the shape grammar on the two street sides; one instanced batch per city block, so blocks behind the camera cost nothing
    GFX.dressBox(blockG, new THREE.Matrix4().makeTranslation((ax + bx) / 2, .28, (az + bz) / 2), w, h, d, { style: 'santiago', trim: '#EFE8DA', wall: '#8E8A82', sides: (ax === gx0 ? 'W' : 'E') + (az === gz0 ? 'S' : 'N') });
    mesh(box(w + .4, .5, d + .4), M('#8E8A82'), b.position.x, h + .5, b.position.z, city);
    CORNER[`${Math.round((ax + bx) / 2)},${Math.round((az + bz) / 2)}`] = b;
  }
  for (let k = 0; k < 4; k++) { const tx = x0 + 1.2 + Math.random() * (x1 - x0 - 2.4), tz = Math.random() < .5 ? z0 - 1.2 : z1 + 1.2; tree(tx, tz, city); }
}
function tree(x, z, parent) { if (GFX) return GFX.tree(parent, x, .28, z, rnd(1.15, 1.6), { species: ['round', 'tall', 'wide'][Math.floor(Math.random() * 3)], color: ['#5C9A4A', '#6BA653', '#4F8A45', '#86A648'][Math.floor(Math.random() * 4)] }); mesh(new THREE.CylinderGeometry(.18, .24, 2.2, 7), M('#6B4B32'), x, 1.4, z, parent); mesh(new THREE.SphereGeometry(1.5, 10, 8), M('#4F8A45'), x, 3.4, z, parent); mesh(new THREE.SphereGeometry(1.05, 10, 8), M('#64A257'), x - .4, 3.9, z + .3, parent); }
/* the Andes to the east, with snow */
{ const g = new THREE.Group();
  for (let k = 0; k < 16; k++) { const h = rnd(90, 170), r = rnd(70, 120), x = 500 + rnd(-30, 80), z = -460 + k * 62 + rnd(-20, 20);
    mesh(new THREE.ConeGeometry(r, h, 6), M('#7E86A2', { flatShading: true }), x, h / 2 - 8, z, g, false);
    mesh(new THREE.ConeGeometry(r * .42, h * .42, 6), M('#F4F2F6', { flatShading: true }), x, h - h * .21 - 8, z, g, false); }
  scene.add(g); }
/* street-name plates on every corner (two per corner) */
const plateTex = {};
const plateFor = name => plateTex[name] || (plateTex[name] = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#1E4FA8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8); g.fillStyle = '#fff'; g.font = 'bold 30px Manrope, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name.replace(/^la /, '').toUpperCase(), w / 2, h / 2 + 2); }));
const plateGeo = new THREE.PlaneGeometry(2.2, .55);
function plate(name, x, y, z, yaw) { const m = new THREE.MeshBasicMaterial({ map: plateFor(name) }); for (const k of [0, Math.PI]) { const p = new THREE.Mesh(plateGeo, m); p.position.set(x, y, z); p.rotation.y = yaw + k; city.add(p); } }
for (let i = 0; i < GN; i++) for (let j = 0; j < GN; j++) {
  const c = nodePos({ i, j }); if (isCenter({ i, j })) continue;
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const px = c.x + sx * (RW / 2 + 1), pz = c.z + sz * (RW / 2 + 1);
    mesh(new THREE.CylinderGeometry(.08, .08, 3.6, 6), M('#4A4F5E'), px, 1.9, pz, city);
    plate(STREETS_EW[j], px, 3.4, pz, 0); plate(STREETS_NS[i], px, 3.0, pz, Math.PI / 2);
  }
}
/* the driving school (start), a bus stop, a kiosk, a carabineros car */
function textPanel(text, w, h, bg, fg = '#fff', size = 64) { return new THREE.MeshBasicMaterial({ map: canvasTex(512, Math.round(512 * h / w), (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.font = `800 ${size}px Manrope, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = text.split('\n'); lines.forEach((l, k) => g.fillText(l, W / 2, H / 2 + (k - (lines.length - 1) / 2) * size * 1.1)); }), side: THREE.DoubleSide }); }
const schoolSign = mesh(box(12, .5, 1.2), M('#E2483D'), B * .45, 5.2, RW / 2 + 3.2, city);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.2), textPanel('ESCUELA DE CONDUCTORES', 11.4, 1.2, '#E2483D', '#fff', 52)); p.position.set(B * .45, 5.2, RW / 2 + 2.58); p.rotation.y = Math.PI; city.add(p); }
const busStop = new THREE.Group(); city.add(busStop); busStop.position.set(3 * B + 18, 0, -RW / 2 - 2.2);
mesh(box(5, .15, 1.6), M('#2E5E9E'), 0, 2.6, 0, busStop); mesh(box(.12, 2.5, .12), M('#4A4F5E'), -2.3, 1.3, .6, busStop); mesh(box(.12, 2.5, .12), M('#4A4F5E'), 2.3, 1.3, .6, busStop); mesh(box(4.4, .12, .6), M('#8E8A82'), 0, .8, -.3, busStop);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .5), textPanel('MICRO', 1.4, .5, '#fff', '#2E5E9E', 70)); p.position.set(2.3, 2.95, .65); busStop.add(p); }
const kiosk = new THREE.Group(); city.add(kiosk); kiosk.position.set(B * 2 + 21, 0, -B * 3 + RW / 2 + 2.6);
mesh(box(3, 2.4, 2.2), M('#FF9F43'), 0, 1.5, 0, kiosk); mesh(box(3.4, .2, 2.8), M('#C24E1E'), 0, 2.8, .2, kiosk);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(2.8, .6), textPanel('COMPLETOS', 2.8, .6, '#FFF3E0', '#C24E1E', 76)); p.position.set(0, 2.2, -1.12); p.rotation.y = Math.PI; kiosk.add(p); }
function carModel(color, opts = {}) {
  const g = new THREE.Group(), L = opts.long || 4.2, W = opts.wide || 1.9;
  const paint = M(color, { roughness: .35, metalness: .25 });
  const body = mesh(box(W, .8, L), paint, 0, .75, 0, g); const cab = mesh(box(W * .92, .7, L * .55), opts.roof ? M(opts.roof, { roughness: .4 }) : paint, 0, 1.45, -L * .04, g);
  mesh(box(W * .94, .52, L * .5), M('#1E2433', { roughness: .1, metalness: .4 }), 0, 1.45, -L * .04, g, false).scale.set(1.002, .9, 1.01);
  for (const [x, z] of [[-W / 2, L * .32], [W / 2, L * .32], [-W / 2, -L * .32], [W / 2, -L * .32]]) mesh(new THREE.CylinderGeometry(.36, .36, .28, 14).rotateZ(Math.PI / 2), M('#1A1A1F'), x, .38, z, g);
  mesh(box(.42, .18, .05), M('#FFF6D8', { emissive: 0xFFF3C8, emissiveIntensity: .5 }), -W * .32, .85, -L / 2 - .01, g, false); mesh(box(.42, .18, .05), M('#FFF6D8', { emissive: 0xFFF3C8, emissiveIntensity: .5 }), W * .32, .85, -L / 2 - .01, g, false);
  const tailM = () => new THREE.MeshStandardMaterial({ color: 0xC8242B, emissive: 0x7A0000, emissiveIntensity: .4 });
  g.userData.tail = [mesh(box(.42, .18, .05), tailM(), -W * .32, .85, L / 2 + .01, g, false), mesh(box(.42, .18, .05), tailM(), W * .32, .85, L / 2 + .01, g, false)];
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.25, L * 1.15).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .28, depthWrite: false })); shadow.position.y = .09; g.add(shadow);
  g.traverse(o => { if (o.isMesh) o.userData.car = true; });
  return g;
}
const policeCar = carModel('#2F6B3A', { roof: '#F2F2F2' }); policeCar.position.set(B * 4 + RW / 2 + 1.2, .1, -B * 1.5); city.add(policeCar);
{ const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .5), textPanel('CARABINEROS', 1.7, .5, '#F2F2F2', '#2F6B3A', 60)); p.position.set(-.98, .9, 0); p.rotation.y = -Math.PI / 2; policeCar.add(p); }
const PARKED = [];
for (let k = 0; k < 10; k++) { const c = carModel(['#9AA3AE', '#2E5E9E', '#E6E6E6', '#7A2E3A', '#3E4A3D'][k % 5]); const i = 1 + (k % 3), j = 1 + Math.floor(k / 3) % 3; const vertical = k % 2; if (vertical) { c.position.set(i * B + RW / 2 - 1.1, .1, -j * B - 15 - (k % 3) * 6); } else { c.rotation.y = Math.PI / 2; c.position.set(i * B + 14 + (k % 3) * 5.5, .1, -j * B - RW / 2 + 1.1); } city.add(c); PARKED.push(c); }

/* rain */
const rain = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xDDE6F2, transparent: true, opacity: .55 }));
{ const n = 1400, a = new Float32Array(n * 6); for (let k = 0; k < n; k++) { const x = rnd(-40, 40), y = rnd(0, 30), z = rnd(-40, 40); a.set([x, y, z, x - .1, y - .9, z], k * 6); } rain.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); }
rain.visible = false; scene.add(rain);

/* ---------- gems (Datos de Chile) ---------- */
const gemTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 60); gr.addColorStop(0, 'rgba(255,248,220,1)'); gr.addColorStop(.25, 'rgba(255,231,168,.9)'); gr.addColorStop(1, 'rgba(255,194,122,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 120); g.moveTo(8, 64); g.lineTo(120, 64); g.stroke(); });
const GEM_AT = { andes: V3(B * .9, 3, RW / 2 + 1.5), completo: V3(B * 2 + 21, 3.9, -B * 3 + RW / 2 + 1), micro: V3(3 * B + 18, 3.6, -RW / 2 - 2), carabineros: V3(B * 4 + RW / 2 + 1.2, 2.8, -B * 1.5), sismos: V3(B * 1.5, 6, -B * 1.5 + 9), cachai: V3(B * 2 + 18.5, 2.6, -B * 3 + RW / 2 + 2.4) };
const gemSprites = [];
function buildGems() { GEMS.forEach(g => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gemTex, transparent: true, depthWrite: false, depthTest: false })); s.position.copy(GEM_AT[g.id]); s.scale.set(2.2, 2.2, 1); s.userData.gem = g.id; scene.add(s); gemSprites.push(s); }); }
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', e => {
  const r = renderer.domElement.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(gemSprites)[0]; if (hit && window.onGem) window.onGem(hit.object.userData.gem);
});
const markGems = f => gemSprites.forEach(s => { s.material.opacity = f.has(s.userData.gem) ? .3 : 1; });

/* ---------- the player's car ---------- */
const car = carModel('#D93A35'); scene.add(car);
{ const sg = new THREE.Mesh(box(1.5, .5, .25), textPanel('ESCUELA DE\nCONDUCTORES', 1.5, .5, '#FFD25A', '#17122E', 60)); sg.position.set(0, 2.05, -.2); car.add(sg); mesh(box(1.6, .08, .4), M('#17122E'), 0, 1.8, -.2, car, false); }
const blink = { L: [], R: [] };
for (const side of ['L', 'R']) { const x = side === 'L' ? -.98 : .98; for (const z of [-1.95, 1.95]) blink[side].push(mesh(box(.06, .14, .3), new THREE.MeshStandardMaterial({ color: 0xFFB238, emissive: 0xFF9A00, emissiveIntensity: 0 }), x, .9, z, car, false)); }

/* ---------- path pieces (polylines the car follows) ---------- */
function poly(pts) { const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + pts[k].distanceTo(pts[k - 1])); return { pts, cum, len: cum[cum.length - 1] }; }
function poseAt(p, s) { s = Math.max(0, Math.min(p.len, s)); let k = 1; while (k < p.cum.length - 1 && p.cum[k] < s) k++; const a = p.pts[k - 1], b = p.pts[k], f = (s - p.cum[k - 1]) / Math.max(1e-6, p.cum[k] - p.cum[k - 1]); return { pos: a.clone().lerp(b, f), dir: b.clone().sub(a).normalize() }; }
const Rn = n => isCenter(n) ? R_ROUND : R_NODE;
function approachPiece(from, d, to, startS) { const a = nodePos(from).addScaledVector(vd(d), Rn(from)).addScaledVector(vd(rightOf(d)), LANE), b = nodePos(to).addScaledVector(vd(d), -Rn(to)).addScaledVector(vd(rightOf(d)), LANE); const p = poly([a, b]); p.kind = 'approach'; p.from = from; p.to = to; p.d = d; return p; }
function turnPiece(n, d, e) {
  const N = nodePos(n), dv = vd(d), ev = vd(e);
  if (isCenter(n)) {
    const P0 = N.clone().addScaledVector(dv, -R_ROUND).addScaledVector(vd(rightOf(d)), LANE), P1 = N.clone().addScaledVector(ev, R_ROUND).addScaledVector(vd(rightOf(e)), LANE);
    const ang = v => Math.atan2(-v.z, v.x); let a0 = ang(dv.clone().negate()) + .35, a1 = ang(ev) - .35; while (a1 <= a0) a1 += Math.PI * 2;
    const pts = [P0]; for (let a = a0; a < a1; a += .22) pts.push(V3(N.x + RING * Math.cos(a), 0, N.z - RING * Math.sin(a))); pts.push(V3(N.x + RING * Math.cos(a1), 0, N.z - RING * Math.sin(a1)), P1);
    const p = poly(pts); p.kind = 'turn'; p.round = true; return p;
  }
  const P0 = N.clone().addScaledVector(dv, -R_NODE).addScaledVector(vd(rightOf(d)), LANE), P1 = N.clone().addScaledVector(ev, R_NODE).addScaledVector(vd(rightOf(e)), LANE);
  if (e[0] === d[0] && e[1] === d[1]) { const p = poly([P0, P1]); p.kind = 'turn'; return p; }
  const C = P0.clone().addScaledVector(dv, P1.clone().sub(P0).dot(dv)), pts = [];
  for (let t = 0; t <= 1.0001; t += .1) { const u = 1 - t; pts.push(V3(u * u * P0.x + 2 * u * t * C.x + t * t * P1.x, 0, u * u * P0.z + 2 * u * t * C.z + t * t * P1.z)); }
  const p = poly(pts); p.kind = 'turn'; return p;
}

/* ---------- route planning and the examiner's instructions ---------- */
const ORD = ['primera', 'segunda', 'tercera'];
const exitOf = a => ({ R: 1, S: 2, L: 3 }[a]);
const DIRWORD = { L: 'izquierda', R: 'derecha' };
function validActions(n, d) { return ['L', 'S', 'R'].filter(a => inGrid(stepNode(n, turnTo(d, a)))); }
function genVisits(start, d, count, needCenter) {
  for (let tries = 0; tries < 4000; tries++) {
    const visits = []; let n = start, dir = d, sRun = 0, ok = true; const seen = {};
    for (let k = 0; k < count; k++) {
      let acts = validActions(n, dir); if (sRun >= 1) acts = acts.filter(a => a !== 'S'); if (!acts.length) { ok = false; break; }
      const a = acts[Math.floor(Math.random() * acts.length)], e = turnTo(dir, a), nx = stepNode(n, e);
      seen[nKey(n)] = (seen[nKey(n)] || 0) + 1; if (seen[nKey(n)] > 2) { ok = false; break; }
      visits.push({ node: n, dIn: dir, action: a, dOut: e, round: isCenter(n) }); sRun = a === 'S' ? sRun + 1 : 0; n = nx; dir = e;
    }
    if (!ok) continue;
    const centers = visits.filter(v => v.round).length, turns = visits.filter(v => v.action !== 'S' && !v.round).length;
    if (needCenter && centers !== 1) continue; if (!needCenter && centers > 1) continue;
    if (turns < Math.min(4, count - 2)) continue;
    const last = visits[visits.length - 1], a2 = stepNode(last.node, last.dOut); if (isCenter(a2) || !inGrid(a2)) continue;
    if (!validActions(a2, last.dOut).some(x => { const b2 = stepNode(a2, turnTo(last.dOut, x)); return inGrid(b2) && !isCenter(b2); })) continue;
    return visits;
  }
  return null;
}
function phraseFor(v, ctx) {
  if (v.round) return `En la rotonda, tome la ${ORD[exitOf(v.action) - 1]} salida.`;
  if (v.action === 'S') return pick([`En el próximo cruce, siga derecho.`, `Siga derecho por ${streetAlong(v.node, v.dIn)}.`]);
  const dw = DIRWORD[v.action], opts = [`En la próxima esquina, doble a la ${dw}.`, `Doble a la ${dw} en ${streetAcross(v.node, v.dIn)}.`];
  if (ctx.landmark) opts.push(`Doble a la ${dw} en la esquina de ${ctx.landmark.es}.`, `Doble a la ${dw} en la esquina de ${ctx.landmark.es}.`);
  if (Math.random() < .25) return `Para ir ${pick(['al centro', 'a la plaza', 'al hospital', 'a la autopista'])}, doble a la ${dw} en la próxima esquina.`;
  return pick(opts);
}
function buildInstructions(visits, from, landmarks) {
  const out = [];
  for (let k = from; k < visits.length;) {
    const v = visits[k], nx = visits[k + 1];
    if (v.action === 'S' && !v.round && nx && nx.action !== 'S' && Math.random() < .65) {
      const t = nx.round ? 'Siga derecho, y en la rotonda, tome la ' + ORD[exitOf(nx.action) - 1] + ' salida.' : pick([`En la segunda esquina, doble a la ${DIRWORD[nx.action]}.`, `Siga derecho una cuadra, y en la segunda esquina, doble a la ${DIRWORD[nx.action]}.`]);
      out.push({ at: k, upto: k + 1, text: t }); k += 2; continue;
    }
    out.push({ at: k, upto: k, text: phraseFor(v, { landmark: landmarks[k] }) }); k++;
  }
  return out;
}

/* ---------- per-route props: lights, PARE signs, crossings, school zone, landmarks, parking ---------- */
let routeGroup = null;
const LIGHTS = {}, PARES = {}, PEDS = {}, SCHOOLS = {};
const signTex = {};
function signMat(id) { if (signTex[id]) return signTex[id]; const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="256" height="256">${SIGN_ART[id]}</svg>`; const img = new Image(); const t = new THREE.Texture(img); t.encoding = THREE.sRGBEncoding; img.onload = () => { t.needsUpdate = true; }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return (signTex[id] = new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.FrontSide })); }
function signPost(id, pos, facing, parent, h = 2.6, size = 1.3) { const g = new THREE.Group(); g.position.copy(pos); mesh(new THREE.CylinderGeometry(.07, .07, h, 6), M('#8E96A3', { metalness: .4 }), 0, h / 2, 0, g); const p = new THREE.Mesh(new THREE.PlaneGeometry(size, size), signMat(id)); p.position.y = h + size / 2 - .1; p.position.z = .03; g.add(p); const back = mesh(new THREE.CircleGeometry(size * .46, 8), M('#9AA3AE', { metalness: .5, roughness: .5 }), 0, h + size / 2 - .1, -.01, g, false); back.rotation.y = Math.PI; g.rotation.y = Math.atan2(facing.x, facing.z); parent.add(g); return g; }
function lightHead(pos, facing, parent) {
  const g = new THREE.Group(); g.position.copy(pos); mesh(new THREE.CylinderGeometry(.1, .1, 4.2, 8), M('#2E3140', { metalness: .4 }), 0, 2.1, 0, g); mesh(box(.55, 1.5, .4), M('#1E2028'), 0, 4.6, 0, g);
  const bulbs = ['#FF3B30', '#FFB300', '#34C759'].map((c, k) => { const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .08 }); mesh(new THREE.SphereGeometry(.17, 12, 10), m, 0, 5.05 - k * .45, .22, g, false); return m; });
  g.rotation.y = Math.atan2(facing.x, facing.z); parent.add(g); return bulbs;
}
function setLightColor(L, c) { L.state = c; L.heads.forEach(b => b.forEach((m, k) => { m.emissiveIntensity = (['red', 'amber', 'green'][k] === c) ? 1.6 : .06; })); }
function storefront(lm, pos, along, side, parent) {
  const g = new THREE.Group(); g.position.copy(pos); parent.add(g);
  const face = side.clone().negate(), yaw = Math.atan2(face.x, face.z);
  const front = mesh(box(9, 4.2, .6), M(lm.color === '#F2F2F2' ? '#E9EEF3' : lm.color, { roughness: .6 }), 0, 2.4, 0, g); front.rotation.y = yaw;
  const pm = textPanel(lm.sign, 8, 1.5, lm.id === 'hospital' ? '#fff' : '#FFFFFF', lm.id === 'hospital' ? '#C8242B' : lm.color, 120); pm.side = THREE.FrontSide; const panel = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.5), pm); panel.position.set(face.x * .32, 3.6, face.z * .32); panel.rotation.y = yaw; g.add(panel);
  const bladeMat = textPanel(lm.sign, 3.4, 1.2, lm.color === '#F2F2F2' ? '#C8242B' : lm.color, '#fff', lm.sign.length > 9 ? 64 : 96); bladeMat.side = THREE.FrontSide;
  for (const k of [0, Math.PI]) { const blade = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.2), bladeMat); blade.position.set(face.x * 2 - along.x * 4, 5.2, face.z * 2 - along.z * 4); blade.rotation.y = Math.atan2(-along.x, -along.z) + k; g.add(blade); }
  mesh(box(3.6, .1, .1), M('#2E3140'), face.x * 2 - along.x * 4, 5.85, face.z * 2 - along.z * 4, g, false).rotation.y = yaw;
  return g;
}
function crossing(at, d, parent) { const dv = vd(d), rv = vd(rightOf(d)); for (let t = -4.5; t <= 4.5; t += 1.5) { const p = at.clone().addScaledVector(rv, t); mesh(box(d[0] ? 2.2 : .9, .02, d[0] ? .9 : 2.2), lineMat, p.x, .078, p.z, parent, false); } }
function person(color, parent) { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(.28, .32, 1.1, 10), M(color), 0, .95, 0, g); mesh(new THREE.SphereGeometry(.24, 12, 10), M('#D7A07A'), 0, 1.75, 0, g); mesh(new THREE.CylinderGeometry(.1, .1, .5, 6), M('#2E3140'), -.12, .25, 0, g); mesh(new THREE.CylinderGeometry(.1, .1, .5, 6), M('#2E3140'), .12, .25, 0, g); const sh = new THREE.Mesh(new THREE.CircleGeometry(.45, 16).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .25, depthWrite: false })); sh.position.y = .09; g.add(sh); parent.add(g); return g; }

/* ---------- the exam ---------- */
const DR = { active: false, auto: false, choice: null, brake: false, spd: 50, v: 0, piece: null, s: 0, visits: [], vi: 0, instr: [], faults: [], points: 100, park: null, onDone: null, lastInstr: '', crash: null, frozen: false, script: null };
window.__drive = DR;
const FAULTS = { instr: [5, 'No siguió la instrucción'], red: [20, 'Pasó con luz roja'], pare: [15, 'No paró en el PARE'], ped: [20, 'No dejó pasar al peatón'], school: [10, 'Exceso de velocidad en zona de escuela'], park: [5, 'Se estacionó lejos del lugar indicado'] };
const REACT = { instr: 'No, esa no era la indicación. No importa, sigamos.', red: '¡Ese semáforo estaba en rojo!', pare: 'Tenía que parar completamente en el PARE.', ped: '¡Cuidado! El peatón tenía preferencia.', school: 'Ojo, en la zona de escuela el máximo es treinta.', park: 'Se pasó un poco del lugar, pero está bien.' };
let speech = Promise.resolve();
const contract = t => t.replace(/\ba el\b/g, 'al').replace(/\bde el\b/g, 'del').replace(/\bA el\b/g, 'Al');
function say(text, mark) { text = contract(text); const go = () => talk([text], CAST.examinadora).then(() => { if (mark) DR.lastInstr = text; }); speech = speech.then(go, go); return speech; }
function fault(k) { const [p, t] = FAULTS[k]; DR.points = Math.max(0, DR.points - p); DR.faults.push({ k, t, p }); hudFault(t, p); try { SFX.play('wrong'); } catch (e) {} say(REACT[k]).then(() => { if (DR.lastInstr && DR.active) lastSpoken = { lines: [DR.lastInstr], who: CAST.examinadora }; }); }

function buildRoute(needCenter = true) {
  if (routeGroup) scene.remove(routeGroup);
  routeGroup = new THREE.Group(); scene.add(routeGroup);
  Object.keys(LIGHTS).forEach(k => delete LIGHTS[k]); Object.keys(PARES).forEach(k => delete PARES[k]); Object.keys(PEDS).forEach(k => delete PEDS[k]); Object.keys(SCHOOLS).forEach(k => delete SCHOOLS[k]);
  const start = { i: 1, j: 0 }, visits = genVisits(start, DIRS.E, 11, needCenter);
  /* events on the planned route */
  const regular = visits.map((v, k) => k).filter(k => !visits[k].round && k > 0);
  const pickK = (arr, n) => shuffle(arr).slice(0, n);
  const lightK = pickK(regular, 2), pareK = pickK(regular.filter(k => !lightK.includes(k) && !lightK.includes(k - 1) && !lightK.includes(k + 1)), 2);
  const usedNodes = new Set();
  lightK.forEach(k => { const n = visits[k].node; if (usedNodes.has(nKey(n))) return; usedNodes.add(nKey(n)); const c = nodePos(n), heads = [];
    for (const dk of ['N', 'E', 'S', 'W']) { const d = DIRS[dk], p = c.clone().addScaledVector(vd(d), -(RW / 2 + 1.6)).addScaledVector(vd(rightOf(d)), RW / 2 + 1.2); heads.push(lightHead(p, vd(d).negate(), routeGroup)); }
    LIGHTS[nKey(n)] = { heads, state: 'green', t: 0, armed: true }; setLightColor(LIGHTS[nKey(n)], 'green'); });
  pareK.forEach(k => { const n = visits[k].node; if (usedNodes.has(nKey(n))) return; usedNodes.add(nKey(n)); const c = nodePos(n);
    for (const dk of ['N', 'E', 'S', 'W']) { const d = DIRS[dk]; signPost('pare', c.clone().addScaledVector(vd(d), -(R_NODE + .6)).addScaledVector(vd(rightOf(d)), RW / 2 + .9), vd(d).negate(), routeGroup); }
    PARES[nKey(n)] = true; });
  const segs = visits.slice(0, -1).map((v, k) => k).filter(k => k > 0);
  const pedK = pickK(segs, 2), schoolK = pickK(segs.filter(k => !pedK.includes(k)), 1);
  pedK.forEach(k => { const a = visits[k].node, d = visits[k].dOut, b = stepNode(a, d), mid = nodePos(a).lerp(nodePos(b), .5); crossing(mid, d, routeGroup); signPost('peatones', mid.clone().addScaledVector(vd(d), -4).addScaledVector(vd(rightOf(d)), RW / 2 + .9), vd(d).negate(), routeGroup);
    const ped = person(pick(['#9B5DE5', '#3D7BE0', '#E05297', '#2BB673']), routeGroup); const from = mid.clone().addScaledVector(vd(rightOf(d)), RW / 2 + 1.2), to = mid.clone().addScaledVector(vd(rightOf(d)), -(RW / 2 + 1.2)); ped.position.copy(from);
    PEDS[segKey(a, b)] = { ped, from, to, t: -1, frac: .5, done: false }; });
  schoolK.forEach(k => { const a = visits[k].node, d = visits[k].dOut, b = stepNode(a, d), A = nodePos(a), Bp = nodePos(b);
    [.18, .82].forEach(f => { const p = A.clone().lerp(Bp, f).addScaledVector(vd(rightOf(d)), RW / 2 + .9); signPost('escuela', p, vd(d).negate(), routeGroup, 2.4, 1.4); });
    const mid = A.clone().lerp(Bp, .5).addScaledVector(vd(rightOf(d)), RW / 2 + 4.5); const sb = mesh(box(12, 6, 3), M('#F2D16B'), mid.x, 3.2, mid.z, routeGroup); sb.rotation.y = Math.atan2(vd(d).x, vd(d).z) + Math.PI / 2;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.4), textPanel('ESCUELA', 9, 1.4, '#17122E', '#FFD25A', 120)); const face = vd(rightOf(d)).negate(); pl.position.set(mid.x + face.x * 1.6, 4.6, mid.z + face.z * 1.6); pl.rotation.y = Math.atan2(face.x, face.z); routeGroup.add(pl);
    SCHOOLS[segKey(a, b)] = { from: .18, to: .82, flagged: false }; });
  /* landmarks at some turning corners, used in the instructions */
  const lms = shuffle(LANDMARKS), landmarks = {}; let li = 0;
  visits.forEach((v, k) => { if (v.round || v.action === 'S' || li >= 3 || Math.random() < .35) return;
    const lm = lms[li++], d = v.dIn, side = vd(v.action === 'R' ? rightOf(d) : leftOf(d)), c = nodePos(v.node);
    storefront(lm, c.clone().addScaledVector(vd(d), -(RW / 2 + 2.6 + 5)).addScaledVector(side, RW / 2 + 2.9), vd(d), side, routeGroup); landmarks[k] = lm; });
  DR.parkLm = lms[li] || LANDMARKS[0];
  DR.visits = visits; DR.landmarks = landmarks; DR.instr = buildInstructions(visits, 0, landmarks);
  return visits;
}
function placeParking() {
  if (DR.parkGroup && DR.parkGroup.parent) DR.parkGroup.parent.remove(DR.parkGroup);
  const last = DR.visits[DR.visits.length - 1], from = last.node, d = last.dOut, to = stepNode(from, d);
  const pc = approachPiece(from, d, to), frac = .55, at = poseAt(pc, pc.len * frac).pos;
  const g = new THREE.Group(); routeGroup.add(g); DR.parkGroup = g;
  const spot = at.clone().addScaledVector(vd(rightOf(d)), .8);
  mesh(box(d[0] ? 6 : 2.8, .02, d[0] ? 2.8 : 6), new THREE.MeshStandardMaterial({ color: 0x3D7BE0, transparent: true, opacity: .6 }), spot.x, .08, spot.z, g, false);
  storefront(DR.parkLm, at.clone().addScaledVector(vd(rightOf(d)), RW / 2 + 2.9).addScaledVector(vd(d), 3), vd(d), vd(rightOf(d)), g);
  DR.park = { node: from, to, d, frac };
  PARKED.forEach(c => { c.visible = c.position.distanceTo(spot) > 12; });
}

/* ---------- HUD ---------- */
const hud = $id('hud');
function hudDirs() {
  const el = $id('hudDirs'); if (!DR.piece || DR.piece.kind !== 'approach' || DR.frozen || DR.parking) { el.innerHTML = DR.parking ? '<span class="hudhint">Frene para estacionar</span>' : ''; return; }
  const n = DR.piece.to, d = DR.piece.d, valid = validActions(n, d);
  if (isCenter(n)) el.innerHTML = [['R', '1ª salida'], ['S', '2ª salida'], ['L', '3ª salida']].map(([a, t]) => `<button type="button" class="dir${DR.choice === a ? ' on' : ''}" data-dir="${a}">${t}</button>`).join('');
  else el.innerHTML = [['L', '⬅', 'izquierda'], ['S', '⬆', 'derecho'], ['R', '➡', 'derecha']].map(([a, ic, t]) => `<button type="button" class="dir${DR.choice === a ? ' on' : ''}" data-dir="${a}"${valid.includes(a) ? '' : ' disabled'} aria-label="${t}">${ic}<small>${t}</small></button>`).join('');
  el.querySelectorAll('[data-dir]').forEach(b => b.addEventListener('click', () => choose(b.dataset.dir)));
  el.classList.toggle('waiting', DR.choice === null && DR.waiting);
}
function choose(a) { if (!DR.active || DR.frozen || !DR.piece || DR.piece.kind !== 'approach' || DR.parking) return; if (!validActions(DR.piece.to, DR.piece.d).includes(a)) return; DR.choice = a; try { SFX.play('soft'); } catch (e) {} hudDirs(); }
function setSpd(v) { DR.spd = v; document.querySelectorAll('[data-spd]').forEach(b => b.classList.toggle('on', +b.dataset.spd === v)); }
function hudFault(t, p) { const el = $id('hudMsg'); el.innerHTML = `<b>−${p}</b> ${esc(t)}`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); $id('hudPts').textContent = DR.points; renderSheet(); }
function renderSheet() { const el = $id('sheet'); if (!el) return; el.innerHTML = `<div class="orow"><span>Puntos</span><b>${DR.points}/100</b></div>` + (DR.faults.length ? DR.faults.map(f => `<div class="orow bad"><span>${esc(f.t)}</span><b>−${f.p}</b></div>`).join('') : '<p class="keyhelp">No faults yet.</p>'); }
document.querySelectorAll('[data-spd]').forEach(b => b.addEventListener('click', () => setSpd(+b.dataset.spd)));
const brakeBtn = $id('brakeBtn');
const brakeOn = e => { if (e) e.preventDefault(); DR.brake = true; brakeBtn.classList.add('on'); }, brakeOff = () => { DR.brake = false; brakeBtn.classList.remove('on'); };
brakeBtn.addEventListener('pointerdown', brakeOn); window.addEventListener('pointerup', brakeOff); brakeBtn.addEventListener('pointerleave', brakeOff);
document.addEventListener('keydown', e => {
  if (!DR.active || /input|textarea/i.test((e.target.tagName || ''))) return;
  if (e.code === 'Space') { brakeOn(e); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); choose('L'); } else if (e.key === 'ArrowRight') { e.preventDefault(); choose('R'); } else if (e.key === 'ArrowUp') { e.preventDefault(); choose('S'); }
  else if (e.key === '3') setSpd(30); else if (e.key === '5') setSpd(50);
});
document.addEventListener('keyup', e => { if (e.code === 'Space') brakeOff(); });

/* ---------- moving along ---------- */
function startApproach(from, d, to, s0 = 0) {
  DR.piece = approachPiece(from, d, to); DR.s = s0; DR.choice = null; DR.waiting = false; DR.minV = 99; DR.lightLatched = false;
  const L = LIGHTS[nKey(to)]; if (L) { L.armed = true; setLightColor(L, 'green'); }
  DR.seg = segKey(from, to); DR.ped = PEDS[DR.seg] || null; DR.school = SCHOOLS[DR.seg] || null; if (DR.school) DR.school.flagged = false;
  DR.parking = !DR.script && !!DR.park && DR.vi >= DR.visits.length && nKey(DR.park.node) === nKey(from);
  /* the instruction for this corner (or for the next two) */
  const ins = DR.instr.find(x => x.at === DR.vi);
  if (ins && !DR.script) { let t = ins.text; if (ins.upto >= DR.visits.length - 1) t += ` Después, estaciónese frente a ${DR.parkLm.es}, a la derecha.`; const v = DR.visits[ins.upto]; if (v) { const nx = stepNode(v.node, v.dOut); if (SCHOOLS[segKey(v.node, nx)] && Math.random() < .5) t += ' Ojo, en esa cuadra hay una escuela.'; } say(t, true); }
  if (DR.parking) say(`Frente a ${DR.parkLm.es}. Frene y estaciónese ahí.`, true);
  hudDirs();
}
function endApproach() {
  const p = DR.piece, n = p.to, d = p.d;
  /* checks at the line */
  if (!DR.script) {
    const L = LIGHTS[nKey(n)]; if (L && L.state === 'red') fault('red');
    if (PARES[nKey(n)] && DR.minV > .35) fault('pare');
  }
  let a = DR.choice; if (DR.script) a = DR.script.next(); if (!a) a = 'S';
  const exp = DR.visits[DR.vi];
  if (!DR.script && exp && a !== exp.action) {
    fault('instr');
    const e = turnTo(d, a), remaining = Math.max(3, DR.visits.length - DR.vi - 1);
    const nv = genVisits(stepNode(n, e), e, remaining, false) || genVisits(stepNode(n, e), e, 3, false);
    DR.visits = DR.visits.slice(0, DR.vi).concat([{ node: n, dIn: d, action: a, dOut: e, round: isCenter(n) }], nv || []);
    DR.instr = buildInstructions(DR.visits, DR.vi + 1, {}); placeParking();
  }
  const e = turnTo(d, a); DR.vi++;
  DR.piece = turnPiece(n, d, e); DR.piece.from = n; DR.piece.d = e; DR.piece.next = stepNode(n, e); DR.s = 0; DR.choice = null; hudDirs();
}
function endTurn() { const p = DR.piece; startApproach(p.from, p.d, p.next); }

let last = performance.now(), blinkT = 0, shake = 0, frameN = 0;
const camPos = V3(0, 30, 40), camLook = V3(0, 0, 0);
let CAM = 'orbit', orbitT = 0, tourT = 0;
/* the city tour during the theory class: each stop shows one or two Datos */
const TOUR = [
  { at: V3(B * .7, 0, 3), r: 22, h: 9, a: Math.PI * .95 },                 // the school, the car and the Andes down the Alameda
  { at: V3(3 * B + 18, 0, -RW / 2 - 2), r: 18, h: 7, a: Math.PI * .5 },    // the micro stop
  { at: V3(B * 2 + 20, 0, -B * 3 + RW / 2 + 2), r: 16, h: 7, a: -Math.PI * .5 }, // the completos kiosk
  { at: V3(B * 4 + RW / 2 + 1, 0, -B * 1.5), r: 18, h: 8, a: Math.PI },        // the carabineros car
  { at: V3(B * 1.5, 6, -B * 1.5 + 9), r: 30, h: 16, a: Math.PI * .3 },     // a tall, earthquake-ready building
];
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000) * (window.__simSpeed || 1); last = now;
  if (window.__lowGfx && renderer.shadowMap.enabled) { renderer.shadowMap.enabled = false; renderer.setPixelRatio(.5); resize(); }
  if (DR.active && DR.piece && !DR.frozen) stepCar(dt);
  if (DR.crashAnim) DR.crashAnim(dt);
  /* pedestrians */
  Object.values(PEDS).forEach(P => { if (P.t >= 0 && P.t < 1) { P.t = Math.min(1, P.t + dt / 4.6); P.ped.position.lerpVectors(P.from, P.to, P.t); P.ped.position.y = Math.abs(Math.sin(P.t * 40)) * .06; } });
  /* blinkers */
  blinkT += dt; const on = Math.sin(blinkT * 9) > 0;
  ['L', 'R'].forEach(sd => blink[sd].forEach(m => { m.material.emissiveIntensity = (DR.hazard || (DR.choice === sd && DR.piece && DR.piece.kind === 'approach')) && on ? 2.2 : 0; }));
  car.userData.tail.forEach(t => { t.material.emissiveIntensity = (DR.brake || DR.v < .2) ? 1.6 : .4; });
  /* rain follows the camera */
  if (rain.visible) { rain.position.set(camera.position.x, 0, camera.position.z); const a = rain.geometry.attributes.position.array; for (let k = 0; k < a.length; k += 6) { a[k + 1] -= dt * 30; a[k + 4] -= dt * 30; if (a[k + 4] < 0) { a[k + 1] += 30; a[k + 4] += 30; } } rain.geometry.attributes.position.needsUpdate = true; }
  gemSprites.forEach((s, k) => { const sc = 2 + Math.sin(now / 300 + k) * .25; s.scale.set(sc, sc, 1); });
  /* camera */
  const fwd = V3(0, 0, -1).applyQuaternion(car.quaternion);
  if (CAM === 'chase') { camPos.lerp(car.position.clone().addScaledVector(fwd, -10.5).add(V3(0, 5.2, 0)), 1 - Math.pow(.02, dt)); camLook.lerp(car.position.clone().addScaledVector(fwd, 7).add(V3(0, 1.2, 0)), 1 - Math.pow(.01, dt)); }
  else if (CAM === 'orbit') { orbitT += dt * .2; camPos.set(car.position.x - 13 + Math.sin(orbitT) * 2, 8.5, car.position.z - 1.5); camLook.copy(car.position).add(V3(18, 2.5, -2)); }
  else if (CAM === 'tour') { tourT += dt; const k = Math.floor(tourT / 11) % TOUR.length, f = (tourT % 11) / 11, T = TOUR[k]; const ang = T.a + (f - .5) * .5; const want = T.at.clone().add(V3(Math.cos(ang) * T.r, T.h, Math.sin(ang) * T.r)); camPos.lerp(want, 1 - Math.pow(.15, dt)); camLook.lerp(T.at.clone().add(V3(0, 2, 0)), 1 - Math.pow(.1, dt)); }
  else if (CAM === 'side' && DR.sideCam) { camPos.lerp(DR.sideCam.pos, 1 - Math.pow(.05, dt)); camLook.lerp(DR.sideCam.look, 1 - Math.pow(.05, dt)); }
  camera.position.copy(camPos); if (shake > 0) { shake -= dt; camera.position.x += rnd(-.25, .25) * shake * 3; camera.position.y += rnd(-.2, .2) * shake * 3; }
  camera.lookAt(camLook);
  sun.position.set(car.position.x - 40, 70, car.position.z + 30); sun.target.position.copy(car.position);
  frameN++; if (!window.__renderEvery || frameN % window.__renderEvery === 0) GFX.render();
  requestAnimationFrame(frame);
}
function stepCar(dt) {
  const p = DR.piece, toEnd = p.len - DR.s, line = toEnd - 2.2;
  let target = DR.spd === 30 ? V30 : V50;
  if (DR.auto) autopilot(p, toEnd);
  if (p.kind === 'turn') target = Math.min(target, p.round ? 4 : 3.4);
  if (p.kind === 'approach') {
    if (DR.choice && DR.choice !== 'S') target = Math.min(target, Math.sqrt(3.4 * 3.4 + 2 * 5 * Math.max(0, toEnd)));
    if (isCenter(p.to)) target = Math.min(target, Math.sqrt(4 * 4 + 2 * 5 * Math.max(0, toEnd)));
    if (!DR.choice && !DR.parking && !DR.script) { target = Math.min(target, Math.sqrt(2 * 6 * Math.max(0, line))); DR.waiting = line < 3; if (DR.waiting && !$id('hudDirs').classList.contains('waiting')) hudDirs(); }
    if (DR.parking) { const sp = p.len * DR.park.frac; if (DR.s > sp + 5 && !DR.parkDone) { DR.parkDone = true; fault('park'); finishExam(); return; } }
    if (DR.parking && DR.v < .15 && DR.brake && Math.abs(DR.s - p.len * DR.park.frac) <= 5 && DR.s > 4 && !DR.parkDone) { DR.parkDone = true; finishExam(); return; }
    if (DR.parking) target = Math.min(target, V30, Math.sqrt(2 * 6 * Math.max(0, p.len - 6 - DR.s)));
  }
  if (DR.script && DR.script.stopAtEnd && p.kind === 'approach') target = Math.min(target, Math.sqrt(2 * 6 * Math.max(0, line)));
  if (DR.brake || DR.hold) target = 0;
  const acc = target > DR.v ? 3.2 : (DR.brake ? 10 : 7);
  DR.v += Math.max(-acc * dt, Math.min(acc * dt, target - DR.v)); if (DR.v < .02 && target === 0) DR.v = 0;
  const prevS = DR.s; DR.s += DR.v * dt;
  if (p.kind === 'approach') {
    if (toEnd < 11) DR.minV = Math.min(DR.minV, DR.v);
    /* lights */
    const L = LIGHTS[nKey(p.to)];
    if (L && !DR.script) {
      if (L.armed && toEnd < 22 && L.state === 'green') { L.armed = false; setLightColor(L, 'amber'); L.t = 0; }
      if (L.state === 'amber') { L.t += dt; if (L.t > 1.8) { setLightColor(L, 'red'); L.t = 0; } }
      if (L.state === 'red' && DR.v < .2 && line > -.5) { L.t += dt; if (L.t > 2.4) setLightColor(L, 'green'); }
    }
    /* pedestrian */
    const P = DR.ped; if (P && !DR.script) { const sp = p.len * P.frac + 2;
      if (P.t < 0 && DR.s > sp - 30) P.t = 0;
      const onRoad = P.t > .1 && P.t < .9, front = DR.s + 2.1, prevFront = prevS + 2.1;
      if (onRoad && !P.done && prevFront < sp - 1 && front >= sp - 1) { P.done = true; fault('ped'); } }
    /* school zone */
    const Z = DR.school; if (Z && !DR.script && !Z.flagged) { const f = DR.s / p.len; if (f > Z.from && f < Z.to && DR.v > V30 + .6) { Z.flagged = true; fault('school'); } }
  }
  const pose = poseAt(p, DR.s); car.position.set(pose.pos.x, .1, pose.pos.z);
  const yaw = Math.atan2(-pose.dir.x, -pose.dir.z); let dy = yaw - car.rotation.y; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; car.rotation.y += dy * Math.min(1, dt * 10);
  $id('hudSpeed').textContent = Math.round(DR.v * KMH);
  if (DR.s >= p.len) { DR.s = p.len; if (p.kind === 'approach') { if (DR.script && DR.script.stopAtEnd) return; endApproach(); } else endTurn(); }
}
function autopilot(p, toEnd) {
  if (p.kind !== 'approach' || DR.script) return;
  const exp = DR.visits[DR.vi]; if (!DR.parking && DR.choice == null && exp) DR.choice = exp.action;
  const Z = DR.school, f = DR.s / p.len; setSpd(Z && f > Z.from - .12 && f < Z.to ? 30 : 50);
  const L = LIGHTS[nKey(p.to)], line = toEnd - 2.2; let b = false;
  if (L && L.state !== 'green' && line < 8 && line > -1) b = true;
  if (PARES[nKey(p.to)] && line < 6 && line > -1 && DR.minV > .3) b = true;
  const P = DR.ped; if (P && P.t >= 0 && P.t < .95 && !P.done) { const sp = p.len * P.frac + 2; if (DR.s + 2.1 < sp - 1 && DR.s + 2.1 > sp - 16) b = true; }
  if (DR.parking) { const sp = p.len * DR.park.frac; if (DR.s > sp - 2.5) b = true; }
  DR.brake = b;
}
function finishExam() { DR.active = false; DR.brake = false; DR.v = 0; hud.hidden = true; const done = DR.onDone; DR.onDone = null; if (done) done({ points: DR.points, faults: DR.faults.slice(), passed: DR.points >= 75 }); }

/* ---------- public API used by the missions ---------- */
function placeCarStart() { DR.piece = approachPiece({ i: 0, j: 0 }, DIRS.E, { i: 1, j: 0 }); DR.s = 6; const pose = poseAt(DR.piece, 6); car.position.set(pose.pos.x, .1, pose.pos.z); car.rotation.y = -Math.PI / 2; }
function runExam() {
  return new Promise(resolve => {
    Object.assign(DR, { faults: [], points: 100, vi: 0, choice: null, brake: false, v: 0, parkDone: false, parking: false, script: null, frozen: false, hazard: false, lastInstr: '' });
    PARKED.forEach(c => { c.visible = true; }); buildRoute(true); placeParking(); setSpd(50); renderSheet(); $id('hudPts').textContent = 100;
    CAM = 'chase'; hud.hidden = false; DR.onDone = resolve; DR.active = true;
    startApproach({ i: 0, j: 0 }, DIRS.E, { i: 1, j: 0 }, 6);
  });
}
/* the way back: out of the parking bay, through the next corner, and the crash on the following block */
function planReturn() {
  const a = DR.park.to, d0 = DR.park.d;
  const acts = validActions(a, d0).filter(x => { const b = stepNode(a, turnTo(d0, x)); return inGrid(b) && !isCenter(b); });
  const act = acts.includes('S') ? 'S' : acts[0], e = turnTo(d0, act), b = stepNode(a, e);
  DR.ret = { a, e, b, act, street: streetAlong(a, e), cross: streetAcross(b, e) };
  return DR.ret;
}
function runCrash(C) {
  return new Promise(resolve => {
    const R = DR.ret || planReturn(), onSeg = () => DR.piece && DR.piece.kind === 'approach' && nKey(DR.piece.from) === nKey(R.a) && nKey(DR.piece.to) === nKey(R.b);
    Object.assign(DR, { parking: false, parkDone: true, script: { next: () => R.act, stopAtEnd: false }, active: true, frozen: false, brake: false, hold: false, hazard: false });
    CAM = 'chase'; hud.hidden = true; setSpd(30);
    const seg = approachPiece(R.a, R.e, R.b), rv = vd(rightOf(R.e)), N = nodePos(R.b);
    PARKED.forEach(c => { const q = c.position.clone().sub(nodePos(R.a)); if (Math.abs(q.dot(vd(R.e))) < B && Math.abs(q.dot(rv)) < RW) c.visible = false; });
    const truth = { street: R.street, crash: C, light: C.id === 'taxi' ? 'rojo' : null };
    const finish = () => { DR.crashAnim = null; DR.hazard = true; DR.active = false; resolve(truth); };
    const hit = back => { bump(); DR.hold = true; DR.v = 0; DR.sideCam = sideView(car.position, back, rightOf(R.e), C.id === 'taxi' ? 'rear' : 'right'); CAM = 'side'; };
    let t = 0, phase = 0;
    if (C.id === 'taxi') {
      const heads = lightHead(N.clone().addScaledVector(vd(R.e), -(RW / 2 + 1.6)).addScaledVector(rv, RW / 2 + 1.2), vd(R.e).negate(), routeGroup); heads.forEach((m, k) => { m.emissiveIntensity = k === 0 ? 1.6 : .06; });
      const taxi = carModel('#1A1A1F', { roof: '#F2C14E' }); scene.add(taxi); taxi.visible = false; DR.extra = taxi;
      DR.crashAnim = dt => {
        t += dt; if (phase === 0 && !onSeg()) return; DR.script.stopAtEnd = true;
        if (phase === 0 && DR.v < .05 && DR.piece.len - DR.s < 3.5) { phase = 1; t = 0; taxi.visible = true; }
        if (phase === 1) { const back = V3(0, 0, 1).applyQuaternion(car.quaternion), dist = Math.max(4.3, 36 - t * 10); taxi.position.copy(car.position).addScaledVector(back, dist); taxi.rotation.y = car.rotation.y; if (dist <= 4.3) { phase = 2; t = 0; car.position.addScaledVector(back, -.6); hit(back); } }
        if (phase === 2 && t > 2.6) finish();
      };
      return;
    }
    if (C.id === 'moto') {
      const moto = new THREE.Group(); mesh(box(.5, .8, 1.9), M('#D93A35', { roughness: .4 }), 0, .8, 0, moto); mesh(box(.9, .7, .9), M('#E8E1D2'), 0, 1.5, .55, moto); mesh(new THREE.CylinderGeometry(.33, .33, .18, 12).rotateZ(Math.PI / 2), M('#1A1A1F'), 0, .34, .75, moto); mesh(new THREE.CylinderGeometry(.33, .33, .18, 12).rotateZ(Math.PI / 2), M('#1A1A1F'), 0, .34, -.75, moto); const rider = person('#D93A35', moto); rider.position.set(0, .5, 0); scene.add(moto); moto.visible = false; DR.extra = moto;
      signPost('pare', N.clone().addScaledVector(rv, R_NODE + .6).addScaledVector(vd(R.e), RW / 2 + .9), rv, routeGroup);
      const hitP = N.clone().addScaledVector(vd(R.e), -R_NODE + 2.5).addScaledVector(rv, LANE), dirM = rv.clone().negate();
      moto.rotation.y = Math.atan2(-dirM.x, -dirM.z);
      DR.crashAnim = dt => {
        t += dt; if (phase === 0 && !onSeg()) return;
        if (phase === 0 && DR.piece.len - DR.s < 20) { phase = 1; t = 0; moto.visible = true; }
        if (phase === 1) {
          const front = car.position.clone().addScaledVector(V3(0, 0, -1).applyQuaternion(car.quaternion), 2.2), left = front.distanceTo(hitP);
          const eta = left / Math.max(1, DR.v); moto.position.copy(hitP).addScaledVector(dirM, -(1.6 + eta * 8)); moto.position.y = .1;
          if (left < .8 || DR.piece.kind !== 'approach') { phase = 2; t = 0; moto.position.copy(front).addScaledVector(dirM, -1.4); moto.position.y = .1; moto.rotation.z = .45; hit(V3(0, 0, 1).applyQuaternion(car.quaternion)); }
        }
        if (phase === 2 && t > 2.6) finish();
      };
      return;
    }
    const van = carModel('#EDEDED', { long: 4.8, wide: 2.0 }); scene.add(van); DR.extra = van;
    const vp = poseAt(seg, seg.len * .7).pos; van.position.copy(vp).addScaledVector(rv, 2.8); van.position.y = .1; van.rotation.y = Math.atan2(-vd(R.e).x, -vd(R.e).z) + .3;
    DR.crashAnim = dt => {
      t += dt; if (phase === 0 && !onSeg()) return;
      if (phase === 0 && seg.len * .7 - DR.s < 9) { phase = 1; t = 0; }
      if (phase === 1) { van.position.addScaledVector(rv, -dt * 1.6); const side = van.position.clone().sub(car.position); if ((Math.abs(side.dot(rv)) < 1.9 && Math.abs(side.dot(vd(R.e))) < 3.6) || t > 2.2) { phase = 2; t = 0; hit(V3(0, 0, 1).applyQuaternion(car.quaternion)); } }
      if (phase === 2 && t > 2.6) finish();
    };
  });
}
function sideView(at, back, sideDir, mode) { const sv = vd(sideDir); if (mode === 'rear') return { pos: at.clone().addScaledVector(back, -8).addScaledVector(sv, -3.4).add(V3(0, 3.4, 0)), look: at.clone().addScaledVector(back, 2.6).add(V3(0, .9, 0)) }; return { pos: at.clone().addScaledVector(back, -8.5).addScaledVector(sv, 1.6).add(V3(0, 3.2, 0)), look: at.clone().addScaledVector(sv, 1.2).add(V3(0, .9, 0)) }; }
function bump() { shake = .6; try { noise(); } catch (e) {} for (let k = 0; k < 14; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gemTex, color: 0xDDDDDD, transparent: true, depthWrite: false })); s.position.copy(car.position).add(V3(rnd(-1.5, 1.5), rnd(.5, 1.5), rnd(-1.5, 1.5))); s.scale.set(.6, .6, 1); scene.add(s); setTimeout(() => scene.remove(s), 900); } }
let AC = null;
function noise() { if (window.__mute || (window.SFX && SFX.muted && SFX.muted())) return; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const n = Math.floor(AC.sampleRate * .5), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); const src = AC.createBufferSource(); src.buffer = buf; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const g = AC.createGain(); g.gain.value = .7; src.connect(f).connect(g).connect(AC.destination); src.start(); }
function resetWorld() { if (DR.extra) { scene.remove(DR.extra); DR.extra = null; } DR.crashAnim = null; DR.hazard = false; DR.hold = false; DR.active = false; DR.script = null; hud.hidden = true; placeCarStart(); CAM = 'orbit'; }
function setCam(c) { CAM = c; }
buildGems(); setWeather('sun'); placeCarStart(); requestAnimationFrame(frame);
const Drive = { runExam, runCrash, planReturn, setWeather, resetWorld, setCam, markGems, get lastInstr() { return DR.lastInstr; }, DR };
