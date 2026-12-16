/**
 * Builds the placeholder dot-matrix bust used on the Intro and Contact stops.
 *
 * Head geometry: "Lee Perry-Smith" head scan, CC-BY 3.0, Infinity Real-Time /
 * the three.js examples repository. It is a stand-in — swap this generated
 * binary (public/models/portrait-placeholder.bin) for your own scan or a
 * point cloud sampled from your own portrait.
 *
 * How it works: the scan is rendered softly from the front (orthographic) into
 * a z-buffer with a software rasteriser, shaded with a key + fill light,
 * specular and a depth-based ambient occlusion term, and then stipple-sampled
 * into dots. Bright surfaces get bigger, denser dots; eye sockets, the
 * underside of the nose and the knit grooves get small, sparse ones. The dots
 * keep their real depth from the scan, so the bust still has parallax.
 *
 * Run: node scripts/generate-portrait.mjs [path-to-LeePerrySmith.glb]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const GLB = process.argv[2] ?? "/tmp/LeePerrySmith.glb";
const OUT = path.join(ROOT, "public/models/portrait-placeholder.bin");

const TEX_W = 1024;
const HEAD_COUNT = 30000;
const BODY_COUNT = 18000;
const TOTAL = HEAD_COUNT + BODY_COUNT;
const TEX_ROWS = Math.ceil(TOTAL / TEX_W);
const N = TEX_W * TEX_ROWS;

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(20261216);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// ---------------------------------------------------------------- GLB reader
const buf = fs.readFileSync(GLB);
if (buf.toString("ascii", 0, 4) !== "glTF") throw new Error("Not a GLB file");
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.toString("utf8", 20, 20 + jsonLen));
const bin = buf.subarray(20 + jsonLen + 8);

function readAccessor(index) {
  const acc = json.accessors[index];
  const view = json.bufferViews[acc.bufferView];
  const compSize = { 5126: 4, 5123: 2, 5125: 4 }[acc.componentType];
  const numComp = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[acc.type];
  const stride = view.byteStride ?? compSize * numComp;
  const offset = (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
  const out = new Float32Array(acc.count * numComp);
  for (let i = 0; i < acc.count; i++) {
    for (let c = 0; c < numComp; c++) {
      const p = offset + i * stride + c * compSize;
      out[i * numComp + c] =
        acc.componentType === 5126
          ? bin.readFloatLE(p)
          : acc.componentType === 5123
            ? bin.readUInt16LE(p)
            : bin.readUInt32LE(p);
    }
  }
  return out;
}

const primitive = json.meshes[0].primitives[0];
const positions = readAccessor(primitive.attributes.POSITION);
const vnormals = readAccessor(primitive.attributes.NORMAL);
const indices = readAccessor(primitive.indices);

// Model-space frame of the scan
const BOUND = { x0: -4.3, x1: 4.3, y0: -3.98, y1: 3.98, z0: -2.6, z1: 2.6 };
const RW = 344; // raster width / height covering the model bounds
const RH = 344;
const sx = RW / (BOUND.x1 - BOUND.x0);
const sy = RH / (BOUND.y1 - BOUND.y0);
const toPx = (x) => (x - BOUND.x0) * sx;
const toPy = (y) => (BOUND.y1 - y) * sy; // row 0 = top

const zbuf = new Float32Array(RW * RH).fill(-1e9);
const nbuf = new Float32Array(RW * RH * 3);
const cov = new Uint8Array(RW * RH);

// ---------------------------------------------------------------- rasteriser
for (let t = 0; t < indices.length; t += 3) {
  const ia = indices[t] * 3, ib = indices[t + 1] * 3, ic = indices[t + 2] * 3;
  const ax = positions[ia], ay = positions[ia + 1], az = positions[ia + 2];
  const bx = positions[ib], by = positions[ib + 1], bz = positions[ib + 2];
  const cx = positions[ic], cy = positions[ic + 1], cz = positions[ic + 2];

  // triangle normal, always pointing toward +Z (the viewer)
  let nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
  let ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
  let nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl; ny /= nl; nz /= nl;
  if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }

  const na = [vnormals[ia], vnormals[ia + 1], vnormals[ia + 2]];
  const nb = [vnormals[ib], vnormals[ib + 1], vnormals[ib + 2]];
  const nc = [vnormals[ic], vnormals[ic + 1], vnormals[ic + 2]];

  const p0x = toPx(ax), p0y = toPy(ay);
  const p1x = toPx(bx), p1y = toPy(by);
  const p2x = toPx(cx), p2y = toPy(cy);
  const minX = Math.max(0, Math.floor(Math.min(p0x, p1x, p2x)));
  const maxX = Math.min(RW - 1, Math.ceil(Math.max(p0x, p1x, p2x)));
  const minY = Math.max(0, Math.floor(Math.min(p0y, p1y, p2y)));
  const maxY = Math.min(RH - 1, Math.ceil(Math.max(p0y, p1y, p2y)));
  const area = (p1x - p0x) * (p2y - p0y) - (p2x - p0x) * (p1y - p0y);
  if (Math.abs(area) < 1e-9) continue;

  for (let py = minY; py <= maxY; py++) {
    const fy = py + 0.5;
    for (let px = minX; px <= maxX; px++) {
      const fx = px + 0.5;
      const w0 = ((p1x - fx) * (p2y - fy) - (p2x - fx) * (p1y - fy)) / area;
      const w1 = ((p2x - fx) * (p0y - fy) - (p0x - fx) * (p2y - fy)) / area;
      const w2 = 1 - w0 - w1;
      if (w0 < 0 || w1 < 0 || w2 < 0) continue;
      const z = w0 * az + w1 * bz + w2 * cz;
      const idx = py * RW + px;
      if (z > zbuf[idx]) {
        zbuf[idx] = z;
        // smooth vertex normals remove faceting noise from the stipple
        let snx = na[0] * w0 + nb[0] * w1 + nc[0] * w2;
        let sny = na[1] * w0 + nb[1] * w1 + nc[1] * w2;
        let snz = na[2] * w0 + nb[2] * w1 + nc[2] * w2;
        const sl = Math.hypot(snx, sny, snz) || 1;
        snx /= sl; sny /= sl; snz /= sl;
        // orient outward (away from the model centre)
        const mx = w0 * ax + w1 * bx + w2 * cx;
        const my = w0 * ay + w1 * by + w2 * cy;
        const mz = w0 * az + w1 * bz + w2 * cz;
        if (snx * mx + sny * (my - 0.4) + snz * mz < 0) { snx = -snx; sny = -sny; snz = -snz; }
        nbuf[idx * 3] = snx;
        nbuf[idx * 3 + 1] = sny;
        nbuf[idx * 3 + 2] = snz;
        cov[idx] = 1;
      }
    }
  }
}

// ---------------------------------------------------------------- shading
// depth-based ambient occlusion: compare each pixel against blurred depth
function blur(src, radius) {
  const tmp = new Float32Array(RW * RH);
  const out = new Float32Array(RW * RH);
  const win = radius * 2 + 1;
  for (let y = 0; y < RH; y++) {
    let sum = 0;
    for (let x = -radius; x <= radius; x++) sum += src[y * RW + clamp(x, 0, RW - 1)];
    for (let x = 0; x < RW; x++) {
      tmp[y * RW + x] = sum / win;
      sum += src[y * RW + clamp(x + radius + 1, 0, RW - 1)] - src[y * RW + clamp(x - radius, 0, RW - 1)];
    }
  }
  for (let x = 0; x < RW; x++) {
    let sum = 0;
    for (let y = -radius; y <= radius; y++) sum += tmp[clamp(y, 0, RH - 1) * RW + x];
    for (let y = 0; y < RH; y++) {
      out[y * RW + x] = sum / win;
      sum += tmp[clamp(y + radius + 1, 0, RH - 1) * RW + x] - tmp[clamp(y - radius, 0, RH - 1) * RW + x];
    }
  }
  return out;
}
for (let i = 0; i < RW * RH; i++) if (!cov[i]) zbuf[i] = -1;
const near = blur(zbuf, 3);
const far = blur(zbuf, 9);

const L1 = (() => { const v = [-0.44, 0.5, 0.74]; const l = Math.hypot(...v); return v.map((n) => n / l); })();
const L2 = (() => { const v = [0.6, 0.02, 0.8]; const l = Math.hypot(...v); return v.map((n) => n / l); })();
const H = (() => { const v = [L1[0], L1[1], L1[2] + 1]; const l = Math.hypot(...v); return v.map((n) => n / l); })();

const bright = new Float32Array(RW * RH);
const pixelY = new Float32Array(RW * RH); // model-space y for region masks
for (let py = 0; py < RH; py++) {
  for (let px = 0; px < RW; px++) {
    const idx = py * RW + px;
    if (!cov[idx]) continue;
    const nx = nbuf[idx * 3], ny = nbuf[idx * 3 + 1], nz = nbuf[idx * 3 + 2];
    const mx = BOUND.x0 + (px + 0.5) / sx;
    const my = BOUND.y1 - (py + 0.5) / sy;
    pixelY[idx] = my;

    const d1 = Math.max(0, nx * L1[0] + ny * L1[1] + nz * L1[2]);
    const d2 = Math.max(0, nx * L2[0] + ny * L2[1] + nz * L2[2]);
    const spec = Math.pow(Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]), 22);
    const concavNear = clamp((near[idx] - zbuf[idx]) * 2.2, 0, 1);
    const concavFar = clamp((far[idx] - zbuf[idx]) * 1.35, 0, 1);
    const ao = clamp(1 - concavNear * 0.5 - concavFar * 0.36, 0.34, 1);

    let b = (0.2 + d1 * 0.74 + d2 * 0.36 + spec * 0.34) * ao;

    // sweater: bold horizontal knit stripes carved into the shoulders
    const sweater = smoothstep(-1.2, -1.7, my);
    if (sweater > 0) {
      const phase = my * 13 + 0.55 * Math.cos(mx * 0.75) - 0.25 * Math.sin(mx * 1.7);
      const band = smoothstep(-0.5, 0.35, Math.sin(phase));
      const knit = 0.2 + band * 0.95;
      const shade = clamp(0.5 + d1 * 0.62 + d2 * 0.28 + spec * 0.18, 0, 1.15) * (0.72 + 0.28 * ao);
      b = b * (1 - sweater) + shade * knit * sweater;
    }

    // gentle contrast expansion so features survive the stipple
    b = clamp(b, 0, 1.2);
    b = clamp((b - 0.05) / 0.9, 0, 1.1);
    bright[idx] = Math.pow(b, 1.05);
  }
}

// ---------------------------------------------------------------- sampling
const cdf = new Float32Array(RW * RH);
let acc = 0;
for (let i = 0; i < RW * RH; i++) {
  if (cov[i]) acc += 0.06 + bright[i] * 1.1;
  cdf[i] = acc;
}
function pickPixel(target) {
  let lo = 0, hi = RW * RH - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (cdf[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// World placement of the scan: bottom of the bust rests just above the platform
const S = 0.425;
const MIN_Y = BOUND.y0;
const BASE_Y = -0.055;
const Z_CENTER = -0.15;

const posOut = new Float32Array(N * 4);
const infoOut = new Float32Array(N * 4);

for (let i = 0; i < HEAD_COUNT; i++) {
  const idx = pickPixel(rng() * acc);
  const px = idx % RW;
  const py = (idx - px) / RW;
  const mx = BOUND.x0 + (px + rng()) / sx;
  const my = BOUND.y1 - (py + rng()) / sy;
  const wz = zbuf[idx] * S + Z_CENTER;

  posOut[i * 4] = mx * S;
  posOut[i * 4 + 1] = (my - MIN_Y) * S + BASE_Y;
  posOut[i * 4 + 2] = wz;
  posOut[i * 4 + 3] = 1;

  const b = clamp(bright[idx], 0, 1);
  infoOut[i * 4] = 0;
  infoOut[i * 4 + 1] = 0.46 + b * 0.44;
  infoOut[i * 4 + 2] = 0.24 + b * 0.76;
  infoOut[i * 4 + 3] = 0;
}

// Remaining padding points stay at alpha 0.
for (let i = HEAD_COUNT; i < N; i++) {
  posOut[i * 4 + 1] = -50;
  infoOut[i * 4 + 2] = 0;
}

// The second half of the old pool is unused now (TOTAL > HEAD_COUNT only
// mattered when the sweater was procedural), so park BODY_COUNT points too.
for (let i = HEAD_COUNT; i < TOTAL; i++) {
  posOut[i * 4 + 1] = -50;
  infoOut[i * 4 + 2] = 0;
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
const out = Buffer.alloc(8 + N * 4 * 4 * 2);
out.writeUInt32LE(N, 0);
out.writeUInt32LE(TEX_W, 4);
Buffer.from(posOut.buffer).copy(out, 8);
Buffer.from(infoOut.buffer).copy(out, 8 + N * 4 * 4);
fs.writeFileSync(OUT, out);

const stats = { minX: 9, maxX: -9, minY: 9, maxY: -9, minZ: 9, maxZ: -9 };
for (let i = 0; i < HEAD_COUNT; i++) {
  stats.minX = Math.min(stats.minX, posOut[i * 4]);
  stats.maxX = Math.max(stats.maxX, posOut[i * 4]);
  stats.minY = Math.min(stats.minY, posOut[i * 4 + 1]);
  stats.maxY = Math.max(stats.maxY, posOut[i * 4 + 1]);
  stats.minZ = Math.min(stats.minZ, posOut[i * 4 + 2]);
  stats.maxZ = Math.max(stats.maxZ, posOut[i * 4 + 2]);
}
console.log("wrote", path.relative(ROOT, OUT), "points", HEAD_COUNT, "padded", N);
console.log("bounds", stats);

// optional preview PGM for quick inspection
if (process.argv[3]) {
  const pgm = Buffer.alloc(RW * RH);
  for (let i = 0; i < RW * RH; i++) pgm[i] = cov[i] ? Math.round(clamp(bright[i], 0, 1) * 255) : 0;
  fs.writeFileSync(process.argv[3], Buffer.concat([Buffer.from(`P5\n${RW} ${RH}\n255\n`), pgm]));
  console.log("preview", process.argv[3]);
}
