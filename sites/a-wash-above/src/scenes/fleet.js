// "A wash above": a white box truck (or, on service pages, a vinyl-sided wall
// or a concrete driveway) covered in grime that is washed clean as the visitor
// scrolls, or by their own pointer / finger. Primitives + procedural textures.
import { createStage, THREE, clamp, lerp, smoothstep, damp, scrollProgress } from '../lib/stage.js';
import { surfaceMaps, grimeMap, softDot, fbm } from '../lib/textures.js';

function hash(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const frac = (v) => v - Math.floor(v);
const sm = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// fn(u, v, x, y) -> [r, g, b, a, height]; v runs top -> bottom
function paint(w, h, fn, wantHeight) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h);
  let hc, hctx, himg;
  if (wantHeight) { hc = document.createElement('canvas'); hc.width = w; hc.height = h; hctx = hc.getContext('2d'); himg = hctx.createImageData(w, h); }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const p = fn(x / w, y / h, x, y);
    img.data[i] = clamp(p[0]) * 255; img.data[i + 1] = clamp(p[1]) * 255; img.data[i + 2] = clamp(p[2]) * 255; img.data[i + 3] = clamp(p[3]) * 255;
    if (wantHeight) { const g = clamp(p[4]) * 255; himg.data[i] = himg.data[i + 1] = himg.data[i + 2] = g; himg.data[i + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0); if (wantHeight) hctx.putImageData(himg, 0, 0);
  return [c, hc];
}
const tex = (c, srgb, aniso) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
const small = () => Math.min(innerWidth, innerHeight) < 600;

// Painted aluminium cargo-box side: vertical posts, top and bottom rails, rivets.
function boxSide(u, v, x, y) {
  const rib = frac(u * 12);
  let b = 0.95 + (fbm(u * 6, v * 3, 4, 3) - 0.5) * 0.03, h = 0.5;
  if (rib < 0.018) { b *= 0.8; h = 0.85; } else if (rib < 0.04) { b *= 0.93; h = 0.7; }
  const rail = v < 0.045 || v > 0.955;
  if (rail) {
    b = 0.78 + (hash(x, y, 2) - 0.5) * 0.06; h = 0.75;
    const rv = frac(u * 60), ry = v < 0.5 ? v / 0.045 : (1 - v) / 0.045;
    if (Math.hypot((rv - 0.5) * 2.2, (ry - 0.5) * 1.1) < 0.35) { b = 0.9; h = 1; }
  }
  return [b * 0.985, b * 0.985, b * 0.97, 1, h];
}
// Road film (heaviest low down), drips from the top rail, lovebug splatter at the front.
function boxGrime(u, v, x, y) {
  const film = sm(0.15, 1.0, v) * 0.7 + 0.18;
  const streak = fbm(u * 46, v * 1.6, 12, 3);
  const patch = fbm(u * 4, v * 3, 31, 4);
  let a = clamp(film * (0.55 + 0.6 * patch) + (streak - 0.45) * 0.5 * (1 - v * 0.5), 0, 0.92);
  const g = fbm(u * 10, v * 10, 3, 2);
  let col = [0.3 + g * 0.08, 0.28 + g * 0.07, 0.24 + g * 0.05];
  const C = 11, cx = Math.floor(x / C), cy = Math.floor(y / C);
  const dens = 0.9 * sm(0.55, 1, u) * (1 - sm(0.75, 1, v));
  if (hash(cx, cy, 7) < dens * 0.55) {
    const px = (hash(cx, cy, 1) * 0.7 + 0.15) * C, py = (hash(cx, cy, 2) * 0.7 + 0.15) * C;
    const dx = (x % C) - px, dy = (y % C) - py, r = 1.1 + 1.6 * hash(cx, cy, 3);
    const d = dx > 0 ? Math.hypot(dx, dy) : Math.hypot(dx * 0.35, dy * 1.2);
    if (d < r) { col = [0.13, 0.11, 0.08]; a = 0.95; }
    else if (d < r + 1.2) { col = [0.24, 0.22, 0.17]; a = Math.max(a, 0.7); }
  }
  return [col[0], col[1], col[2], a];
}

function mats() {
  return {
    white: new THREE.MeshStandardMaterial({ color: 0xf0f0ec, roughness: 0.42 }),
    grey: new THREE.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.6, metalness: 0.2 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x17181a, roughness: 0.92 }),
    rim: new THREE.MeshStandardMaterial({ color: 0xc8ccd0, metalness: 1, roughness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0x1b2730, roughness: 0.06, metalness: 0.1, clearcoat: 1 }),
    lamp: new THREE.MeshStandardMaterial({ color: 0xfff6df, emissive: 0xfff1cc, emissiveIntensity: 0.4, roughness: 0.2 }),
    tail: new THREE.MeshStandardMaterial({ color: 0xb21f2c, emissive: 0x5a0b12, roughness: 0.3 }),
  };
}
function box(g, w, h, d, mat, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function concreteSlab(aniso, w, d, y) {
  const m = surfaceMaps(THREE, 'concrete', w / d, aniso);
  m.map.wrapS = m.map.wrapT = m.bumpMap.wrapS = m.bumpMap.wrapT = THREE.RepeatWrapping;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), new THREE.MeshStandardMaterial({ map: m.map, bumpMap: m.bumpMap, bumpScale: 0.6, roughness: 0.92, color: 0xe8e4dc }));
  slab.position.y = y - 0.06; slab.receiveShadow = true; return slab;
}

// ---- subjects ---------------------------------------------------------------
function truck(aniso) {
  const M = mats(), root = new THREE.Group();
  const W = 4.2, H = 2.1;
  const bx = -0.6, by = 0.95 + H / 2;
  box(root, W, H, 2.1, M.white, bx, by, 0);
  const [c, hc] = paint(small() ? 640 : 896, small() ? 320 : 448, boxSide, true);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshPhysicalMaterial({ map: tex(c, true, aniso), bumpMap: tex(hc, false, aniso), bumpScale: 1.2, roughness: 0.38, clearcoat: 0.4, clearcoatRoughness: 0.35 }));
  panel.position.set(bx, by, 1.053); panel.receiveShadow = true; root.add(panel);
  box(root, 0.06, H, 2.12, M.grey, bx - W / 2, by, 0);                 // rear door frame
  box(root, 0.05, 0.16, 0.1, M.tail, bx - W / 2 - 0.03, 1.25, 0.9);
  box(root, 0.05, 0.16, 0.1, M.tail, bx - W / 2 - 0.03, 1.25, -0.9);
  box(root, 6.4, 0.24, 1.0, M.grey, 0.1, 0.78, 0);                     // chassis
  box(root, 0.5, 0.12, 2.0, M.grey, bx - W / 2 + 0.2, 0.62, 0);        // rear bumper
  // cab
  box(root, 1.6, 1.1, 2.0, M.white, 2.42, 1.15, 0);
  box(root, 1.2, 0.9, 1.96, M.white, 2.2, 2.15, 0);
  const ws = box(root, 0.05, 0.94, 1.9, M.glass, 3.0, 2.15, 0); ws.rotation.z = Math.atan2(0.3, 0.88);
  box(root, 0.86, 0.56, 0.02, M.glass, 2.22, 2.22, 0.985);
  box(root, 0.86, 0.56, 0.02, M.glass, 2.22, 2.22, -0.985);
  box(root, 0.08, 0.5, 1.6, M.grey, 3.24, 1.05, 0);                    // grille
  box(root, 0.22, 0.2, 2.06, M.grey, 3.27, 0.62, 0);                   // bumper
  box(root, 0.06, 0.16, 0.34, M.lamp, 3.24, 1.42, 0.72);
  box(root, 0.06, 0.16, 0.34, M.lamp, 3.24, 1.42, -0.72);
  box(root, 0.04, 0.05, 0.36, M.grey, 2.85, 2.0, 1.16);                // mirror arm
  box(root, 0.06, 0.34, 0.16, M.grey, 2.85, 2.0, 1.32);
  // wheels
  const tireG = new THREE.CylinderGeometry(0.46, 0.46, 0.34, 36), rimG = new THREE.CylinderGeometry(0.27, 0.27, 0.36, 24), hubG = new THREE.CylinderGeometry(0.09, 0.09, 0.4, 12);
  for (const x of [2.5, -1.55, -2.3]) for (const z of [0.86, -0.86]) {
    const w = new THREE.Group(); w.position.set(x, 0.46, z); w.rotation.x = Math.PI / 2;
    const t = new THREE.Mesh(tireG, M.tire); t.castShadow = true; w.add(t);
    w.add(new THREE.Mesh(rimG, M.rim)); w.add(new THREE.Mesh(hubG, M.grey)); root.add(w);
  }
  root.add(concreteSlab(aniso, 9, 4.6, 0));
  return {
    root, panel, W, H, rot: -0.32, ground: -0.14, away: [0.25, 0.32, 1], fan: 0.42, sprayOpacity: 0.48,
    grime: () => tex(paint(small() ? 448 : 640, small() ? 224 : 320, boxGrime, false)[0], true, aniso),
    shadow: 6.5,
    cams: [
      { p: [4.2, 3.4, 11.5], t: [-0.15, 1.5, 0], fit: 4.3 },
      { p: [-1.2, 2.4, 6.2], t: [-0.7, 1.9, 0.7], fit: 2.5 },
      { p: [1.6, 2.6, 8.2], t: [0, 1.8, 0.4], fit: 3.6 },
      { p: [2.6, 3.2, 11], t: [-0.3, 1.5, 0], fit: 4.5 },
    ],
  };
}

function wall(aniso) {
  const M = mats(), root = new THREE.Group();
  const W = 4.2, H = 2.8;
  const maps = surfaceMaps(THREE, 'siding', W / H, aniso);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 1.8, roughness: 0.6, color: 0xf1efe6 }));
  panel.receiveShadow = true; root.add(panel);
  box(root, W, H, 0.14, new THREE.MeshStandardMaterial({ color: 0xdedbd0, roughness: 0.7 }), 0, 0, -0.072);
  // window
  const wx = 0.55, wy = 0.18, ww = 1.15, wh = 1.3, f = 0.09;
  const trim = new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.5 });
  box(root, ww + f * 2, f, 0.09, trim, wx, wy + wh / 2 + f / 2, 0.045);
  box(root, ww + f * 3, f * 1.2, 0.13, trim, wx, wy - wh / 2 - f / 2, 0.065);
  box(root, f, wh, 0.09, trim, wx - ww / 2 - f / 2, wy, 0.045);
  box(root, f, wh, 0.09, trim, wx + ww / 2 + f / 2, wy, 0.045);
  box(root, ww, 0.04, 0.05, trim, wx, wy, 0.04);
  box(root, 0.04, wh, 0.05, trim, wx, wy, 0.04);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), M.glass); gl.position.set(wx, wy, 0.012); root.add(gl);
  // gutter, downspout, footing
  box(root, W + 0.2, 0.16, 0.18, trim, 0, H / 2 + 0.06, 0.1);
  box(root, 0.11, H + 0.1, 0.09, trim, -W / 2 + 0.25, 0, 0.12);
  box(root, W + 0.1, 0.3, 0.32, new THREE.MeshStandardMaterial({ color: 0xa9a59c, roughness: 0.95 }), 0, -H / 2 - 0.15, 0.06);
  return {
    root, panel, W, H, rot: -0.38, ground: -H / 2 - 0.3, away: [0.24, 0.3, 1], fan: 0.5, sprayOpacity: 0.42, shadow: 5,
    grime: () => grimeMap(THREE, 'siding', W / H, aniso),
    cams: [{ p: [2.6, 0.5, 7.4], t: [0, -0.05, 0], fit: 2.65 }],
  };
}

function driveway(aniso) {
  const root = new THREE.Group();
  const W = 4.2, H = 2.8;
  const maps = surfaceMaps(THREE, 'concrete', W / H, aniso);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 1, roughness: 0.93 }));
  panel.rotation.x = -Math.PI / 2; panel.receiveShadow = true; root.add(panel);
  box(root, W, 0.3, H, new THREE.MeshStandardMaterial({ color: 0x9c978d, roughness: 0.95 }), 0, -0.152, 0);
  box(root, W + 0.2, 0.22, 0.28, new THREE.MeshStandardMaterial({ color: 0xbcb7ac, roughness: 0.9 }), 0, 0.05, -H / 2 - 0.14);
  const lawn = new THREE.MeshStandardMaterial({ color: 0x5b7f3c, roughness: 1 });
  box(root, W + 0.2, 0.1, 0.9, lawn, 0, -0.02, -H / 2 - 0.73);
  box(root, 0.7, 0.1, H + 1.2, lawn, -W / 2 - 0.36, -0.02, -0.35);
  return {
    root, panel, W, H, rot: -0.42, ground: -0.32, away: [0.22, -0.42, 1], fan: 0.26, sprayOpacity: 0.6, shadow: 5,
    grime: () => grimeMap(THREE, 'concrete', W / H, aniso),
    cams: [{ p: [3.6, 3.3, 5.4], t: [0, 0, 0], fit: 2.7 }],
  };
}

const SUBJECTS = { truck, siding: wall, concrete: driveway };

function buildWand() {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.24 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x15181b, metalness: 0.3, roughness: 0.55 });
  const accent = new THREE.MeshStandardMaterial({ color: 0xc2305d, metalness: 0.1, roughness: 0.4 });
  const add = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; g.add(m); return m; };
  add(new THREE.CylinderGeometry(0.014, 0.034, 0.07, 20), dark, 0, 0.035, 0);
  add(new THREE.CylinderGeometry(0.036, 0.036, 0.1, 20), accent, 0, 0.12, 0);
  add(new THREE.CylinderGeometry(0.026, 0.026, 1.45, 16), metal, 0, 0.89, 0);
  add(new THREE.CylinderGeometry(0.034, 0.034, 0.07, 20), accent, 0, 1.56, 0);
  add(new THREE.BoxGeometry(0.085, 0.36, 0.12), dark, 0, 1.78, 0);
  add(new THREE.BoxGeometry(0.075, 0.3, 0.095), dark, 0, 1.76, 0.15, -0.55);
  add(new THREE.CylinderGeometry(0.026, 0.026, 0.3, 14), dark, 0, 2.08, 0);
  return g;
}
function buildSpray(fan) {
  const h = 0.62;
  const c = document.createElement('canvas'); c.width = 4; c.height = 64;
  const ctx = c.getContext('2d'); const gr = ctx.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, '#999'); gr.addColorStop(1, '#222');
  ctx.fillStyle = gr; ctx.fillRect(0, 0, 4, 64);
  const mat = new THREE.MeshBasicMaterial({ color: 0xbfe6ea, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, alphaMap: new THREE.CanvasTexture(c) });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(fan, h, 28, 1, true), mat);
  cone.position.y = -h / 2; cone.scale.z = 0.28; cone.renderOrder = 3;
  return { cone, mat, h };
}

export function mount(el) {
  const canvas = el.querySelector('canvas');
  const kind = el.dataset.surface in SUBJECTS ? el.dataset.surface : 'truck';
  const mode = el.dataset.mode === 'scroll' ? 'scroll' : 'auto';
  const track = mode === 'scroll' ? document.querySelector(el.dataset.track) : null;

  let stage;
  try { stage = createStage(el, canvas, { exposure: 1.0 }); } catch (e) { return; }
  const { scene, camera, renderer, key } = stage;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const S = SUBJECTS[kind](aniso);
  const { W, H, panel } = S;
  Object.assign(key.shadow.camera, { left: -S.shadow, right: S.shadow, top: S.shadow, bottom: -S.shadow, far: 30 });
  key.position.set(-4, 8, 5); key.shadow.camera.updateProjectionMatrix();
  const fill = new THREE.HemisphereLight(0xfff8ec, 0x8a8068, 0.5); scene.add(fill);

  const group = new THREE.Group();
  group.rotation.y = S.rot; group.add(S.root); scene.add(group);
  if (kind === 'truck') group.position.y = -1.5;

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = S.ground; ground.receiveShadow = true; group.add(ground);

  // grime layer: a child of the washable panel; its alphaMap is the wash mask
  const mw = 256, mh = Math.round(256 / (W / H));
  const mcan = document.createElement('canvas'); mcan.width = mw; mcan.height = mh;
  const mctx = mcan.getContext('2d');
  const maskTex = new THREE.CanvasTexture(mcan);
  const grimeMat = new THREE.MeshStandardMaterial({ map: S.grime(), alphaMap: maskTex, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const grime = new THREE.Mesh(new THREE.PlaneGeometry(W, H), grimeMat);
  grime.position.z = 0.004; grime.receiveShadow = true; grime.renderOrder = 1; panel.add(grime);

  // wand, spray and mist live in the panel's own space (z = out of the surface)
  const wand = buildWand(), spray = buildSpray(S.fan);
  wand.add(spray.cone); panel.add(wand);
  const away = new THREE.Vector3(...S.away).normalize();
  wand.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), away);
  scene.updateMatrixWorld(true);
  const q = new THREE.Quaternion(); panel.getWorldQuaternion(q);
  const grav = new THREE.Vector3(0, -2.2, 0).applyQuaternion(q.invert());

  const N = stage.reduced ? 0 : (stage.coarse ? 60 : 120);
  const mpos = new Float32Array(N * 3).fill(-99), mvel = new Float32Array(N * 3), mlife = new Float32Array(N);
  const mgeo = new THREE.BufferGeometry(); mgeo.setAttribute('position', new THREE.BufferAttribute(mpos, 3));
  const mist = new THREE.Points(mgeo, new THREE.PointsMaterial({ size: 0.2, map: softDot(THREE), transparent: true, opacity: 0.7, depthWrite: false, color: 0xd6f0f0 }));
  mist.frustumCulled = false; mist.renderOrder = 4; panel.add(mist);

  // ---- wash mask: rows from the top down, plus pointer strokes ----
  const rows = 5, rowH = mh / rows;
  let strokes = [], strokePts = 0, maskDirty = true, drawn = -1;
  function drawMask(p) {
    mctx.shadowBlur = 0; mctx.fillStyle = '#fff'; mctx.fillRect(0, 0, mw, mh);
    mctx.strokeStyle = '#000'; mctx.lineCap = 'round'; mctx.lineJoin = 'round';
    mctx.shadowColor = '#000'; mctx.shadowBlur = 7; mctx.lineWidth = rowH * 1.04;
    const t = p * rows, full = Math.min(rows, Math.floor(t + 1e-6));
    for (let k = 0; k < rows; k++) {
      const y = (k + 0.5) * rowH; let a, b;
      if (k < full) { a = -20; b = mw + 20; }
      else if (k === full && t - full > 0.004) { const f = t - full; if (k % 2 === 0) { a = -20; b = f * mw; } else { a = mw + 20; b = (1 - f) * mw; } }
      else continue;
      mctx.beginPath(); mctx.moveTo(a, y); mctx.lineTo(b, y); mctx.stroke();
    }
    mctx.lineWidth = rowH * 0.85;
    for (const s of strokes) {
      mctx.beginPath(); mctx.moveTo(s[0], s[1]);
      if (s.length === 2) mctx.lineTo(s[0] + 0.1, s[1]);
      for (let i = 2; i < s.length; i += 2) mctx.lineTo(s[i], s[i + 1]);
      mctx.stroke();
    }
    maskTex.needsUpdate = true; drawn = p; maskDirty = false;
  }
  function headUV(p) {
    const t = clamp(p) * rows, row = Math.min(rows - 1, Math.floor(t)), f = clamp(t - row);
    return [row % 2 === 0 ? f : 1 - f, (row + 0.5) / rows];
  }

  // ---- pointer washing ----
  let clock = 0;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let pointerAt = -10, pointerUV = [0.5, 0.5], newStroke = true, touched = false;
  const hint = el.querySelector('[data-hint]');
  function onPointer(e) {
    if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.isPrimary) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(panel, false)[0];
    if (!hit) { newStroke = true; return; }
    const x = hit.uv.x * mw, y = (1 - hit.uv.y) * mh;
    if (newStroke || !strokes.length) { strokes.push([x, y]); newStroke = false; } else strokes[strokes.length - 1].push(x, y);
    strokePts++;
    if (strokePts > 700) { strokePts -= strokes[0].length / 2; strokes.shift(); }
    pointerUV = [hit.uv.x, 1 - hit.uv.y]; pointerAt = clock; maskDirty = true;
    if (!touched) { touched = true; hint && hint.classList.add('is-done'); }
  }
  canvas.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('pointerdown', (e) => { newStroke = true; onPointer(e); }, { passive: true });
  canvas.addEventListener('pointerleave', () => { newStroke = true; }, { passive: true });

  // ---- camera ----
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  const lift = kind === 'truck' ? -1.5 : 0;
  let layout = 'box', lastShift = -1, cFloat = 0;
  function applyOffset(force) {
    const { w, h } = stage.size;
    if (layout === 'side') { if (force) camera.setViewOffset(w, h, -w * 0.2, 0, w, h); }
    else if (layout === 'bottom') {
      const shift = lerp(0.28, 0.16, clamp(cFloat));
      if (force || Math.abs(shift - lastShift) > 0.002) { lastShift = shift; camera.setViewOffset(w, h, 0, h * shift, w, h); }
    } else if (force) camera.clearViewOffset();
  }
  stage.onResize((size) => {
    layout = mode !== 'scroll' ? 'box' : window.innerWidth >= 1000 ? 'side' : 'bottom';
    camera.fov = size.aspect < 0.9 ? 42 : 32;
    applyOffset(true); camera.updateProjectionMatrix();
  });
  function camFor(c) {
    const n = S.cams.length;
    const seg = Math.min(Math.max(0, n - 2), Math.floor(c)), f = n > 1 ? smoothstep(0.1, 0.9, c - seg) : 0;
    const k0 = S.cams[seg], k1 = S.cams[Math.min(n - 1, seg + 1)];
    a.fromArray(k0.p).lerp(b.fromArray(k1.p), f);
    camTgt.fromArray(k0.t).lerp(b.fromArray(k1.t), f);
    a.y += lift; camTgt.y += lift;
    const fit = lerp(k0.fit, k1.fit, f);
    const need = (fit * (layout === 'side' ? 1.5 : 1)) / (Math.tan((camera.fov * Math.PI) / 360) * stage.size.aspect);
    a.sub(camTgt); const d = a.length();
    camPos.copy(camTgt).addScaledVector(a.normalize(), Math.max(d, need));
  }

  // ---- frame loop ----
  let wash = mode === 'auto' && stage.reduced ? 0.55 : 0, sprayAmt = 0, first = true;
  const head = new THREE.Vector3(), tgt = new THREE.Vector3();
  const CYCLE = 15, baseY = group.position.y;
  stage.onFrame((dt) => {
    clock += dt;
    let target = wash, active = false;
    if (mode === 'scroll' && track) {
      const p = scrollProgress(track);
      target = p < 0.28 ? 0 : p < 0.48 ? lerp(0, 0.12, (p - 0.28) / 0.2) : p < 0.8 ? lerp(0.12, 0.88, (p - 0.48) / 0.32) : lerp(0.88, 1, clamp((p - 0.8) / 0.1));
      active = target > 0.004 && target < 0.996;
      cFloat = damp(cFloat, p * (S.cams.length - 1), 5, dt || 1);
    } else if (!stage.reduced) {
      const t = clock % CYCLE;
      if (t < 1.4) { target = 0; grimeMat.opacity = 1; }
      else if (t < 10.4) { target = (t - 1.4) / 9; active = true; grimeMat.opacity = 1; }
      else if (t < 13.6) { target = 1; }
      else { if (wash !== 0) { wash = 0; strokes = []; strokePts = 0; maskDirty = true; } target = 0; grimeMat.opacity = (t - 13.6) / 1.4; }
    }
    if (mode === 'auto' && !stage.reduced) wash = target > wash ? Math.min(target, wash + dt * 0.5 + (target - wash)) : target;
    else if (mode === 'scroll') wash = first ? target : damp(wash, target, 7, dt);
    if (maskDirty || Math.abs(wash - drawn) > 0.0015) drawMask(wash);

    const byPointer = clock - pointerAt < 1.1;
    const uv = byPointer ? pointerUV : headUV(wash);
    tgt.set((uv[0] - 0.5) * W, (0.5 - uv[1]) * H, 0);
    if (first) head.copy(tgt); else head.lerp(tgt, 1 - Math.exp(-(byPointer ? 16 : 9) * dt));
    const spraying = (byPointer || active) && !stage.reduced;
    sprayAmt = damp(sprayAmt, spraying ? 1 : 0, 6, dt);
    wand.position.copy(head).addScaledVector(away, spray.h + (1 - sprayAmt) * 1.3);
    wand.visible = sprayAmt > 0.02 || spraying;
    spray.mat.opacity = S.sprayOpacity * sprayAmt * (0.85 + 0.15 * Math.sin(clock * 40));
    spray.cone.scale.x = 1 + 0.05 * Math.sin(clock * 23);

    for (let i = 0; i < N; i++) {
      const j = i * 3; mlife[i] -= dt;
      if (mlife[i] <= 0) {
        if (spraying && Math.random() < 0.5) {
          mlife[i] = 0.35 + Math.random() * 0.5;
          mpos[j] = head.x + (Math.random() - 0.5) * 0.3; mpos[j + 1] = head.y + (Math.random() - 0.5) * 0.14; mpos[j + 2] = 0.03;
          mvel[j] = (Math.random() - 0.5) * 1.5; mvel[j + 1] = (Math.random() - 0.5) * 1.5; mvel[j + 2] = 0.5 + Math.random() * 1.1;
        } else mpos[j + 2] = -99;
      } else {
        mvel[j] += grav.x * dt; mvel[j + 1] += grav.y * dt; mvel[j + 2] += grav.z * dt;
        mpos[j] += mvel[j] * dt; mpos[j + 1] += mvel[j + 1] * dt; mpos[j + 2] += mvel[j + 2] * dt;
      }
    }
    if (N) mgeo.attributes.position.needsUpdate = true;

    if (!stage.reduced && kind !== 'truck') group.position.y = baseY + Math.sin(clock * 0.7) * 0.03;
    applyOffset(false);
    camFor(mode === 'scroll' ? cFloat : 0);
    if (mode === 'auto' && !stage.reduced) camPos.x += Math.sin(clock * 0.25) * 0.35;
    camera.position.copy(camPos); camera.lookAt(camTgt);
    if (dt > 0) first = false;
  });

  stage.start();
  el.classList.add('is-live');
}
