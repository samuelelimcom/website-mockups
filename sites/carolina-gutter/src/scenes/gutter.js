// "One piece, end to end": a real-time 3D section of a Carolina eave
// (shingle roof edge, fascia, brick wall, mulch bed) in a rainstorm.
// Home page (scroll): no gutter, water sheets off the edge and pounds the bed;
// then a seamless K-style gutter forms along the fascia in one continuous run;
// then the same rain is caught and leaves through the downspout.
// Service pages (auto): install = the gutter forms on a loop, clean = a clogged
// gutter overflows until the leaves are scooped out, guard = leaves slide off a guard.
// Pointer / touch: move sideways to turn the eave, up / down to change the rain.
import { createStage, THREE, clamp, lerp, smoothstep, damp, scrollProgress } from '../lib/stage.js';
import { surfaceMaps, softDot, fbm } from '../lib/textures.js';

const L = 5.2;                 // eave length (x)
const PITCH = 0.42;            // roof pitch (rad)
const EDGE = { y: 0.02, z: 0.36 }; // roof drip edge
const GROUND = -2.3;
const FASCIA_Z = 0.335;        // back of the gutter sits on the fascia
const OUTLET_X = L / 2 - 0.42;
const SPOUT_Z = 0.41;

// ---------- small canvas painter for scene-specific textures ----------
function painter(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const hc = document.createElement('canvas'); hc.width = w; hc.height = h;
  const ctx = c.getContext('2d'), hctx = hc.getContext('2d');
  const img = ctx.createImageData(w, h), himg = hctx.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const p = fn(x / w, y / h, x, y);
    img.data[i] = clamp(p[0]) * 255; img.data[i + 1] = clamp(p[1]) * 255; img.data[i + 2] = clamp(p[2]) * 255; img.data[i + 3] = 255;
    himg.data[i] = himg.data[i + 1] = himg.data[i + 2] = clamp(p[3] ?? 0.5) * 255; himg.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); hctx.putImageData(himg, 0, 0);
  const t = new THREE.CanvasTexture(c), b = new THREE.CanvasTexture(hc);
  t.colorSpace = THREE.SRGBColorSpace;
  [t, b].forEach((x) => { x.wrapS = x.wrapT = THREE.RepeatWrapping; });
  return { map: t, bumpMap: b };
}
const hash = (x, y, s) => { const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };

function brickTex() {
  // tile = 4 bricks wide, 8 courses high, running bond
  return painter(256, 128, (u, v, x, y) => {
    const row = Math.floor(y / 16), off = row % 2 ? 32 : 0;
    const bx = Math.floor((x + off) / 64) % 4, lx = (x + off) % 64, ly = y % 16;
    const mortar = lx < 3 || ly < 3;
    if (mortar) { const m = 0.72 + (hash(x, y, 2) - 0.5) * 0.1; return [m, m * 0.97, m * 0.9, 0.15]; }
    const k = hash(bx, row, 7), n = fbm(u * 18, v * 10, 3, 3), sp = hash(x, y, 1);
    const b = 0.78 + (k - 0.5) * 0.3 + (n - 0.5) * 0.16 + (sp - 0.5) * 0.08;
    const dark = k > 0.86 ? 0.72 : 1;
    return [0.62 * b * dark, 0.27 * b * dark, 0.17 * b * dark, 0.6 + n * 0.3 + sp * 0.1];
  });
}
function mulchTex() {
  return painter(256, 256, (u, v, x, y) => {
    const n = fbm(u * 26, v * 26, 5, 4), s = hash(x >> 1, y >> 2, 3);
    const b = 0.55 + n * 0.5 + (s - 0.5) * 0.35;
    return [0.36 * b, 0.2 * b, 0.12 * b, n * 0.6 + s * 0.4];
  });
}
function grassTex() {
  return painter(256, 256, (u, v, x, y) => {
    const n = fbm(u * 9, v * 9, 8, 4), s = hash(x, y, 9);
    const b = 0.7 + (n - 0.5) * 0.4 + (s - 0.5) * 0.3;
    return [0.2 * b, 0.36 * b, 0.13 * b, s];
  });
}
function guardAlpha() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 32;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 128, 32); ctx.fillStyle = '#000';
  for (let y = 0; y < 4; y++) for (let x = 0; x < 16; x++) { ctx.beginPath(); ctx.arc(x * 8 + 4 + (y % 2) * 4, y * 8 + 4, 2.4, 0, 7); ctx.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function leafTex() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 32;
  const ctx = c.getContext('2d'); ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(2, 16); ctx.bezierCurveTo(18, -2, 46, 0, 62, 16); ctx.bezierCurveTo(46, 32, 18, 34, 2, 16); ctx.fill();
  ctx.strokeStyle = '#888'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(4, 16); ctx.lineTo(60, 16); ctx.stroke();
  return new THREE.CanvasTexture(c);
}

// ---------- K-style gutter profile (u = out from fascia, v = up) ----------
function gutterShape() {
  const P = [[0, 0], [0, -0.13], [0.105, -0.13], [0.13, -0.118], [0.127, -0.09], [0.147, -0.066], [0.16, -0.034], [0.16, 0.0], [0.146, 0.0]];
  const T = 0.007, inner = [];
  // inner side is toward the trough (left of travel direction): normal = (-dy, dx)
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    inner[i] = [P[i][0] - dy * T, P[i][1] + dx * T];
  }
  const s = new THREE.Shape();
  s.moveTo(P[0][0], P[0][1]); P.slice(1).forEach((p) => s.lineTo(p[0], p[1]));
  for (let i = inner.length - 1; i >= 0; i--) s.lineTo(inner[i][0], inner[i][1]);
  s.closePath();
  return { shape: s, P };
}

const CAMS = {
  scroll: [
    { p: [4.4, 1.3, 7.2], t: [0, -0.7, 0.2], fit: 2.9 },
    { p: [-0.9, -0.15, 2.7], t: [-1.0, -0.6, 0.3], fit: 1.35 },
    { p: [3.6, 0.55, 2.9], t: [0.3, -0.3, 0.3], fit: 1.9 },
    { p: [5.2, -0.2, 5.8], t: [1.2, -1.1, 0.3], fit: 2.6 },
  ],
  auto: [{ p: [3.4, 0.5, 4.6], t: [0.5, -0.85, 0.2], fit: 2.3 }],
};

export function mount(el) {
  const canvas = el.querySelector('canvas');
  const mode = el.dataset.mode === 'scroll' ? 'scroll' : 'auto';
  const variant = ['install', 'clean', 'guard'].includes(el.dataset.surface) ? el.dataset.surface : 'install';
  const track = mode === 'scroll' ? document.querySelector(el.dataset.track) : null;

  let stage;
  try { stage = createStage(el, canvas, { exposure: 1.0, envIntensity: 0.7 }); } catch (e) { return; }
  const { scene, camera, renderer, key } = stage;
  renderer.localClippingEnabled = true;
  key.color.set(0xdfe8f0); key.intensity = 2.1; key.position.set(-3.5, 6.5, 5.5);
  scene.add(new THREE.HemisphereLight(0xc9d8e4, 0x3b3a2a, 0.55));
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const group = new THREE.Group();
  scene.add(group);
  const add = (mesh, cast = true, recv = true) => { mesh.castShadow = cast; mesh.receiveShadow = recv; group.add(mesh); return mesh; };

  // ---- house: brick wall, soffit, fascia --------------------------------
  const WW = L + 0.4, WH = -0.22 - GROUND;
  const brick = brickTex();
  brick.map.repeat.set(WW / 0.88, WH / 0.6); brick.bumpMap.repeat.copy(brick.map.repeat);
  brick.map.anisotropy = aniso;
  add(new THREE.Mesh(new THREE.BoxGeometry(WW, WH, 0.3), new THREE.MeshStandardMaterial({ map: brick.map, bumpMap: brick.bumpMap, bumpScale: 2.2, roughness: 0.92 })))
    .position.set(0, GROUND + WH / 2, -0.15);
  const trim = new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.55 });
  add(new THREE.Mesh(new THREE.BoxGeometry(WW, 0.02, 0.34), trim)).position.set(0, -0.23, 0.165);
  add(new THREE.Mesh(new THREE.BoxGeometry(WW, 0.24, 0.03), trim)).position.set(0, -0.1, FASCIA_Z - 0.015);

  // ---- roof: shingles on a pitched deck ---------------------------------
  const R = 2.6;
  const roofMaps = surfaceMaps(THREE, 'roof', WW / R, aniso);
  const roof = add(new THREE.Mesh(new THREE.PlaneGeometry(WW, R), new THREE.MeshStandardMaterial({ map: roofMaps.map, bumpMap: roofMaps.bumpMap, bumpScale: 1.6, roughness: 0.95 })), true, true);
  roof.rotation.x = -Math.PI / 2 + PITCH;
  const dir = new THREE.Vector3(0, Math.sin(PITCH), -Math.cos(PITCH));
  roof.position.set(0, EDGE.y, EDGE.z).addScaledVector(dir, R / 2);
  const deck = add(new THREE.Mesh(new THREE.BoxGeometry(WW, R, 0.05), new THREE.MeshStandardMaterial({ color: 0x2b2a28, roughness: 0.9 })));
  deck.rotation.copy(roof.rotation); deck.position.copy(roof.position).addScaledVector(new THREE.Vector3(0, -Math.cos(PITCH), -Math.sin(PITCH)), 0.03);
  const drip = add(new THREE.Mesh(new THREE.BoxGeometry(WW, 0.012, 0.05), new THREE.MeshStandardMaterial({ color: 0x3a3a38, metalness: 0.6, roughness: 0.4 })));
  drip.position.set(0, EDGE.y - 0.01, EDGE.z - 0.01);

  // ---- ground: mulch bed + lawn, wet patch ---------------------------------
  const mulch = mulchTex(); mulch.map.repeat.set(5, 1.1); mulch.bumpMap.repeat.copy(mulch.map.repeat);
  add(new THREE.Mesh(new THREE.BoxGeometry(WW + 0.6, 0.08, 1.15), new THREE.MeshStandardMaterial({ map: mulch.map, bumpMap: mulch.bumpMap, bumpScale: 3, roughness: 1 })), false, true)
    .position.set(0, GROUND - 0.03, 0.575);
  const grass = grassTex(); grass.map.repeat.set(24, 14); grass.bumpMap.repeat.copy(grass.map.repeat);
  const lawn = add(new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshStandardMaterial({ map: grass.map, bumpMap: grass.bumpMap, bumpScale: 2, roughness: 1 })), false, true);
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, GROUND - 0.075, 12.6);
  const wetMat = new THREE.MeshStandardMaterial({ color: 0x120a06, roughness: 0.25, transparent: true, opacity: 0, depthWrite: false });
  const wet = add(new THREE.Mesh(new THREE.PlaneGeometry(WW, 0.5), wetMat), false, false);
  wet.rotation.x = -Math.PI / 2; wet.position.set(0, GROUND + 0.013, 0.55);

  // ---- the gutter --------------------------------------------------------
  const { shape } = gutterShape();
  const clip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const gutMat = new THREE.MeshStandardMaterial({ color: 0xf3f1ec, metalness: 0.25, roughness: 0.32, side: THREE.DoubleSide, clippingPlanes: [clip] });
  const gx0 = -L / 2, gx1 = L / 2;
  const gutter = add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: L, bevelEnabled: false, steps: 1 }), gutMat));
  gutter.rotation.y = -Math.PI / 2; gutter.position.set(gx1, -0.012, FASCIA_Z);
  // end caps
  const capGeo = new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [0, -0.13], [0.105, -0.13], [0.13, -0.118], [0.127, -0.09], [0.147, -0.066], [0.16, -0.034], [0.16, 0]].map(([a, b]) => new THREE.Vector2(a, b))));
  const caps = [gx0, gx1].map((x) => { const m = add(new THREE.Mesh(capGeo, gutMat)); m.rotation.y = -Math.PI / 2; m.position.set(x, -0.012, FASCIA_Z); return m; });
  // hidden hangers every ~2 ft
  const hangMat = new THREE.MeshStandardMaterial({ color: 0xd9d8d2, metalness: 0.5, roughness: 0.35, clippingPlanes: [clip] });
  for (let x = gx0 + 0.3; x < gx1; x += 0.62) add(new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.008, 0.16), hangMat)).position.set(x, -0.02, FASCIA_Z + 0.08);
  // water in the trough
  const troughMat = new THREE.MeshStandardMaterial({ color: 0x7fa6bb, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0, clippingPlanes: [clip], depthWrite: false });
  const trough = add(new THREE.Mesh(new THREE.PlaneGeometry(L - 0.02, 0.1), troughMat), false, false);
  trough.rotation.x = -Math.PI / 2; trough.position.set(0, -0.122, FASCIA_Z + 0.06);
  // forming head (the seamless machine's leading edge)
  const head = add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.19, 0.22), new THREE.MeshStandardMaterial({ color: 0xb5602d, metalness: 0.7, roughness: 0.3, emissive: 0x5a2208, emissiveIntensity: 0.4 })));
  head.position.set(0, -0.07, FASCIA_Z + 0.08);

  // ---- downspout (2x3 rectangular, offset elbows) ----------------------------
  const spout = new THREE.Group(); group.add(spout);
  const sMat = gutMat.clone(); sMat.clippingPlanes = [];
  function seg(a, b) {
    const va = new THREE.Vector3(OUTLET_X, a[0], a[1]), vb = new THREE.Vector3(OUTLET_X, b[0], b[1]);
    const len = va.distanceTo(vb);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.085, len + 0.02, 0.06), sMat);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    m.castShadow = true; m.receiveShadow = true; spout.add(m);
  }
  seg([-0.13, SPOUT_Z], [-0.3, SPOUT_Z]);
  seg([-0.3, SPOUT_Z], [-0.62, 0.05]);
  seg([-0.62, 0.05], [-2.04, 0.05]);
  seg([-2.04, 0.05], [-2.2, 0.33]);
  const block = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.62), new THREE.MeshStandardMaterial({ color: 0xb8b3a8, roughness: 0.9 }));
  block.position.set(OUTLET_X, GROUND + 0.035, 0.62); block.castShadow = block.receiveShadow = true; spout.add(block);
  [[0.05, -0.9], [0.05, -1.75]].forEach(([z, y]) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.07), hangMat.clone()); s.material.clippingPlanes = []; s.position.set(OUTLET_X, y, z); spout.add(s); });

  // ---- gutter guard (guard variant) ----------------------------------------
  let guard = null;
  if (variant === 'guard') {
    const a = guardAlpha(); a.repeat.set(L * 6, 1);
    guard = add(new THREE.Mesh(new THREE.PlaneGeometry(L, 0.165), new THREE.MeshStandardMaterial({ color: 0x9aa1a6, metalness: 0.8, roughness: 0.35, alphaMap: a, alphaTest: 0.5, side: THREE.DoubleSide })), true, false);
    guard.rotation.x = -Math.PI / 2 + 0.05; guard.position.set(0, -0.004, FASCIA_Z + 0.08);
  }

  // ---- leaves (clean + guard variants) -------------------------------------
  const NL = variant === 'install' ? 0 : stage.coarse ? 26 : 40;
  let leaves = null; const leaf = [];
  if (NL) {
    leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.065), new THREE.MeshStandardMaterial({ alphaMap: leafTex(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.8 }), NL);
    const cols = [0x8a4b1c, 0xa8641f, 0x6b3a17, 0xb88a2a, 0x5d4a22];
    for (let i = 0; i < NL; i++) {
      leaves.setColorAt(i, new THREE.Color(cols[i % cols.length]));
      leaf.push({ x: gx0 + 0.15 + Math.random() * (L - 0.3), r: Math.random() * 6.28, t: Math.random(), z: Math.random() });
    }
    leaves.castShadow = true; group.add(leaves);
  }
  const dummy = new THREE.Object3D();

  // ---- rain (streaks) + runoff (drops) ----------------------------------------
  const reduced = stage.reduced;
  const NR = reduced ? 0 : stage.coarse ? 340 : 620;
  const rpos = new Float32Array(NR * 6), rv = new Float32Array(NR);
  const roofY = (z) => EDGE.y + (EDGE.z - z) * Math.tan(PITCH);
  function spawnRain(i, anywhere) {
    const x = (Math.random() - 0.5) * 7, z = -1.6 + Math.random() * 4.2, y = anywhere ? GROUND + Math.random() * 5 : 2.8 + Math.random() * 0.6;
    const j = i * 6; rpos[j] = x; rpos[j + 1] = y; rpos[j + 2] = z; rpos[j + 3] = x - 0.015; rpos[j + 4] = y + 0.16; rpos[j + 5] = z;
    rv[i] = 7 + Math.random() * 2.5;
  }
  for (let i = 0; i < NR; i++) spawnRain(i, true);
  const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute('position', new THREE.BufferAttribute(rpos, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0xeef5fa, transparent: true, opacity: 0.5, depthWrite: false });
  const rain = new THREE.LineSegments(rgeo, rainMat); rain.frustumCulled = false; group.add(rain);

  const ND = reduced ? 0 : stage.coarse ? 190 : 340;
  const dpos = new Float32Array(ND * 3).fill(-99), dvel = new Float32Array(ND * 3), dph = new Uint8Array(ND), dt0 = new Float32Array(ND), ds = new Float32Array(ND);
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const drops = new THREE.Points(dgeo, new THREE.PointsMaterial({ size: stage.coarse ? 0.07 : 0.06, map: softDot(THREE), color: 0xdcecf5, transparent: true, opacity: 0.9, depthWrite: false }));
  drops.frustumCulled = false; drops.renderOrder = 3; group.add(drops);
  const sinP = Math.sin(PITCH), cosP = Math.cos(PITCH);
  function spawnDrop(i) { dph[i] = 0; ds[i] = Math.random() * 1.6; dpos[i * 3] = gx0 + 0.05 + Math.random() * (L - 0.1); dt0[i] = Math.random() * 0.4; }

  for (let i = 0; i < ND; i++) { spawnDrop(i); dph[i] = 6; dt0[i] = Math.random() * 2; }

  // ---- interaction ---------------------------------------------------------
  let yawT = 0, yaw = 0, rainT = 0.8, rainAmt = 0.8, clock = 0, pointerAt = -10;
  const hint = el.querySelector('[data-hint]');
  function onPointer(e) {
    if (e.pointerType === 'touch' && !e.isPrimary) return;
    const r = canvas.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1, ny = ((e.clientY - r.top) / r.height);
    yawT = clamp(nx, -1, 1) * 0.5;
    rainT = clamp(1.25 - ny * 1.1, 0.25, 1);
    pointerAt = clock;
    hint && hint.classList.add('is-done');
  }
  canvas.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('pointerdown', onPointer, { passive: true });

  // ---- camera / layout (copy stays readable beside or under the model) ------------
  const cams = CAMS[mode];
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), va = new THREE.Vector3(), vb = new THREE.Vector3();
  let layout = 'box', lastShift = -1, cFloat = 0;
  function applyOffset(force) {
    const { w, h } = stage.size;
    if (layout === 'side') { if (force) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); }
    else if (layout === 'bottom') {
      const shift = lerp(0.26, 0.14, clamp(cFloat / (cams.length - 1)));
      if (force || Math.abs(shift - lastShift) > 0.002) { lastShift = shift; camera.setViewOffset(w, h, 0, h * shift, w, h); }
    } else if (force) camera.clearViewOffset();
  }
  stage.onResize((size) => {
    layout = mode !== 'scroll' ? 'box' : window.innerWidth >= 1000 ? 'side' : 'bottom';
    camera.fov = size.aspect < 0.9 ? 44 : 32;
    applyOffset(true); camera.updateProjectionMatrix();
  });
  function camFor(c) {
    const n = cams.length;
    const s = Math.min(Math.max(0, n - 2), Math.floor(c)), f = n > 1 ? smoothstep(0.1, 0.9, c - s) : 0;
    const k0 = cams[s], k1 = cams[Math.min(n - 1, s + 1)];
    va.fromArray(k0.p).lerp(vb.fromArray(k1.p), f);
    camTgt.fromArray(k0.t).lerp(vb.fromArray(k1.t), f);
    const fit = lerp(k0.fit, k1.fit, f);
    const need = (fit * (layout === 'side' ? 1.5 : 1)) / (Math.tan((camera.fov * Math.PI) / 360) * stage.size.aspect);
    va.sub(camTgt); const d = va.length();
    camPos.copy(camTgt).addScaledVector(va.normalize(), Math.max(d, need));
  }

  // ---- frame loop --------------------------------------------------------------
  let form = mode === 'auto' ? 1 : 0, clog = variant === 'clean' ? 1 : 0, first = true, flow = 0;
  const CYCLE = 15;
  stage.onFrame((dt) => {
    clock += dt;
    let formT = form, clogT = clog;
    if (mode === 'scroll' && track) {
      const p = scrollProgress(track);
      formT = smoothstep(0.34, 0.62, p);
      cFloat = first ? p * (cams.length - 1) : damp(cFloat, p * (cams.length - 1), 5, dt || 1);
    } else if (!reduced) {
      const t = clock % CYCLE;
      if (variant === 'install') formT = t < 1.2 ? 0 : t < 6 ? (t - 1.2) / 4.8 : 1;
      if (variant === 'clean') clogT = t < 6 ? 1 : t < 7.6 ? 1 - (t - 6) / 1.6 : t < 13.4 ? 0 : (t - 13.4) / 1.6;
    } else { formT = 1; clogT = 0; }
    form = mode === 'scroll' ? (first ? formT : damp(form, formT, 8, dt)) : formT;
    clog = clogT;
    if (clock - pointerAt > 4) { yawT = mode === 'auto' && !reduced ? Math.sin(clock * 0.22) * 0.22 : 0; rainT = 0.8; }
    yaw = damp(yaw, yawT, 4, dt || 1); rainAmt = damp(rainAmt, rainT, 3, dt || 1);
    group.rotation.y = yaw;

    // gutter reveal by world-space clipping plane that follows the group
    const revealX = lerp(gx0 - 0.01, gx1 + 0.01, form);
    group.updateMatrixWorld();
    clip.set(new THREE.Vector3(-1, 0, 0), revealX).applyMatrix4(group.matrixWorld);
    head.visible = form > 0.002 && form < 0.998; head.position.x = revealX;
    caps[0].visible = form > 0.01; caps[1].visible = form > 0.995;
    spout.visible = form > 0.995;
    const done = form > 0.995;
    flow = damp(flow, done && clog < 0.5 ? rainAmt : 0, 2, dt || 1);
    troughMat.opacity = 0.15 + flow * 0.45 * (variant === 'clean' ? 1 - clog : 1) + clog * 0.35;
    if (variant === 'clean') troughMat.color.setHex(clog > 0.5 ? 0x6b6650 : 0x7fa6bb);
    wetMat.opacity = damp(wetMat.opacity, (1 - form) * 0.55 * rainAmt + (variant === 'clean' ? clog * 0.4 : 0), 1.2, dt || 1);

    // rain streaks
    const active = Math.floor(NR * rainAmt);
    for (let i = 0; i < NR; i++) {
      const j = i * 6;
      if (i >= active) { rpos[j + 1] = rpos[j + 4] = -99; continue; }
      if (rpos[j + 1] < -50) spawnRain(i, false);
      const dy = rv[i] * dt; rpos[j + 1] -= dy; rpos[j + 4] -= dy; rpos[j] -= dy * 0.09; rpos[j + 3] -= dy * 0.09;
      const z = rpos[j + 2];
      const floor = z < EDGE.z ? roofY(z) : GROUND;
      if (rpos[j + 1] < floor) spawnRain(i, false);
    }
    if (NR) rgeo.attributes.position.needsUpdate = true;
    rainMat.opacity = 0.3 + 0.35 * rainAmt;

    // runoff drops: roof -> edge -> (gutter -> downspout) or (sheet off the edge)
    for (let i = 0; i < ND; i++) {
      const k = i * 3; let x = dpos[k], y = dpos[k + 1], z = dpos[k + 2];
      switch (dph[i]) {
        case 6: dt0[i] -= dt; y = -99; if (dt0[i] <= 0 && Math.random() < rainAmt) spawnDrop(i); break;
        case 0: {
          ds[i] -= dt * 1.1;
          if (ds[i] <= 0) {
            ds[i] = 0;
            const covered = x < revealX;
            const blocked = covered && (variant === 'clean' && clog > 0.5);
            if (!covered) { dph[i] = 1; dvel[k] = 0; dvel[k + 1] = -0.4; dvel[k + 2] = 0.75 + Math.random() * 0.3; }
            else if (blocked) { dph[i] = 1; z = FASCIA_Z + 0.165; y = 0; dvel[k] = (Math.random() - 0.5) * 0.1; dvel[k + 1] = 0; dvel[k + 2] = 0.22 + Math.random() * 0.15; }
            else { dph[i] = 2; y = -0.1; z = FASCIA_Z + 0.06 + Math.random() * 0.05; }
          }
          if (dph[i] === 0) { x = dpos[k]; y = EDGE.y + ds[i] * sinP + 0.015; z = EDGE.z - ds[i] * cosP; }
          break;
        }
        case 1:
          dvel[k + 1] -= 9.8 * dt; x += dvel[k] * dt; y += dvel[k + 1] * dt; z += dvel[k + 2] * dt;
          if (y <= GROUND + 0.03) { dph[i] = 5; dt0[i] = 0.28; y = GROUND + 0.03; dvel[k] = (Math.random() - 0.5) * 1.2; dvel[k + 1] = 0.7 + Math.random() * 0.8; dvel[k + 2] = (Math.random() - 0.3) * 1.2; }
          break;
        case 2: {
          const toward = Math.sign(OUTLET_X - x) || 1;
          x += toward * dt * (1.3 + Math.random() * 0.2);
          if (Math.abs(x - OUTLET_X) < 0.05) { dph[i] = 3; dt0[i] = 0.55; y = -99; }
          break;
        }
        case 3: dt0[i] -= dt; if (dt0[i] <= 0) { dph[i] = 1; x = OUTLET_X + (Math.random() - 0.5) * 0.04; y = -2.2; z = 0.35; dvel[k] = (Math.random() - 0.5) * 0.15; dvel[k + 1] = -0.3; dvel[k + 2] = 0.9 + Math.random() * 0.3; } else y = -99; break;
        case 5:
          dt0[i] -= dt; dvel[k + 1] -= 9.8 * dt; x += dvel[k] * dt; y += dvel[k + 1] * dt; z += dvel[k + 2] * dt;
          if (dt0[i] <= 0) { dph[i] = 6; dt0[i] = Math.random() * 0.3; y = -99; }
          break;
      }
      dpos[k] = x; dpos[k + 1] = y; dpos[k + 2] = z;
    }
    if (ND) dgeo.attributes.position.needsUpdate = true;

    // leaves
    if (leaves) {
      for (let i = 0; i < NL; i++) {
        const lf = leaf[i]; let px, py, pz, s = 1, rx = -Math.PI / 2, rz = lf.r;
        if (variant === 'clean') {
          // packed in the trough; scooped up and out when cleaned
          const lift = clamp(1 - clog);
          px = lf.x; py = -0.1 + lf.z * 0.03 + lift * (0.5 + lf.t * 0.4); pz = FASCIA_Z + 0.04 + lf.z * 0.08 + lift * 0.3;
          s = 1 - smoothstep(0.4, 1, lift); rz += lift * 3;
        } else {
          // slide down the roof, across the guard, off the front, fall, repeat
          lf.t = reduced ? lf.t : (lf.t + dt * (0.05 + lf.z * 0.03)) % 1;
          const t = lf.t;
          if (t < 0.55) { const d = (1 - t / 0.55) * 1.2; px = lf.x; py = EDGE.y + d * sinP + 0.02; pz = EDGE.z - d * cosP; rx = -Math.PI / 2 + PITCH; }
          else if (t < 0.7) { const f = (t - 0.55) / 0.15; px = lf.x; py = 0.006; pz = EDGE.z + f * 0.16; }
          else { const f = (t - 0.7) / 0.3; px = lf.x + Math.sin(f * 9 + lf.r) * 0.12; py = lerp(0.006, GROUND + 0.02, f * f); pz = FASCIA_Z + 0.17 + f * 0.6; rz += f * 8; rx += Math.sin(f * 7) * 0.8; }
        }
        dummy.position.set(px, py, pz); dummy.rotation.set(rx, 0, rz); dummy.scale.setScalar(Math.max(0.001, s)); dummy.updateMatrix();
        leaves.setMatrixAt(i, dummy.matrix);
      }
      leaves.instanceMatrix.needsUpdate = true;
    }

    applyOffset(false);
    camFor(mode === 'scroll' ? cFloat : 0);
    camera.position.copy(camPos); camera.lookAt(camTgt);
    if (dt > 0) first = false;
  });

  stage.start();
  el.classList.add('is-live');
}
