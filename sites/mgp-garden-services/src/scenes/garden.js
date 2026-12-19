// "The Perth block": a cut-away of a Perth front yard. Pale sandy soil in
// layers, a lawn of individual grass blades, a pop-up reticulation sprinkler
// fed by a buried pipe, and an old stump in the corner. Scrolling waters the
// lawn back to green and grinds the stump away; a finger or mouse waters the
// spot it touches.
import { createStage, THREE, clamp, lerp, smoothstep, damp, scrollProgress } from '../lib/stage.js';
import { fbm, softDot } from '../lib/textures.js';

const W = 4.2, D = 3.0, SOIL = 1.05;
const SPR = new THREE.Vector3(-0.55, 0, 0.25);   // sprinkler position on the lawn
const STUMP = new THREE.Vector3(1.35, 0, -0.85);  // stump position
const STUMP_R = 0.36, STUMP_H = 0.42;

const CAMS = [
  { p: [4.6, 3.6, 5.6], t: [0, -0.15, 0], fit: 2.85 },   // hero: the whole block
  { p: [-3.2, 1.0, 4.4], t: [-0.4, -0.35, 0.4], fit: 2.3 }, // the sand profile
  { p: [-2.0, 2.4, 3.6], t: [-0.45, 0, 0.2], fit: 2.2 },   // the sprinkler
  { p: [3.6, 2.2, 1.4], t: [1.0, 0.05, -0.6], fit: 1.9 },  // the stump
  { p: [4.2, 4.6, 5.0], t: [0, -0.1, 0], fit: 2.85 },   // result
];

function canvasTex(w, h, fn, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); fn(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Soil profile: topsoil band, then Bassendean-style pale sand with darker
// streaks and the odd pebble, all drawn procedurally.
function soilTexture(aspect) {
  const w = 512, h = Math.round(512 / aspect);
  return canvasTex(w, h, (ctx) => {
    const img = ctx.createImageData(w, h);
    for (let y = 0, i = 0; y < h; y++) {
      const v = y / h;
      for (let x = 0; x < w; x++, i += 4) {
        const u = x / w;
        const n = fbm(u * 18, v * 9, 3, 4), g = fbm(u * 90, v * 60, 7, 2);
        const top = smoothstep(0.17 + 0.05 * fbm(u * 6, 0, 11, 2), 0.06, v); // dark topsoil near the lawn
        const band = smoothstep(0.02, 0, Math.abs(v - 0.55 - 0.06 * (fbm(u * 4, 1, 5, 2) - 0.5))) * 0.5;
        let r = 0.89 - 0.12 * n - 0.06 * g, gg = 0.81 - 0.12 * n - 0.06 * g, b = 0.62 - 0.1 * n - 0.05 * g;
        r -= band * 0.2; gg -= band * 0.18; b -= band * 0.12;
        r = lerp(r, 0.33, top); gg = lerp(gg, 0.24, top); b = lerp(b, 0.16, top);
        img.data[i] = clamp(r) * 255; img.data[i + 1] = clamp(gg) * 255; img.data[i + 2] = clamp(b) * 255; img.data[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    for (let k = 0; k < 70; k++) { // pebbles and limestone bits
      const x = Math.random() * w, y = h * (0.25 + Math.random() * 0.72), r = 1.5 + Math.random() * 3.5;
      ctx.fillStyle = `rgba(${200 + Math.random() * 40},${190 + Math.random() * 40},${170 + Math.random() * 40},0.9)`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r, Math.random() * 3, 0, 7); ctx.fill();
    }
  });
}

function barkTexture() {
  return canvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#5a3f28'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * w;
      ctx.strokeStyle = `rgba(${30 + Math.random() * 30},${20 + Math.random() * 20},${12 + Math.random() * 10},${0.5 + Math.random() * 0.5})`;
      ctx.lineWidth = 1 + Math.random() * 4;
      ctx.beginPath(); ctx.moveTo(x, 0);
      for (let y = 0; y <= h; y += 16) ctx.lineTo(x + (Math.random() - 0.5) * 8, y);
      ctx.stroke();
    }
  });
}

function ringsTexture() {
  return canvasTex(256, 256, (ctx, w, h) => {
    const cx = w / 2 + 6, cy = h / 2 - 4;
    ctx.fillStyle = '#c99a62'; ctx.fillRect(0, 0, w, h);
    for (let r = 4; r < w / 2; r += 4 + Math.random() * 5) {
      ctx.strokeStyle = `rgba(120,78,40,${0.25 + Math.random() * 0.35})`; ctx.lineWidth = 1 + Math.random() * 1.5;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.12) {
        const rr = r * (1 + 0.04 * Math.sin(a * 3 + r));
        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(70,45,25,0.7)'; ctx.lineWidth = 2; // a couple of age cracks
    for (let k = 0; k < 3; k++) {
      const a = Math.random() * 6.28; ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * w * 0.45, cy + Math.sin(a) * w * 0.45); ctx.stroke();
    }
  });
}

function buildGrinder() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: 1, roughness: 0.32 });
  const paint = new THREE.MeshStandardMaterial({ color: 0xd9661f, metalness: 0.2, roughness: 0.45 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c211e, roughness: 0.6 });
  const wheel = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.05, 32), steel);
  disc.rotation.z = Math.PI / 2; wheel.add(disc);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.05), dark);
    tooth.position.set(0, Math.cos(a) * 0.26, Math.sin(a) * 0.26); tooth.rotation.x = a; wheel.add(tooth);
  }
  g.add(wheel);
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.1, 28, 1, true, 0, Math.PI), paint);
  guard.rotation.z = Math.PI / 2; guard.material.side = THREE.DoubleSide; g.add(guard);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.3), paint);
  arm.position.set(0, 0.12, 0.7); g.add(arm);
  g.traverse((m) => { if (m.isMesh) m.castShadow = true; });
  return { g, wheel };
}

export function mount(el) {
  const canvas = el.querySelector('canvas');
  const mode = el.dataset.mode === 'scroll' ? 'scroll' : 'auto';
  const track = mode === 'scroll' ? document.querySelector(el.dataset.track) : null;

  let stage;
  try { stage = createStage(el, canvas, { exposure: 1.0 }); } catch (e) { return; }
  const { scene, camera } = stage;
  stage.key.color.set(0xfff1d6); stage.key.intensity = 3.0; stage.key.position.set(-3.5, 7.5, 4);
  scene.add(new THREE.HemisphereLight(0xdff0ff, 0xb59a6a, 0.55));

  const block = new THREE.Group();
  block.rotation.order = 'YXZ';
  scene.add(block);

  // ---- soil block ----------------------------------------------------
  const sideX = soilTexture(D / SOIL), sideZ = soilTexture(W / SOIL);
  const soilMat = (t) => new THREE.MeshStandardMaterial({ map: t, roughness: 0.97 });
  const topSoil = new THREE.MeshStandardMaterial({ color: 0x4a3622, roughness: 1 });
  const soil = new THREE.Mesh(new THREE.BoxGeometry(W, SOIL, D), [
    soilMat(sideX), soilMat(sideX), topSoil, topSoil, soilMat(sideZ), soilMat(sideZ),
  ]);
  soil.position.y = -SOIL / 2; soil.castShadow = true; soil.receiveShadow = true; block.add(soil);

  // retic pipe: a white PVC line running under the lawn, its end showing in
  // the cut face, with a riser up to the sprinkler
  const pvc = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.35 });
  const pipeY = -0.38;
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, D / 2 - SPR.z + 0.02, 18), pvc);
  pipe.rotation.x = Math.PI / 2; pipe.position.set(SPR.x, pipeY, (SPR.z + D / 2) / 2 + 0.01); block.add(pipe);
  const bore = new THREE.Mesh(new THREE.CircleGeometry(0.032, 18), new THREE.MeshBasicMaterial({ color: 0x2a3a40 }));
  bore.position.set(SPR.x, pipeY, D / 2 + 0.012); block.add(bore);
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, -pipeY, 14), pvc);
  riser.position.set(SPR.x, pipeY / 2, SPR.z); block.add(riser);

  // ---- lawn: instanced grass blades ----------------------------------
  const N = stage.coarse ? 5200 : 9500;
  const bladeH = 0.17;
  const bladeGeo = new THREE.ConeGeometry(0.014, bladeH, 3, 1);
  bladeGeo.translate(0, bladeH / 2, 0);
  const bladeMat = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 });
  const uTime = { value: 0 }, uWind = { value: stage.reduced ? 0 : 1 };
  bladeMat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uTime; sh.uniforms.uWind = uWind;
    sh.vertexShader = 'uniform float uTime; uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float k = clamp(position.y / ${bladeH.toFixed(3)}, 0.0, 1.0);
      vec4 ip = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
      float s = sin(uTime * 1.7 + ip.x * 2.3 + ip.z * 1.7) + 0.5 * sin(uTime * 3.1 + ip.x * 5.0);
      transformed.x += s * 0.035 * k * k * uWind;
      transformed.z += cos(uTime * 1.3 + ip.z * 2.9) * 0.02 * k * k * uWind;`);
  };
  const lawn = new THREE.InstancedMesh(bladeGeo, bladeMat, N);
  lawn.castShadow = false; lawn.receiveShadow = true;
  const bx = new Float32Array(N), bz = new Float32Array(N), bdry = new Float32Array(N), bvar = new Float32Array(N), bScale = new Float32Array(N);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  let placed = 0;
  for (let i = 0; placed < N && i < N * 3; i++) {
    const x = (Math.random() - 0.5) * (W - 0.06), z = (Math.random() - 0.5) * (D - 0.06);
    const ds = Math.hypot(x - STUMP.x, z - STUMP.z);
    if (ds < STUMP_R + 0.03) continue;
    const j = placed++;
    bx[j] = x; bz[j] = z;
    // patchiness: some spots are already browner than others
    bdry[j] = clamp(0.55 + 0.9 * (fbm(x * 0.9 + 4, z * 0.9 + 2, 9, 3) - 0.5) + 0.25);
    bvar[j] = Math.random();
    const sc = 0.65 + Math.random() * 0.7; bScale[j] = sc;
    e.set((Math.random() - 0.5) * 0.5, Math.random() * Math.PI, (Math.random() - 0.5) * 0.5);
    q.setFromEuler(e); v3.set(x, 0, z); s3.set(1, sc, 1);
    m4.compose(v3, q, s3); lawn.setMatrixAt(j, m4);
  }
  lawn.count = placed;
  block.add(lawn);
  const green = new THREE.Color(), dry = new THREE.Color(), col = new THREE.Color();
  const G1 = new THREE.Color(0x3f8a34), G2 = new THREE.Color(0x6fae45), D1 = new THREE.Color(0xc9ad6b), D2 = new THREE.Color(0x9c8a55);

  // watering map the pointer paints into (0..1 per cell)
  const WM = 48, wmap = new Float32Array(WM * WM);
  const wIdx = (x, z) => {
    const i = Math.floor(((x / W) + 0.5) * WM), k = Math.floor(((z / D) + 0.5) * WM);
    return i < 0 || k < 0 || i >= WM || k >= WM ? -1 : k * WM + i;
  };

  function paintLawn(wet) {
    for (let j = 0; j < placed; j++) {
      const d = Math.hypot(bx[j] - SPR.x, bz[j] - SPR.z);
      let g = smoothstep(wet * 3.4 + 0.25, wet * 3.4 - 0.35, d) * smoothstep(0, 0.12, wet);
      const wi = wIdx(bx[j], bz[j]); if (wi >= 0) g = Math.max(g, wmap[wi]);
      const dryness = bdry[j] * (1 - g);
      green.copy(G1).lerp(G2, bvar[j]);
      dry.copy(D1).lerp(D2, bvar[j]);
      col.copy(green).lerp(dry, clamp(dryness));
      lawn.setColorAt(j, col);
    }
    lawn.instanceColor.needsUpdate = true;
  }

  // ---- sprinkler -----------------------------------------------------
  const spr = new THREE.Group(); spr.position.copy(SPR); block.add(spr);
  const blackPl = new THREE.MeshStandardMaterial({ color: 0x1d2320, roughness: 0.5 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x2a6fd0, roughness: 0.45 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 24), blackPl); body.position.y = 0.01; body.castShadow = true; spr.add(body);
  const stem = new THREE.Group(); spr.add(stem);
  const stemMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.24, 16), blackPl); stemMesh.position.y = -0.1; stem.add(stemMesh);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.05, 16), capMat); nozzle.position.y = 0.035; nozzle.castShadow = true; stem.add(nozzle);

  const P = stage.reduced ? 0 : (stage.coarse ? 260 : 480);
  const ppos = new Float32Array(P * 3).fill(-99), pvel = new Float32Array(P * 3), plife = new Float32Array(P);
  const pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.BufferAttribute(ppos, 3));
  const drops = new THREE.Points(pgeo, new THREE.PointsMaterial({ size: 0.07, map: softDot(THREE), transparent: true, opacity: 0.85, depthWrite: false, color: 0xbfe6ff }));
  drops.frustumCulled = false; drops.renderOrder = 3; block.add(drops);

  // ---- stump, grinder and chips ---------------------------------------
  const stumpG = new THREE.Group(); stumpG.position.copy(STUMP); block.add(stumpG);
  const stumpMesh = new THREE.Mesh(new THREE.CylinderGeometry(STUMP_R * 0.92, STUMP_R * 1.08, STUMP_H, 30, 1),
    [new THREE.MeshStandardMaterial({ map: barkTexture(), roughness: 0.95 }), new THREE.MeshStandardMaterial({ map: ringsTexture(), roughness: 0.85 }), new THREE.MeshStandardMaterial({ color: 0x4a3622 })]);
  stumpMesh.castShadow = true; stumpMesh.receiveShadow = true; stumpG.add(stumpMesh);
  const rootMat = new THREE.MeshStandardMaterial({ color: 0x4b3421, roughness: 0.95 });
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + 0.4;
    const r = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.32, 4, 8), rootMat);
    r.position.set(Math.cos(a) * (STUMP_R + 0.08), 0.02, Math.sin(a) * (STUMP_R + 0.08));
    r.rotation.set(0, -a, Math.PI / 2 - 0.25); r.castShadow = true; stumpG.add(r);
    r.userData.root = true;
  }
  const grinder = buildGrinder(); grinder.g.rotation.y = -0.6; stumpG.add(grinder.g);

  const C = stage.coarse ? 70 : 130;
  const chipGeo = new THREE.BoxGeometry(0.04, 0.014, 0.025);
  const chips = new THREE.InstancedMesh(chipGeo, new THREE.MeshStandardMaterial({ color: 0xb98a55, roughness: 0.9 }), C);
  chips.castShadow = true; block.add(chips);
  const chipPile = []; // final resting spots in a mound beside the stump
  for (let i = 0; i < C; i++) {
    const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 0.42;
    const px = STUMP.x - 0.15 + Math.cos(a) * r * 1.2, pz = STUMP.z + 0.55 + Math.sin(a) * r * 0.7;
    chipPile.push([px, Math.max(0.01, (0.42 - r) * 0.35) + Math.random() * 0.02, pz, Math.random() * 6, Math.random() * 6]);
  }

  function placeChips(amount) {
    const shown = Math.floor(C * amount);
    for (let i = 0; i < C; i++) {
      const c = chipPile[i];
      if (i < shown) { e.set(c[3], c[4], 0); q.setFromEuler(e); v3.set(c[0], c[1], c[2]); s3.set(1, 1, 1); }
      else { v3.set(0, -50, 0); s3.set(0.0001, 0.0001, 0.0001); }
      m4.compose(v3, q, s3); chips.setMatrixAt(i, m4);
    }
    chips.instanceMatrix.needsUpdate = true;
  }

  // flying chips while grinding
  const F = stage.reduced ? 0 : 60;
  const fpos = new Float32Array(F * 3).fill(-99), fvel = new Float32Array(F * 3), flife = new Float32Array(F);
  const fgeo = new THREE.BufferGeometry(); fgeo.setAttribute('position', new THREE.BufferAttribute(fpos, 3));
  const flying = new THREE.Points(fgeo, new THREE.PointsMaterial({ size: 0.045, color: 0xc89a62, transparent: true, opacity: 0.95, depthWrite: false }));
  flying.frustumCulled = false; block.add(flying);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -SOIL - 0.01; ground.receiveShadow = true; scene.add(ground);

  // ---- pointer watering ----------------------------------------------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitP = new THREE.Vector3(), inv = new THREE.Matrix4();
  let pointerAt = -10, touched = false, tiltX = 0, tiltY = 0, tx = 0, ty = 0, clock = 0, wmapDirty = false;
  const pointerPos = new THREE.Vector3();
  const hint = el.querySelector('[data-hint]');
  function onPointer(ev) {
    const r = canvas.getBoundingClientRect();
    const nx = ((ev.clientX - r.left) / r.width) * 2 - 1, ny = -(((ev.clientY - r.top) / r.height) * 2 - 1);
    tx = nx; ty = ny;
    ndc.set(nx, ny); ray.setFromCamera(ndc, camera);
    block.updateMatrixWorld(); plane.normal.set(0, 1, 0).applyQuaternion(block.quaternion);
    plane.constant = -plane.normal.dot(block.getWorldPosition(v3));
    if (!ray.ray.intersectPlane(plane, hitP)) return;
    inv.copy(block.matrixWorld).invert(); hitP.applyMatrix4(inv);
    if (Math.abs(hitP.x) > W / 2 || Math.abs(hitP.z) > D / 2) return;
    pointerPos.copy(hitP); pointerAt = clock;
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
      const wi = wIdx(hitP.x + dx * (W / WM), hitP.z + dz * (D / WM));
      if (wi >= 0) wmap[wi] = Math.min(1, wmap[wi] + 0.35 * Math.max(0, 1 - Math.hypot(dx, dz) / 3.6));
    }
    wmapDirty = true;
    if (!touched) { touched = true; hint && hint.classList.add('is-done'); }
  }
  canvas.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('pointerdown', onPointer, { passive: true });
  canvas.addEventListener('pointerleave', () => { tx = 0; ty = 0; }, { passive: true });

  // ---- camera / layout (same approach as the other mockup scenes) -----
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  let layout = 'box', lastShift = -1, cFloat = 0;
  function applyOffset(force) {
    const { w, h } = stage.size;
    if (layout === 'side') { if (force) camera.setViewOffset(w, h, -w * 0.22, 0, w, h); }
    else if (layout === 'bottom') {
      const shift = lerp(0.3, 0.1, smoothstep(0, 1, cFloat));
      if (force || Math.abs(shift - lastShift) > 0.002) { lastShift = shift; camera.setViewOffset(w, h, 0, h * shift, w, h); }
    } else if (force) camera.clearViewOffset();
  }
  stage.onResize((size) => {
    layout = mode !== 'scroll' ? 'box' : window.innerWidth >= 1000 ? 'side' : 'bottom';
    camera.fov = size.aspect < 0.9 ? 40 : 30;
    applyOffset(true); camera.updateProjectionMatrix();
  });
  function camFor(c) {
    const n = CAMS.length;
    const seg = Math.min(n - 2, Math.max(0, Math.floor(c))), f = smoothstep(0.1, 0.9, c - seg);
    const k0 = CAMS[seg], k1 = CAMS[seg + 1];
    a.fromArray(k0.p).lerp(b.fromArray(k1.p), f);
    camTgt.fromArray(k0.t).lerp(b.fromArray(k1.t), f);
    const fit = lerp(k0.fit, k1.fit, f);
    const need = (fit * (layout === 'side' ? 1.95 : 1)) / (Math.tan((camera.fov * Math.PI) / 360) * Math.min(stage.size.aspect, 1.6));
    a.sub(camTgt); const d = a.length();
    camPos.copy(camTgt).addScaledVector(a.normalize(), Math.max(d, need));
  }

  // ---- frame loop ----------------------------------------------------
  let wet = 0, grind = 0, popped = 0, first = true, lastWet = -1, lastPile = -1;
  const AUTO = 16;
  stage.onFrame((dt) => {
    clock += dt; uTime.value = clock;
    let wetT, grindT, camC;
    if (mode === 'scroll' && track) {
      const p = scrollProgress(track);
      // 0-0.35 dry lawn, 0.4-0.7 sprinkler waters, 0.72-0.95 stump is ground
      wetT = smoothstep(0.4, 0.68, p);
      grindT = smoothstep(0.72, 0.94, p);
      camC = p * (CAMS.length - 1) * 0.999;
      if (hint && !touched) hint.classList.toggle('is-done', p > 0.06);
    } else {
      const t = stage.reduced ? 9 : clock % AUTO;
      wetT = smoothstep(1.5, 7, t) * (1 - smoothstep(14.5, 15.8, t));
      grindT = smoothstep(8, 12.5, t) * (1 - smoothstep(14.5, 15.8, t));
      camC = 0;
      if (t > 14.5 && !stage.reduced) { for (let i = 0; i < wmap.length; i++) wmap[i] *= 0.9; wmapDirty = true; }
    }
    wet = first ? wetT : damp(wet, wetT, 4, dt);
    grind = first ? grindT : damp(grind, grindT, 4, dt);
    cFloat = first ? camC : damp(cFloat, camC, 5, dt || 1);

    // sprinkler pops up while watering (or while the pointer is watering)
    const byPointer = clock - pointerAt < 0.9;
    const spraying = (wet > 0.02 && wet < 0.985 && wetT > 0.01) || byPointer;
    popped = damp(popped, spraying || wetT > 0.02 ? 1 : 0, 8, dt);
    stem.position.y = popped * 0.16;
    stem.rotation.y += dt * (spraying ? 2.2 : 0);

    if (wmapDirty || Math.abs(wet - lastWet) > 0.003 || first) { paintLawn(wet); lastWet = wet; wmapDirty = false; }

    // spray particles
    const nozzleWorld = v3.set(SPR.x, 0.2 * popped + 0.03, SPR.z);
    for (let i = 0; i < P; i++) {
      const j = i * 3; plife[i] -= dt;
      if (plife[i] <= 0) {
        if (spraying && Math.random() < 0.6) {
          plife[i] = 0.7 + Math.random() * 0.5;
          let ang;
          if (byPointer) ang = Math.atan2(pointerPos.z - SPR.z, pointerPos.x - SPR.x) + (Math.random() - 0.5) * 0.5;
          else ang = stem.rotation.y + (Math.random() - 0.5) * 0.9;
          const sp = 1.6 + Math.random() * 1.4;
          ppos[j] = nozzleWorld.x; ppos[j + 1] = nozzleWorld.y; ppos[j + 2] = nozzleWorld.z;
          pvel[j] = Math.cos(ang) * sp; pvel[j + 1] = 1.5 + Math.random() * 0.8; pvel[j + 2] = Math.sin(ang) * sp;
        } else ppos[j + 1] = -99;
      } else {
        pvel[j + 1] -= 6.5 * dt;
        ppos[j] += pvel[j] * dt; ppos[j + 1] += pvel[j + 1] * dt; ppos[j + 2] += pvel[j + 2] * dt;
        if (ppos[j + 1] < 0.02 || Math.abs(ppos[j]) > W / 2 || Math.abs(ppos[j + 2]) > D / 2) { plife[i] = 0; ppos[j + 1] = -99; }
      }
    }
    if (P) pgeo.attributes.position.needsUpdate = true;

    // stump grinding: the stump sinks below the lawn, chips build up beside it
    const hgt = STUMP_H * (1 - grind) + 0.001;
    stumpMesh.scale.y = Math.max(0.002, (1 - grind));
    stumpMesh.position.y = hgt / 2 - 0.02 - grind * 0.03;
    stumpG.children.forEach((c) => { if (c.userData.root) c.scale.setScalar(Math.max(0.001, 1 - grind * 1.2)); });
    const grinding = grind > 0.01 && grind < 0.985 && grindT > 0.01;
    const gOn = damp(grinder.g.userData.on || 0, grinding ? 1 : 0, 6, dt); grinder.g.userData.on = gOn;
    grinder.g.visible = gOn > 0.02;
    grinder.g.position.set(0, hgt + 0.2 + (1 - gOn) * 0.8, 0);
    grinder.wheel.rotation.x -= dt * 30 * gOn;
    const pile = Math.round(grind * 60) / 60;
    if (pile !== lastPile) { placeChips(grind); lastPile = pile; }
    for (let i = 0; i < F; i++) {
      const j = i * 3; flife[i] -= dt;
      if (flife[i] <= 0) {
        if (grinding && Math.random() < 0.5) {
          flife[i] = 0.4 + Math.random() * 0.4;
          fpos[j] = STUMP.x + (Math.random() - 0.5) * 0.2; fpos[j + 1] = hgt + 0.05; fpos[j + 2] = STUMP.z + 0.1;
          fvel[j] = (Math.random() - 0.7) * 1.4; fvel[j + 1] = 1 + Math.random() * 1.4; fvel[j + 2] = 0.6 + Math.random() * 1.2;
        } else fpos[j + 1] = -99;
      } else {
        fvel[j + 1] -= 7 * dt;
        fpos[j] += fvel[j] * dt; fpos[j + 1] += fvel[j + 1] * dt; fpos[j + 2] += fvel[j + 2] * dt;
      }
    }
    if (F) fgeo.attributes.position.needsUpdate = true;

    // gentle pointer tilt and idle float
    tiltX = damp(tiltX, stage.reduced ? 0 : ty * 0.08, 4, dt);
    tiltY = damp(tiltY, stage.reduced ? 0 : tx * 0.14, 4, dt);
    block.rotation.set(tiltX, tiltY, 0);
    if (!stage.reduced) block.position.y = Math.sin(clock * 0.6) * 0.025;

    applyOffset(false);
    camFor(cFloat);
    if (mode !== 'scroll' && !stage.reduced) camPos.x += Math.sin(clock * 0.25) * 0.3;
    camera.position.copy(camPos); camera.lookAt(camTgt);
    if (dt > 0) first = false;
  });

  stage.start();
  el.classList.add('is-live');
}
