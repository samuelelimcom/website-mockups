// "The shine line": a real-time 3D corner of the customer's own home (kitchen
// counter, bathroom tile or an oak floor) that is wiped clean as the visitor
// scrolls, or by their own pointer / finger.
import { createStage, THREE, clamp, lerp, smoothstep, damp, scrollProgress } from '../lib/stage.js';
import { surfaceTex, filmTex, glintTex } from './clean-textures.js';

const W = 4.2, H = 2.8;

const CFG = {
  counter: {
    thick: 0.16, rot: [0, -0.42], side: 0xe9e3d8, ground: -1.16, v0: 0.22, glint: 0xffc24a,
    mat: { roughness: 0.13, clearcoat: 0.55, clearcoatRoughness: 0.08, bump: 0.25 },
    cams: [
      { p: [3.5, 3.0, 5.6], t: [0, 0.12, -0.1], fit: 2.75 },
      { p: [-1.9, 1.05, 2.5], t: [-0.75, 0, 0.35], fit: 1.05 },
      { p: [2.9, 2.8, 4.7], t: [0, 0.1, 0], fit: 2.6 },
      { p: [0.3, 5.6, 4.6], t: [0, 0.15, -0.15], fit: 3.0 },
    ],
  },
  tile: {
    thick: 0.12, rot: [Math.PI / 2 - 0.05, -0.36], side: 0xd9d5ca, ground: -1.75, v0: 0, glint: 0xffffff,
    mat: { roughness: 0.1, clearcoat: 0.8, clearcoatRoughness: 0.06, bump: 2.4 },
    cams: [{ p: [2.6, 0.5, 7.2], t: [0, -0.05, 0], fit: 2.6 }],
  },
  floor: {
    thick: 0.14, rot: [0.06, -0.5], side: 0x6d4b2b, ground: -0.42, v0: 0, glint: 0xfff0c4,
    mat: { roughness: 0.34, clearcoat: 0.3, clearcoatRoughness: 0.3, bump: 1.3 },
    cams: [{ p: [2.5, 3.1, 6.0], t: [0, 0.22, -0.1], fit: 2.7 }],
  },
};

const std = (color, roughness = 0.6, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
function put(parent, geo, mat, x, y, z, shadow = true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
}

// ---- tools: origin is the point of contact, +y is away from the surface ----
function buildCloth() {
  const g = new THREE.Group();
  const a = std(0xe8674f, 1), b = std(0xd9573f, 1);
  put(g, new THREE.BoxGeometry(0.52, 0.035, 0.38), b, 0, 0.018, 0);
  put(g, new THREE.BoxGeometry(0.5, 0.035, 0.36), a, 0.012, 0.052, -0.008).rotation.y = 0.05;
  put(g, new THREE.BoxGeometry(0.26, 0.03, 0.34), a, -0.11, 0.084, 0.004).rotation.y = -0.06;
  return g;
}
function buildSponge() {
  const g = new THREE.Group();
  put(g, new THREE.BoxGeometry(0.46, 0.13, 0.28), std(0xf4c95d, 0.95), 0, 0.065, 0);
  put(g, new THREE.BoxGeometry(0.46, 0.05, 0.28), std(0x2f7d6d, 1), 0, 0.155, 0);
  return g;
}
function buildMop() {
  const g = new THREE.Group();
  put(g, new THREE.BoxGeometry(0.98, 0.045, 0.34), std(0x2f7d6d, 1), 0, 0.023, 0);
  put(g, new THREE.BoxGeometry(0.92, 0.03, 0.28), std(0xdfe3e6, 0.35, 0.6), 0, 0.06, 0);
  put(g, new THREE.SphereGeometry(0.045, 16, 12), std(0x1d2b33, 0.5), 0, 0.1, 0);
  const pole = new THREE.Group();
  put(pole, new THREE.CylinderGeometry(0.022, 0.022, 2.5, 14), std(0xdfe3e6, 0.25, 1), 0, 1.25, 0);
  put(pole, new THREE.CylinderGeometry(0.03, 0.03, 0.42, 14), std(0xe8674f, 0.6), 0, 2.3, 0);
  pole.position.y = 0.1;
  pole.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.2, 1, 0.5).normalize());
  g.add(pole);
  return g;
}

// ---- surroundings that make the sample read as a room ----------------------
function dressCounter(group, maps, floorMaps) {
  // cabinet below, tiled backsplash behind
  put(group, new THREE.BoxGeometry(W - 0.14, 0.92, H - 0.2), std(0x1f5c50, 0.55), 0, -0.16 - 0.46, -0.04);
  for (const x of [-1.05, 0, 1.05]) put(group, new THREE.BoxGeometry(0.26, 0.03, 0.03), std(0xd8c7a0, 0.3, 1), x, -0.38, H / 2 - 0.12, false);
  const tileMat = new THREE.MeshPhysicalMaterial({ map: maps.map, bumpMap: maps.bumpMap, bumpScale: 2.2, roughness: 0.12, clearcoat: 0.7 });
  const splash = new THREE.Mesh(new THREE.PlaneGeometry(W, 1.25), tileMat);
  splash.position.set(0, 0.625, -H / 2 + 0.001); splash.receiveShadow = true; group.add(splash);
  put(group, new THREE.BoxGeometry(W, 1.25 + 0.16, 0.1), std(0xe9e3d8, 0.9), 0, 0.545, -H / 2 - 0.05);

  // spray bottle
  const b = new THREE.Group(); b.position.set(-1.5, 0, -1.08); b.rotation.y = 0.5;
  put(b, new THREE.CylinderGeometry(0.12, 0.135, 0.4, 24), new THREE.MeshPhysicalMaterial({ color: 0xbfe5da, roughness: 0.2, transmission: 0.5, thickness: 0.3 }), 0, 0.2, 0);
  put(b, new THREE.CylinderGeometry(0.05, 0.11, 0.1, 20), std(0xf6f2ea, 0.4), 0, 0.45, 0);
  put(b, new THREE.BoxGeometry(0.22, 0.08, 0.09), std(0xf6f2ea, 0.4), 0.05, 0.54, 0);
  put(b, new THREE.BoxGeometry(0.04, 0.13, 0.05), std(0xe8674f, 0.5), 0.07, 0.44, 0);
  group.add(b);

  // potted plant
  const p = new THREE.Group(); p.position.set(1.52, 0, -1.02);
  put(p, new THREE.CylinderGeometry(0.19, 0.14, 0.27, 28), std(0xf6f2ea, 0.35), 0, 0.135, 0);
  put(p, new THREE.CylinderGeometry(0.17, 0.17, 0.02, 28), std(0x3a2a1c, 1), 0, 0.262, 0, false);
  const leafMat = std(0x3f8a62, 0.55), leafGeo = new THREE.SphereGeometry(0.2, 14, 10);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.3, tilt = 0.5 + (i % 3) * 0.22, len = 0.85 + (i % 4) * 0.12;
    const leaf = new THREE.Mesh(leafGeo, leafMat);
    leaf.scale.set(0.34, len, 0.08);
    const dir = new THREE.Vector3(Math.cos(a) * Math.sin(tilt), Math.cos(tilt), Math.sin(a) * Math.sin(tilt));
    leaf.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    leaf.rotateY(a);
    leaf.position.copy(dir).multiplyScalar(0.2 * len * 0.9).add(new THREE.Vector3(0, 0.26, 0));
    leaf.castShadow = true; p.add(leaf);
  }
  group.add(p);

  // oak cutting board leaning on the backsplash
  const board = put(group, new THREE.BoxGeometry(0.62, 0.86, 0.05), new THREE.MeshStandardMaterial({ map: floorMaps.map, roughness: 0.55 }), 0.5, 0.44, -1.27);
  board.rotation.x = -0.14;
}
function dressFloor(group) {
  put(group, new THREE.BoxGeometry(W, 1.15, 0.1), std(0xf4eee3, 0.92), 0, 0.575, -H / 2 - 0.05);
  put(group, new THREE.BoxGeometry(W, 0.24, 0.05), std(0xffffff, 0.45), 0, 0.12, -H / 2 + 0.025);
  put(group, new THREE.BoxGeometry(W, 0.03, 0.07), std(0xffffff, 0.45), 0, 0.255, -H / 2 + 0.035);
}

export function mount(el) {
  const canvas = el.querySelector('canvas');
  const kind = el.dataset.surface in CFG ? el.dataset.surface : 'counter';
  const cfg = CFG[kind];
  const mode = el.dataset.mode === 'scroll' ? 'scroll' : 'auto';
  const track = mode === 'scroll' ? document.querySelector(el.dataset.track) : null;

  let stage;
  try { stage = createStage(el, canvas, { exposure: 1.0 }); } catch (e) { return; }
  const { scene, camera, renderer } = stage;
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  // ---- the surface --------------------------------------------------------
  const group = new THREE.Group();
  group.rotation.order = 'YXZ';
  group.rotation.set(cfg.rot[0], cfg.rot[1], 0);
  scene.add(group);

  const maps = surfaceTex(THREE, kind, W / H, aniso);
  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(W, H),
    new THREE.MeshPhysicalMaterial({
      map: maps.map, bumpMap: maps.bumpMap, bumpScale: cfg.mat.bump, roughness: cfg.mat.roughness, metalness: 0,
      clearcoat: cfg.mat.clearcoat, clearcoatRoughness: cfg.mat.clearcoatRoughness,
    }),
  );
  top.rotation.x = -Math.PI / 2; top.receiveShadow = true; group.add(top);
  const body = put(group, new THREE.BoxGeometry(W, cfg.thick, H), std(cfg.side, 0.9), 0, -cfg.thick / 2 - 0.002, 0);

  if (kind === 'counter') dressCounter(group, surfaceTex(THREE, 'tile', W / 1.25, aniso), surfaceTex(THREE, 'floor', 1.4, aniso));
  if (kind === 'floor') dressFloor(group);

  // the film of everyday life sits a hair above; its alphaMap is the wipe mask
  const mw = 256, mh = Math.round(256 / (W / H));
  const mcan = document.createElement('canvas'); mcan.width = mw; mcan.height = mh;
  const mctx = mcan.getContext('2d');
  const maskTex = new THREE.CanvasTexture(mcan);
  const filmMat = new THREE.MeshStandardMaterial({
    map: filmTex(THREE, kind, W / H, aniso), alphaMap: maskTex, transparent: true, roughness: 1, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -2,
  });
  const film = new THREE.Mesh(new THREE.PlaneGeometry(W, H), filmMat);
  film.rotation.x = -Math.PI / 2; film.position.y = 0.003; film.receiveShadow = true; film.renderOrder = 1;
  group.add(film);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = cfg.ground; ground.receiveShadow = true; scene.add(ground);

  // ---- tool and glints ------------------------------------------------------
  const tool = kind === 'counter' ? buildCloth() : kind === 'tile' ? buildSponge() : buildMop();
  group.add(tool);

  const N = stage.reduced ? 0 : stage.coarse ? 12 : 20;
  const gtex = glintTex(THREE), glints = [];
  for (let i = 0; i < N; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gtex, color: cfg.glint, transparent: true, opacity: 0, depthWrite: false }));
    s.visible = false; s.renderOrder = 4; group.add(s);
    glints.push({ s, life: 0, max: 1, size: 0.2 });
  }

  // ---- wipe mask ------------------------------------------------------------
  const rows = 5, v0 = cfg.v0, rowH = (mh * (1 - v0)) / rows;
  let strokes = [], strokePts = 0, maskDirty = true, drawn = -1;
  function drawMask(p) {
    mctx.shadowBlur = 0; mctx.fillStyle = '#fff'; mctx.fillRect(0, 0, mw, mh);
    mctx.strokeStyle = '#000'; mctx.lineCap = 'round'; mctx.lineJoin = 'round';
    mctx.shadowColor = '#000'; mctx.shadowBlur = 7; mctx.lineWidth = rowH * 1.06;
    const t = p * rows, full = Math.min(rows, Math.floor(t + 1e-6));
    for (let k = 0; k < rows; k++) {
      const y = v0 * mh + (k + 0.5) * rowH; let a, b;
      if (k < full) { a = -20; b = mw + 20; }
      else if (k === full && t - full > 0.004) {
        const f = t - full;
        if (k % 2 === 0) { a = -20; b = f * mw; } else { a = mw + 20; b = (1 - f) * mw; }
      } else continue;
      mctx.beginPath(); mctx.moveTo(a, y); mctx.lineTo(b, y); mctx.stroke();
    }
    mctx.lineWidth = rowH * 0.9;
    for (const s of strokes) {
      mctx.beginPath(); mctx.moveTo(s[0], s[1]);
      if (s.length === 2) mctx.lineTo(s[0] + 0.1, s[1]);
      for (let i = 2; i < s.length; i += 2) mctx.lineTo(s[i], s[i + 1]);
      mctx.stroke();
    }
    maskTex.needsUpdate = true; drawn = p; maskDirty = false;
  }
  function headUV(p) {
    const t = clamp(p) * rows, row = Math.min(rows - 1, Math.floor(t));
    const f = clamp(t - row);
    return [lerp(0.08, 0.92, row % 2 === 0 ? f : 1 - f), v0 + ((row + 0.5) / rows) * (1 - v0)];
  }

  // ---- wiping with the pointer ----------------------------------------------
  let clock = 0;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let pointerAt = -10, pointerUV = [0.5, 0.5], newStroke = true, touched = false;
  const hint = el.querySelector('[data-hint]');
  function onPointer(e) {
    if (e.pointerType === 'touch' && e.type === 'pointermove' && !e.isPrimary) return;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObject(top, false)[0];
    if (!hit) { newStroke = true; return; }
    const x = hit.uv.x * mw, y = (1 - hit.uv.y) * mh;
    if (newStroke || !strokes.length) { strokes.push([x, y]); newStroke = false; }
    else strokes[strokes.length - 1].push(x, y);
    strokePts++;
    if (strokePts > 700) { strokePts -= strokes[0].length / 2; strokes.shift(); }
    pointerUV = [hit.uv.x, Math.max(v0 * 0.6, 1 - hit.uv.y)]; pointerAt = clock; maskDirty = true;
    if (!touched) { touched = true; hint && hint.classList.add('is-done'); }
  }
  canvas.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('pointerdown', (e) => { newStroke = true; onPointer(e); }, { passive: true });
  canvas.addEventListener('pointerleave', () => { newStroke = true; }, { passive: true });

  // ---- camera ---------------------------------------------------------------
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  // In the scroll story the copy sits beside the model on desktop (model left,
  // words right) and in a card under it on phones and tablets.
  let layout = 'box', lastShift = -1, cFloat = 0;
  function applyOffset(force) {
    const { w, h } = stage.size;
    if (layout === 'side') { if (force) camera.setViewOffset(w, h, w * 0.21, 0, w, h); }
    else if (layout === 'bottom') {
      const shift = lerp(0.3, 0.19, clamp(cFloat));
      if (force || Math.abs(shift - lastShift) > 0.002) { lastShift = shift; camera.setViewOffset(w, h, 0, h * shift, w, h); }
    } else if (force) camera.clearViewOffset();
  }
  stage.onResize((size) => {
    layout = mode !== 'scroll' ? 'box' : window.innerWidth >= 1000 ? 'side' : 'bottom';
    camera.fov = size.aspect < 0.9 ? 42 : 32;
    applyOffset(true);
    camera.updateProjectionMatrix();
  });
  function camFor(c) {
    const n = cfg.cams.length;
    const seg = Math.min(Math.max(0, n - 2), Math.floor(c)), f = n > 1 ? smoothstep(0.1, 0.9, c - seg) : 0;
    const k0 = cfg.cams[seg], k1 = cfg.cams[Math.min(n - 1, seg + 1)];
    a.fromArray(k0.p).lerp(b.fromArray(k1.p), f);
    camTgt.fromArray(k0.t).lerp(b.fromArray(k1.t), f);
    const fit = lerp(k0.fit, k1.fit, f);
    const need = (fit * (layout === 'side' ? 1.5 : 1)) / (Math.tan((camera.fov * Math.PI) / 360) * stage.size.aspect);
    a.sub(camTgt);
    const d = a.length();
    camPos.copy(camTgt).addScaledVector(a.normalize(), Math.max(d, need));
  }

  // ---- frame loop -----------------------------------------------------------
  let wipe = mode === 'auto' && stage.reduced ? 0.55 : 0, work = 0, first = true, spawnAt = 0;
  const head = new THREE.Vector3(), tgt = new THREE.Vector3(), prev = new THREE.Vector3();
  const CYCLE = 15;
  stage.onFrame((dt) => {
    clock += dt;
    let target = wipe, active = false;
    if (mode === 'scroll' && track) {
      const p = scrollProgress(track);
      target = p < 0.3 ? 0 : p < 0.5 ? lerp(0, 0.1, (p - 0.3) / 0.2) : p < 0.8 ? lerp(0.1, 0.86, (p - 0.5) / 0.3) : lerp(0.86, 1, clamp((p - 0.8) / 0.1));
      active = target > 0.004 && target < 0.996;
      cFloat = damp(cFloat, p * (cfg.cams.length - 1), 5, dt || 1);
    } else if (!stage.reduced) {
      const t = clock % CYCLE;
      if (t < 1.4) { target = 0; filmMat.opacity = 1; }
      else if (t < 10.4) { target = (t - 1.4) / 9; active = true; filmMat.opacity = 1; }
      else if (t < 13.6) { target = 1; }
      else {
        if (wipe !== 0) { wipe = 0; strokes = []; strokePts = 0; maskDirty = true; }
        target = 0; filmMat.opacity = (t - 13.6) / 1.4;
      }
    }
    if (mode === 'auto' && !stage.reduced) wipe = target > wipe ? Math.min(target, wipe + dt * 0.5 + (target - wipe)) : target;
    else if (mode === 'scroll') wipe = first ? target : damp(wipe, target, 7, dt);
    if (maskDirty || Math.abs(wipe - drawn) > 0.0015) drawMask(wipe);

    const byPointer = clock - pointerAt < 1.1;
    const uv = byPointer ? pointerUV : headUV(wipe);
    tgt.set((uv[0] - 0.5) * W, 0, (uv[1] - 0.5) * H);
    prev.copy(head);
    if (first) head.copy(tgt); else head.lerp(tgt, 1 - Math.exp(-(byPointer ? 16 : 9) * dt));
    const working = (byPointer || active) && !stage.reduced;
    work = damp(work, working ? 1 : 0, 6, dt);

    // the tool rests on the surface and scrubs in small circles while it works
    const scrub = kind === 'floor' ? 0.02 : 0.045;
    tool.position.set(head.x + Math.cos(clock * 8) * scrub * work, 0.004, head.z + Math.sin(clock * 8) * scrub * work);
    const vx = head.x - prev.x;
    tool.rotation.y = damp(tool.rotation.y, clamp(-vx * 14, -0.45, 0.45) + Math.sin(clock * 8) * 0.05 * work, 8, dt || 1);

    // glints: around the tool while it works, then scattered over the clean surface
    const done = !working && wipe > 0.94;
    if (N && (working || done) && clock > spawnAt) {
      const g = glints.find((q) => q.life <= 0);
      if (g) {
        g.max = g.life = 0.5 + Math.random() * 0.7; g.size = 0.14 + Math.random() * 0.22;
        if (working) g.s.position.set(head.x + (Math.random() - 0.5) * 0.9, 0.05 + Math.random() * 0.1, head.z + (Math.random() - 0.5) * 0.5);
        else g.s.position.set((Math.random() - 0.5) * W * 0.9, 0.05, (v0 + Math.random() * (1 - v0) - 0.5) * H * 0.95);
        g.s.visible = true;
      }
      spawnAt = clock + (working ? 0.07 : 0.2);
    }
    for (const g of glints) {
      if (g.life <= 0) continue;
      g.life -= dt;
      if (g.life <= 0) { g.s.visible = false; continue; }
      const k = Math.sin(Math.PI * (1 - g.life / g.max));
      g.s.material.opacity = k; g.s.material.rotation = clock * 0.6;
      g.s.scale.setScalar(g.size * (0.5 + 0.5 * k));
      g.s.position.y += dt * 0.08;
    }

    if (!stage.reduced) group.position.y = Math.sin(clock * 0.7) * 0.025;
    applyOffset(false);
    camFor(mode === 'scroll' ? cFloat : 0);
    if (mode === 'auto' && !stage.reduced) camPos.x += Math.sin(clock * 0.25) * 0.35;
    camera.position.copy(camPos); camera.lookAt(camTgt);
    if (dt > 0) first = false;
  });

  stage.start();
  el.classList.add('is-live');
}
