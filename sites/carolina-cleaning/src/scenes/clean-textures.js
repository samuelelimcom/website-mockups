// Procedural textures for the cleaning scenes: three household surfaces and
// the film of everyday life that sits on each. Nothing is downloaded.
import { fbm } from '../lib/textures.js';

function hash(x, y, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function paint(w, h, fn, wantHeight) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(w, h);
  let hc, hctx, himg;
  if (wantHeight) { hc = document.createElement('canvas'); hc.width = w; hc.height = h; hctx = hc.getContext('2d'); himg = hctx.createImageData(w, h); }
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const p = fn(x / w, y / h, x, y);
    img.data[i] = clamp(p[0]) * 255; img.data[i + 1] = clamp(p[1]) * 255; img.data[i + 2] = clamp(p[2]) * 255; img.data[i + 3] = clamp(p[3]) * 255;
    if (wantHeight) { const g = clamp(p[4]) * 255; himg.data[i] = himg.data[i + 1] = himg.data[i + 2] = g; himg.data[i + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0);
  if (wantHeight) hctx.putImageData(himg, 0, 0);
  return [c, hc];
}
function toTex(THREE, canvas, srgb, aniso) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

// subway tile layout shared by the tile surface and its grout grime
function tileCell(u, v) {
  const rows = 7, cols = 5;
  const r = Math.floor(v * rows), uu = u * cols + (r % 2) * 0.5, c = Math.floor(uu);
  const fu = uu - c, fv = v * rows - r;
  const d = Math.min(Math.min(fu, 1 - fu) / 0.03, Math.min(fv, 1 - fv) / 0.07);
  return { c, r, t: smooth(0.55, 1.5, d) };
}

const SURFACE = {
  // white quartz with soft grey-gold veining
  counter(u, v, x, y) {
    const warp = fbm(u * 2.1, v * 2.1, 5, 3) * 1.6;
    const n = fbm(u * 3.1 + warp, v * 2.3 - warp * 0.6, 11, 4);
    const vein = Math.pow(1 - Math.min(1, Math.abs(n - 0.5) * 10), 3);
    const n2 = fbm(u * 7 - warp, v * 6, 23, 3);
    const thin = Math.pow(1 - Math.min(1, Math.abs(n2 - 0.5) * 22), 4) * 0.4;
    const fine = (hash(x, y, 2) - 0.5) * 0.018;
    const k = clamp(vein * 0.8 + thin);
    const b = 0.955 + fine;
    return [b - k * 0.2, b * 0.99 - k * 0.19, b * 0.965 - k * 0.2, 1, 0.5 + fine * 3];
  },
  // glazed sea-glass subway tile
  tile(u, v, x, y) {
    const { c, r, t } = tileCell(u, v);
    const tone = 0.93 + hash(c, r, 7) * 0.14;
    const glaze = (fbm(u * 18, v * 14, 4, 3) - 0.5) * 0.05;
    const tile = [0.43 * tone + glaze, 0.71 * tone + glaze, 0.66 * tone + glaze];
    const col = mix([0.84, 0.83, 0.78], tile, t);
    return [col[0], col[1], col[2], 1, t * 0.9 + hash(x, y, 3) * 0.04];
  },
  // oak plank floor
  floor(u, v, x, y) {
    const rows = 7, r = Math.floor(v * rows), fv = v * rows - r;
    const off = hash(r, 0, 3), uu = u * 2.2 + off, c = Math.floor(uu), fu = uu - c;
    const tone = 0.84 + hash(c, r, 5) * 0.3;
    const grain = fbm(u * 5 + off * 9, v * rows * 13, 21 + r, 4);
    const s = smooth(0, 1, Math.min(Math.min(fv, 1 - fv) / 0.035, Math.min(fu, 1 - fu) / 0.007));
    const b = tone * (0.8 + grain * 0.34) * (0.42 + 0.58 * s);
    return [0.76 * b, 0.56 * b, 0.36 * b, 1, s * 0.7 + grain * 0.3];
  },
};

const RINGS = [[0.33, 0.6, 0.075], [0.43, 0.72, 0.058], [0.7, 0.5, 0.07], [0.6, 0.84, 0.05]];
const FEET = (() => {
  const out = [], a = [0.1, 0.84], b = [0.93, 0.2];
  const dx = (b[0] - a[0]) * 1.5, dy = b[1] - a[1], len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7, side = i % 2 ? 1 : -1;
    const cx = (a[0] + (b[0] - a[0]) * t) * 1.5 - uy * 0.055 * side, cy = a[1] + dy * t + ux * 0.055 * side;
    out.push([cx + ux * 0.028, cy + uy * 0.028, 0.058, 0.033], [cx - ux * 0.062, cy - uy * 0.062, 0.03, 0.026]);
  }
  return { list: out, ux, uy };
})();

const FILM = {
  // greasy film, coffee rings and crumbs; the strip at the back, where things stand, stays clear
  counter(u, v, x, y) {
    const blot = smooth(0.3, 0.75, fbm(u * 5, v * 4, 9, 4)), fine = fbm(u * 42, v * 28, 6, 3);
    let a = 0.4 + blot * 0.3 + fine * 0.14, col = [0.6, 0.56, 0.47];
    for (const [cu, cv, r] of RINGS) {
      const d = Math.hypot((u - cu) * 1.5, v - cv);
      const ring = Math.exp(-(((d - r) / 0.009) ** 2)) * (0.6 + 0.4 * fbm(u * 30, v * 30, 2, 2));
      const pool = d < r ? 0.22 : 0;
      const k = Math.max(ring, pool);
      if (k > 0.02) { col = mix(col, [0.36, 0.21, 0.09], clamp(k * 1.2)); a = Math.max(a, 0.36 + k * 0.6); }
    }
    if (hash(Math.floor(u * 150), Math.floor(v * 100), 4) > 0.986 && fbm(u * 3, v * 3, 40, 2) > 0.47) { col = [0.74, 0.55, 0.3]; a = 0.96; }
    return [col[0], col[1], col[2], clamp(a, 0, 0.96) * smooth(0.13, 0.25, v)];
  },
  // chalky soap film running down, darker growth in the grout
  tile(u, v) {
    const streak = fbm(u * 26, v * 2, 12, 3), patch = fbm(u * 4, v * 3, 31, 3);
    let a = clamp((0.36 + 0.34 * v + streak * 0.36) * (0.62 + 0.6 * patch), 0, 0.9), col = [0.9, 0.9, 0.86];
    const { t } = tileCell(u, v);
    if (t < 0.5) { const m = smooth(0.46, 0.6, fbm(u * 7, v * 7, 77, 3)); if (m > 0) { col = mix(col, [0.24, 0.26, 0.17], m); a = Math.max(a, 0.88 * m * (1 - t)); } }
    return [col[0], col[1], col[2], a];
  },
  // dust, with a trail of sandy footprints across it
  floor(u, v, x, y) {
    const blot = smooth(0.3, 0.75, fbm(u * 5, v * 4, 9, 4)), fine = fbm(u * 40, v * 30, 6, 3);
    let a = 0.42 + blot * 0.26 + fine * 0.12, col = [0.8, 0.78, 0.73];
    const px = u * 1.5, { list, ux, uy } = FEET;
    let foot = 0;
    for (const [cx, cy, ra, rb] of list) {
      const dx = px - cx, dy = v - cy, al = (dx * ux + dy * uy) / ra, ac = (-dx * uy + dy * ux) / rb;
      foot = Math.max(foot, 1 - Math.hypot(al, ac));
    }
    if (foot > 0) { const k = smooth(0, 0.35, foot) * (0.72 + 0.28 * hash(x, y, 8)); col = mix(col, [0.93, 0.83, 0.6], k); a = Math.max(a, k * 0.97); }
    if (hash(x, y, 12) > 0.992) { col = [0.86, 0.74, 0.5]; a = 0.9; }
    return [col[0], col[1], col[2], clamp(a, 0, 0.96)];
  },
};

export function surfaceTex(THREE, kind, aspect, aniso = 4) {
  const small = Math.min(window.innerWidth, window.innerHeight) < 600;
  const w = small ? 512 : 768, h = Math.round(w / aspect);
  const [c, hc] = paint(w, h, SURFACE[kind], true);
  return { map: toTex(THREE, c, true, aniso), bumpMap: toTex(THREE, hc, false, aniso) };
}
export function filmTex(THREE, kind, aspect, aniso = 4) {
  const w = Math.min(window.innerWidth, window.innerHeight) < 600 ? 448 : 640, h = Math.round(w / aspect);
  const [c] = paint(w, h, FILM[kind], false);
  return toTex(THREE, c, true, aniso);
}
// four-point glint for freshly cleaned surfaces
export function glintTex(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 14);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.moveTo(32, 1); ctx.quadraticCurveTo(34.5, 29.5, 63, 32); ctx.quadraticCurveTo(34.5, 34.5, 32, 63);
  ctx.quadraticCurveTo(29.5, 34.5, 1, 32); ctx.quadraticCurveTo(29.5, 29.5, 32, 1); ctx.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
