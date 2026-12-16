import type { SculptureKind } from "@/data/portfolio";

/**
 * Every sculpture is a fixed-size point cloud (POINT_COUNT points).
 * A vertex shader interpolates between two clouds, which gives the
 * "burst into dots and re-form" transition without geometry rebuilds.
 */
export const TEX_WIDTH = 1024;
export const POINT_COUNT = 1024 * 47; // 48128 — matches the generated portrait binary

export interface ShapeData {
  pos: Float32Array;
  info: Float32Array;
}

interface AddOpts {
  size?: number;
  alpha?: number;
  accent?: boolean;
}

type Rng = () => number;

function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

class Builder {
  pos = new Float32Array(POINT_COUNT * 4);
  info = new Float32Array(POINT_COUNT * 4);
  i = 0;
  rng: Rng;

  constructor(seed: number) {
    this.rng = mulberry32(seed);
  }

  add(x: number, y: number, z: number, o: AddOpts = {}) {
    if (this.i >= POINT_COUNT) return;
    const k = this.i * 4;
    this.pos[k] = x;
    this.pos[k + 1] = y;
    this.pos[k + 2] = z;
    this.pos[k + 3] = 1;
    this.info[k] = o.accent ? 1 : 0;
    this.info[k + 1] = o.size ?? 1;
    this.info[k + 2] = o.alpha ?? 1;
    this.info[k + 3] = 0;
    this.i++;
  }

  finish(): ShapeData {
    // Remaining points are parked far below the platform with zero alpha.
    for (let j = this.i; j < POINT_COUNT; j++) {
      const k = j * 4;
      this.pos[k] = 0;
      this.pos[k + 1] = -50;
      this.pos[k + 2] = 0;
      this.pos[k + 3] = 1;
      this.info[k] = 0;
      this.info[k + 1] = 0;
      this.info[k + 2] = 0;
    }
    return { pos: this.pos, info: this.info };
  }
}

/* ------------------------------------------------------------------ helpers */

function stippleBox(
  b: Builder,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  d: number,
  count: number,
  o: AddOpts & { accentChance?: number; shade?: boolean } = {},
) {
  const R = b.rng;
  const areas = [w * d, w * h, w * h, d * h, d * h];
  const total = areas.reduce((a, v) => a + v, 0);
  for (let n = 0; n < count; n++) {
    let pick = R() * total;
    let face = 0;
    while (face < 4 && pick > areas[face]) {
      pick -= areas[face];
      face++;
    }
    const a = R() - 0.5;
    const c = R() - 0.5;
    let x = cx;
    let y = cy;
    let z = cz;
    let lit = 0.9;
    if (face === 0) {
      x += a * w;
      z += c * d;
      y += h / 2;
      lit = 1.02;
    } else if (face === 1) {
      x += a * w;
      y += c * h;
      z += d / 2;
      lit = 0.98;
    } else if (face === 2) {
      x += a * w;
      y += c * h;
      z -= d / 2;
      lit = 0.85;
    } else if (face === 3) {
      x += w / 2;
      y += c * h;
      z += a * d;
      lit = 0.86;
    } else {
      x -= w / 2;
      y += c * h;
      z += a * d;
      lit = 0.9;
    }
    const shade = o.shade === false ? 1 : lit;
    b.add(x, y, z, {
      accent: o.accent || (o.accentChance ? R() < o.accentChance : false),
      size: (o.size ?? 1) * shade,
      alpha: o.alpha ?? 1,
    });
  }
}

function stippleQuad(
  b: Builder,
  center: [number, number, number],
  u: [number, number, number],
  v: [number, number, number],
  count: number,
  o: AddOpts & { alphaJitter?: number; sizeJitter?: number } = {},
) {
  const R = b.rng;
  for (let n = 0; n < count; n++) {
    const a = R() - 0.5;
    const c = R() - 0.5;
    const jx = (R() - 0.5) * 0.008;
    const jy = (R() - 0.5) * 0.008;
    b.add(
      center[0] + u[0] * a + v[0] * c + jx,
      center[1] + u[1] * a + v[1] * c + jy,
      center[2] + u[2] * a + v[2] * c,
      {
        accent: o.accent,
        size: (o.size ?? 1) * (1 - (o.sizeJitter ?? 0) + R() * (o.sizeJitter ?? 0) * 2),
        alpha: clamp01((o.alpha ?? 1) * (1 - (o.alphaJitter ?? 0) + R() * (o.alphaJitter ?? 0) * 2)),
      },
    );
  }
}

function dottedLine(
  b: Builder,
  a: [number, number, number],
  c: [number, number, number],
  count: number,
  radius = 0.012,
  o: AddOpts = {},
) {
  const R = b.rng;
  for (let n = 0; n < count; n++) {
    const t = R();
    const th = R() * Math.PI * 2;
    const ph = Math.acos(2 * R() - 1);
    const rr = radius * Math.cbrt(R());
    b.add(
      a[0] + (c[0] - a[0]) * t + Math.sin(ph) * Math.cos(th) * rr,
      a[1] + (c[1] - a[1]) * t + Math.sin(ph) * Math.sin(th) * rr,
      a[2] + (c[2] - a[2]) * t + Math.cos(ph) * rr,
      o,
    );
  }
}

function polyline(
  b: Builder,
  pts: [number, number, number][],
  count: number,
  radius = 0.012,
  o: AddOpts = {},
) {
  const segs = pts.length - 1;
  let remaining = count;
  for (let s = 0; s < segs; s++) {
    const c = s === segs - 1 ? remaining : Math.round(count / segs);
    dottedLine(b, pts[s], pts[s + 1], c, radius, o);
    remaining -= c;
  }
}

function outlineRect(
  b: Builder,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  count: number,
  radius = 0.011,
  o: AddOpts = {},
  ry = 0,
) {
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  const pts: [number, number, number][] = [
    [-w / 2, -h / 2],
    [w / 2, -h / 2],
    [w / 2, h / 2],
    [-w / 2, h / 2],
    [-w / 2, -h / 2],
  ].map(([x, y]) => [cx + x * c, cy + y, cz - x * s] as [number, number, number]);
  polyline(b, pts, count, radius, o);
}

function ellipse(
  b: Builder,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  count: number,
  radius = 0.014,
  o: AddOpts = {},
  start = 0,
  end = Math.PI * 2,
  plane: "xy" | "xz" = "xy",
) {
  const R = b.rng;
  for (let n = 0; n < count; n++) {
    const a = start + R() * (end - start);
    const rr = radius * Math.cbrt(R());
    const dx = Math.cos(a) * rx;
    const dy = Math.sin(a) * ry;
    if (plane === "xy") {
      b.add(cx + dx + (R() - 0.5) * rr, cy + dy + (R() - 0.5) * rr, cz + (R() - 0.5) * rr, o);
    } else {
      b.add(cx + dx + (R() - 0.5) * rr, cy + (R() - 0.5) * rr, cz + dy + (R() - 0.5) * rr, o);
    }
  }
}

function ellipsoid(
  b: Builder,
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  count: number,
  o: AddOpts & {
    zMin?: number;
    yMin?: number;
    yMax?: number;
    mod?: (x: number, y: number, z: number, lit: number) => { size?: number; alpha?: number } | null;
    accentChance?: number;
  } = {},
) {
  const R = b.rng;
  let placed = 0;
  let guard = 0;
  while (placed < count && guard < count * 12) {
    guard++;
    const th = R() * Math.PI * 2;
    const u = R() * 2 - 1;
    const sq = Math.sqrt(1 - u * u);
    const nx = sq * Math.cos(th);
    const ny = u;
    const nz = sq * Math.sin(th);
    const x = nx;
    const y = ny;
    const z = nz;
    if (o.zMin !== undefined && nz < o.zMin) continue;
    if (o.yMin !== undefined && ny < o.yMin) continue;
    if (o.yMax !== undefined && ny > o.yMax) continue;
    const lit = clamp01(0.5 + nx * 0.28 + ny * 0.42 + nz * 0.55);
    const mod = o.mod ? o.mod(x, y, z, lit) : null;
    if (o.mod && mod === null) continue;
    b.add(cx + nx * rx, cy + ny * ry, cz + nz * rz, {
      accent: o.accent || (o.accentChance ? R() < o.accentChance : false),
      size: (o.size ?? 1) * (0.74 + lit * 0.44) * (mod?.size ?? 1),
      alpha: clamp01((o.alpha ?? 1) * (0.72 + lit * 0.28) * (mod?.alpha ?? 1)),
    });
    placed++;
  }
}

function roundRectPath(
  cx: number,
  cy: number,
  w: number,
  h: number,
  r: number,
  perCorner = 8,
): [number, number][] {
  const pts: [number, number][] = [];
  const corners: [number, number, number][] = [
    [cx + w / 2 - r, cy - h / 2 + r, -Math.PI / 2],
    [cx + w / 2 - r, cy + h / 2 - r, 0],
    [cx - w / 2 + r, cy + h / 2 - r, Math.PI / 2],
    [cx - w / 2 + r, cy - h / 2 + r, Math.PI],
  ];
  for (const [ox, oy, a0] of corners) {
    for (let k = 0; k <= perCorner; k++) {
      const a = a0 + (k / perCorner) * (Math.PI / 2);
      pts.push([ox + Math.cos(a) * r, oy + Math.sin(a) * r]);
    }
  }
  return pts;
}

function roundedOutline(
  b: Builder,
  cx: number,
  cy: number,
  cz: number,
  w: number,
  h: number,
  r: number,
  count: number,
  radius = 0.012,
  o: AddOpts = {},
  rotY = 0,
) {
  const path = roundRectPath(cx, cy, w, h, r, 7);
  const cr = Math.cos(rotY);
  const sr = Math.sin(rotY);
  const pts = path.map(([x, y]) => {
    const dx = x - cx;
    return [cx + dx * cr, y, cz - dx * sr] as [number, number, number];
  });
  pts.push(pts[0]);
  polyline(b, pts, count, radius, o);
}

function rotYPoints(b: Builder, from: number, to: number, angle: number) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  for (let j = from; j < to; j++) {
    const k = j * 4;
    const x = b.pos[k];
    const z = b.pos[k + 2];
    b.pos[k] = x * c + z * s;
    b.pos[k + 2] = -x * s + z * c;
  }
}

/* ------------------------------------------------------------------ portrait */

export async function loadPortraitShape(url: string): Promise<ShapeData> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Portrait point cloud not found");
  const buf = await res.arrayBuffer();
  const dv = new DataView(buf);
  const n = dv.getUint32(0, true);
  if (n !== POINT_COUNT) throw new Error("Unexpected portrait point count");
  const pos = new Float32Array(buf, 8, n * 4).slice();
  const info = new Float32Array(buf, 8 + n * 16, n * 4).slice();
  // Keep the bust comfortably inside the disc and give it a little air.
  for (let i = 0; i < n; i++) {
    const k = i * 4;
    pos[k] *= 0.94;
    pos[k + 2] = pos[k + 2] * 0.82 + 0.12;
    pos[k + 1] += 0.04;
  }
  return { pos, info };
}

export function fallbackPortraitShape(): ShapeData {
  const b = new Builder(77);
  ellipsoid(b, 0, 2.55, -0.2, 0.85, 1.15, 0.9, 22000, { size: 1 });
  // shoulders
  const R = b.rng;
  for (let n = 0; n < 20000; n++) {
    const a = (R() * 2 - 1) * 2.4;
    const c = (R() * 2 - 1) * 1.8;
    const r2 = (a / 2.5) ** 2 + ((c + 0.15) / 1.95) ** 2;
    if (r2 >= 1) continue;
    const y = 0.1 + 1.5 * Math.pow(1 - r2, 0.55);
    if (y < 0.2) continue;
    b.add(a, y, c, { size: 0.8 + (Math.sin(y * 25 + c * 4) * 0.5 + 0.5) * 0.5, alpha: 0.5 });
  }
  return b.finish();
}

/* ------------------------------------------------------------------ 1. robot */

function buildRobot(): ShapeData {
  const b = new Builder(101);

  // head
  ellipsoid(b, 0, 2.72, 0, 0.86, 0.82, 0.74, 9200, {});
  // ears
  ellipsoid(b, -0.9, 2.68, 0, 0.16, 0.23, 0.15, 420, {});
  ellipsoid(b, 0.9, 2.68, 0, 0.16, 0.23, 0.15, 420, {});
  // hair springs
  for (let i = 0; i < 6; i++) {
    const x0 = -0.42 + i * 0.17;
    polyline(
      b,
      [
        [x0, 3.48 - Math.abs(x0) * 0.25, 0.02],
        [x0 + (i - 2.5) * 0.05, 3.64 + (i % 2) * 0.05, 0.02],
        [x0 + (i - 2.5) * 0.11, 3.72 - (i % 3) * 0.03, 0.02],
      ],
      70,
      0.018,
      { size: 0.95 },
    );
  }
  // eyes, brows, nose, smile
  for (const sx of [-1, 1]) {
    ellipsoid(b, sx * 0.3, 2.84, 0.69, 0.085, 0.1, 0.045, 360, { size: 1.1, alpha: 1 });
    polyline(
      b,
      [
        [sx * 0.17, 3.03, 0.64],
        [sx * 0.3, 3.08, 0.66],
        [sx * 0.43, 3.02, 0.62],
      ],
      150,
      0.02,
      { size: 1.05 },
    );
  }
  ellipsoid(b, 0, 2.64, 0.735, 0.065, 0.055, 0.035, 110, { size: 1 });
  polyline(
    b,
    [
      [-0.34, 2.52, 0.65],
      [-0.18, 2.4, 0.735],
      [0.06, 2.37, 0.75],
      [0.27, 2.44, 0.7],
      [0.36, 2.53, 0.64],
    ],
    420,
    0.025,
    { size: 1.08 },
  );
  // stripes body
  ellipsoid(b, 0, 1.64, 0, 0.49, 0.56, 0.42, 5600, {
    mod: (_x, y) => {
      const band = 0.5 + 0.5 * Math.sin(y * 27 + 0.7);
      return { size: 0.66 + band * 0.55, alpha: 0.36 + band * 0.64 };
    },
  });
  // arms
  polyline(
    b,
    [
      [-0.38, 1.96, 0.1],
      [-0.96, 2.06, 0.16],
      [-1.22, 2.46, 0.24],
    ],
    1000,
    0.13,
    {
      size: 0.95,
    },
  );
  polyline(
    b,
    [
      [0.38, 1.92, 0.1],
      [0.98, 1.9, 0.16],
      [1.36, 2.02, 0.24],
    ],
    1000,
    0.13,
    { size: 0.95 },
  );
  ellipsoid(b, -1.24, 2.52, 0.25, 0.16, 0.16, 0.15, 420, {});
  ellipsoid(b, 1.43, 2.04, 0.27, 0.16, 0.16, 0.15, 420, {});
  // wrench in left hand
  dottedLine(b, [-1.25, 2.38, 0.27], [-1.25, 3.24, 0.27], 480, 0.045);
  ellipse(b, -1.25, 3.38, 0.27, 0.2, 0.2, 620, 0.05, {}, Math.PI * 0.62, Math.PI * 2.42);
  // paint roller in right hand
  dottedLine(b, [1.44, 2.06, 0.29], [1.74, 2.22, 0.36], 180, 0.035);
  dottedLine(b, [1.74, 2.08, 0.36], [2.06, 2.36, 0.36], 150, 0.035);
  // roller head — orange accent
  const R = b.rng;
  for (let n = 0; n < 1050; n++) {
    const a = (R() - 0.5) * 0.34;
    const c = (R() - 0.5) * 0.62;
    const tilt = -0.52;
    const x = 2.07 + a * Math.cos(tilt) - c * Math.sin(tilt);
    const y = 2.48 + a * Math.sin(tilt) + c * Math.cos(tilt);
    b.add(x, y, 0.34 + (R() - 0.5) * 0.16, { accent: true, size: 1.02, alpha: 0.95 });
  }
  // orange paint drips
  for (let d = 0; d < 3; d++) {
    const dx = 1.83 + d * 0.13;
    dottedLine(b, [dx, 2.26 - d * 0.03, 0.35], [dx + 0.02, 1.92 - d * 0.12, 0.36], 60, 0.022, {
      accent: true,
      alpha: 0.85,
    });
  }
  // legs
  polyline(
    b,
    [
      [-0.2, 1.2, 0.22],
      [-0.52, 1.04, 0.5],
      [-0.74, 0.72, 0.6],
    ],
    900,
    0.16,
    { size: 0.95 },
  );
  ellipsoid(b, -0.92, 0.63, 0.64, 0.3, 0.24, 0.27, 1250, {});
  polyline(
    b,
    [
      [0.2, 1.2, 0.22],
      [0.55, 1.04, 0.5],
      [0.8, 0.72, 0.6],
    ],
    900,
    0.16,
    { size: 0.95 },
  );
  ellipsoid(b, 0.98, 0.63, 0.64, 0.3, 0.24, 0.27, 1250, {});
  // letter blocks on the floor
  for (let i = 0; i < 4; i++) {
    const cx = 0.98 + i * 0.37;
    const cy = 0.64 + (i % 2) * 0.03;
    const cz = 0.62;
    stippleBox(b, cx, cy, cz, 0.29, 0.4, 0.2, 210, {});
    outlineRect(b, cx, cy, cz + 0.105, 0.29, 0.4, 170);
    // an "H"-like hatch inside each block so they read as type blocks
    dottedLine(b, [cx - 0.07, cy - 0.1, cz + 0.11], [cx - 0.07, cy + 0.1, cz + 0.11], 45, 0.017);
    dottedLine(b, [cx + 0.07, cy - 0.1, cz + 0.11], [cx + 0.07, cy + 0.1, cz + 0.11], 45, 0.017);
    dottedLine(b, [cx - 0.07, cy, cz + 0.11], [cx + 0.07, cy, cz + 0.11], 30, 0.017);
  }
  // floor scatter
  for (let n = 0; n < 1300; n++) {
    const a = (R() * 2 - 1) * Math.PI;
    const rr = Math.sqrt(R()) * 1.75;
    b.add(Math.cos(a) * rr * 1.22, 0.12 + R() * 0.05, 0.12 + Math.sin(a) * rr * 0.55, {
      size: 0.7 + R() * 0.5,
      alpha: 0.18 + R() * 0.42,
    });
  }
  return b.finish();
}

/* ------------------------------------------------------------------ 2. easel */

function buildEasel(): ShapeData {
  const b = new Builder(202);
  // easel legs
  dottedLine(b, [-0.98, 0.2, 0.14], [-0.86, 3.14, 0.04], 950, 0.042);
  dottedLine(b, [0.98, 0.2, 0.14], [0.86, 3.14, 0.04], 950, 0.042);
  dottedLine(b, [0, 0.2, -0.36], [0, 2.46, -0.22], 520, 0.04, { size: 0.9 });
  dottedLine(b, [-0.92, 1.02, 0.12], [0.92, 1.02, 0.12], 520, 0.035);
  dottedLine(b, [-1.22, 1.58, 0.34], [1.22, 1.58, 0.34], 820, 0.04);
  dottedLine(b, [-1.22, 1.58, 0.2], [1.22, 1.58, 0.2], 300, 0.035, { size: 0.85 });
  // canvas frame
  outlineRect(b, 0, 2.46, 0.16, 2.04, 1.6, 700, 0.026);
  outlineRect(b, 0, 2.46, 0.13, 2.12, 1.68, 520, 0.018);
  // canvas fill — dappled stipple, brighter at the centre
  stippleQuad(b, [0, 2.46, 0.15], [1.96, 0, 0], [0, 1.52, 0], 3900, {
    alpha: 0.78,
    alphaJitter: 0.24,
    sizeJitter: 0.18,
  });
  // a ringed planet motif on the canvas
  ellipse(b, -0.2, 2.54, 0.19, 0.46, 0.46, 900, 0.022, { size: 1.06, alpha: 1 });
  ellipse(b, -0.2, 2.54, 0.19, 0.64, 0.17, 480, 0.018, { size: 1, alpha: 0.95 });
  for (let n = 0; n < 900; n++) {
    const a = b.rng() * Math.PI * 2;
    const rr = Math.sqrt(b.rng()) * 0.42;
    b.add(-0.2 + Math.cos(a) * rr, 2.54 + Math.sin(a) * rr, 0.2, {
      size: 1.02,
      alpha: 0.55 + b.rng() * 0.4,
    });
  }
  // tiny stars
  for (let n = 0; n < 130; n++) {
    b.add((b.rng() - 0.5) * 1.85, 1.78 + b.rng() * 1.36, 0.18, {
      size: 0.72 + b.rng() * 0.25,
      alpha: 0.8,
    });
  }
  // top rack ticks
  dottedLine(b, [-0.58, 3.31, 0.08], [0.58, 3.31, 0.08], 160, 0.018);
  for (let i = 0; i < 10; i++) {
    const x = -0.52 + i * 0.115;
    dottedLine(b, [x, 3.3, 0.08], [x, 3.44, 0.08], 24, 0.015);
  }
  // keyboard
  stippleBox(b, 0, 0.6, 0.52, 2.15, 0.13, 0.86, 3100, {});
  outlineRect(b, 0, 0.675, 0.52, 2.15, 0.86, 420, 0.012, {}, Math.PI / 2);
  const R = b.rng;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 11; col++) {
      const cx = -0.94 + col * 0.188;
      const cz = 0.18 + row * 0.168;
      for (let k = 0; k < 16; k++) {
        b.add(cx + (R() - 0.5) * 0.14, 0.672, cz + (R() - 0.5) * 0.125, {
          size: 0.86 + R() * 0.18,
          alpha: 0.55 + R() * 0.45,
        });
      }
    }
  }
  // mouse
  ellipsoid(b, 1.58, 0.53, 0.62, 0.3, 0.15, 0.42, 1000, {});
  ellipse(b, 1.58, 0.675, 0.5, 0.065, 0.09, 220, 0.03, { accent: true, size: 1.02 }, 0, Math.PI * 2, "xz");
  // giant orange pencil across the canvas
  dottedLine(b, [0.98, 3.78, 0.42], [0.07, 2.34, 0.55], 1250, 0.07, { accent: true, size: 1.03 });
  dottedLine(b, [0.07, 2.34, 0.55], [-0.07, 2.14, 0.57], 260, 0.052, { size: 0.9 });
  dottedLine(b, [1.02, 3.85, 0.42], [0.96, 3.76, 0.42], 90, 0.075, { accent: true, alpha: 0.8 });
  // orange paint splashes
  for (let n = 0; n < 240; n++) {
    const a = R() * Math.PI * 2;
    const rr = Math.sqrt(R()) * 0.22;
    b.add(-0.32 + Math.cos(a) * rr, 1.86 + Math.sin(a) * rr * 0.8, 0.24, { accent: true, alpha: 0.9 });
  }
  return b.finish();
}

/* ------------------------------------------------------------------ 3. city */

function buildCity(): ShapeData {
  const b = new Builder(303);
  const R = b.rng;
  const U: [number, number] = [0.6, 0.34];
  const V: [number, number] = [-0.6, 0.34];
  const centre = (u: number, v: number): [number, number] => [
    -0.12 + (u - 1.5) * U[0] + (v - 1.5) * V[0],
    -0.02 + (u - 1.5) * U[1] + (v - 1.5) * V[1],
  ];
  const heights = [
    [1.0, 0.62, 1.4, 0.78],
    [0.58, 2.3, 1.12, 0.52],
    [1.32, 0.88, 1.86, 0.7],
    [0.66, 1.22, 0.58, 0.94],
  ];
  const yBase = 0.1;
  const aHalf = 0.4;
  const bHalf = 0.28;
  const density = [1, 0.8, 0.95, 0.75, 0.85];

  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 4; j++) {
      const [cx, cz] = centre(i, j);
      const h = heights[i][j];
      const y1 = yBase + h;
      const at = (a: number, bCoord: number, y: number, w = 1, alpha = 1) => {
        b.add(cx + a * U[0] + bCoord * V[0], y, cz + a * U[1] + bCoord * V[1], {
          size: w,
          alpha,
        });
      };
      // roof
      const topN = Math.round(280 * density[j]);
      for (let n = 0; n < topN; n++) {
        at((R() * 2 - 1) * aHalf, (R() * 2 - 1) * bHalf, y1, 1.02, 0.95);
      }
      // walls: b+ and a+ face the camera more, b- and a- are lighter/dimmer
      const walls: [number, number, number, number, number][] = [
        [bHalf, 1, 0.98, 1, 0.88],
        [-bHalf, 1, 0.95, 5, 0.42],
        [aHalf, 2, 0.92, 2, 0.8],
        [-aHalf, 2, 0.88, 6, 0.36],
      ];
      for (const [fixed, axis, shade, seed, alpha] of walls) {
        const n = Math.round(430 * density[seed % 5] * (h / 1.4));
        for (let n2 = 0; n2 < n; n2++) {
          const t = (R() * 2 - 1) * (axis === 1 ? aHalf : bHalf);
          const y = yBase + R() * h;
          if (axis === 1) at(t, fixed, y, shade, alpha);
          else at(fixed, t, y, shade, alpha);
        }
      }
      // dotted outlines
      const corners: [number, number][] = [
        [-aHalf, -bHalf],
        [aHalf, -bHalf],
        [aHalf, bHalf],
        [-aHalf, bHalf],
      ];
      for (let c = 0; c < 4; c++) {
        const [a0, b0] = corners[c];
        const [a1, b1] = corners[(c + 1) % 4];
        const x0 = cx + a0 * U[0] + b0 * V[0];
        const z0 = cz + a0 * U[1] + b0 * V[1];
        const x1 = cx + a1 * U[0] + b1 * V[0];
        const z1 = cz + a1 * U[1] + b1 * V[1];
        const edgeCount = c < 2 ? 110 : 55;
        dottedLine(b, [x0, y1, z0], [x1, y1, z1], edgeCount, 0.015, { size: 0.95 });
        dottedLine(b, [x0, yBase, z0], [x0, y1, z0], edgeCount, 0.015, { size: 0.98 });
      }
    }
  }
  // orange taxis and their light trails
  const cars: [number, number, 0 | 1][] = [
    [0.5, 1.55, 0],
    [1.5, 0.55, 1],
    [2.5, 1.5, 0],
    [0.52, 2.42, 1],
    [1.48, 2.5, 0],
    [2.52, 0.55, 1],
    [1.5, 1.5, 0],
    [-0.15, 2.0, 1],
    [0.55, 3.05, 0],
  ];
  for (const [u, v, dir] of cars) {
    const [cx, cz] = centre(u, v);
    const dx = dir === 0 ? 0.17 : -0.12;
    const dz = dir === 0 ? 0.07 : 0.14;
    for (let n = 0; n < 75; n++) {
      const a = R() - 0.5;
      const c = R() - 0.5;
      b.add(cx + a * dx * 2 - c * dz * 0.4, 0.14 + R() * 0.11, cz + c * dz * 2 + a * dx * 0.35, {
        accent: true,
        size: 0.95 + R() * 0.2,
        alpha: 0.95,
      });
    }
    // trail
    for (let n = 0; n < 70; n++) {
      const t = R();
      b.add(
        cx - (dir === 0 ? dx : -dz) * (0.4 + t * 1.2) + (R() - 0.5) * 0.05,
        0.15 + (R() - 0.5) * 0.035,
        cz - (dir === 0 ? dz : dx) * (0.4 + t * 1.2) + (R() - 0.5) * 0.05,
        { accent: true, size: 0.62, alpha: 0.7 * (1 - t) },
      );
    }
  }
  // ground scatter
  for (let n = 0; n < 900; n++) {
    b.add(-0.12 + (R() * 2 - 1) * 1.95, 0.12 + R() * 0.02, -0.02 + (R() * 2 - 1) * 1.05, {
      size: 0.62 + R() * 0.3,
      alpha: 0.14 + R() * 0.3,
    });
  }
  return b.finish();
}

/* ------------------------------------------------------------------ 4. windows */

interface WindowSpec {
  cx: number;
  cy: number;
  w: number;
  h: number;
  z: number;
  fill: number;
  alpha: number;
}

function browserWindow(b: Builder, s: WindowSpec) {
  const { cx, cy, w, h, z, fill, alpha } = s;
  const d = 0.11;
  // front + back + sides
  outlineRect(b, cx, cy, z + d, w, h, 620, 0.018, { size: 1.02 });
  outlineRect(b, cx, cy, z - d, w, h, 260, 0.018, { size: 0.85, alpha: 0.75 });
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    dottedLine(
      b,
      [cx + (sx * w) / 2, cy + (sy * h) / 2, z - d],
      [cx + (sx * w) / 2, cy + (sy * h) / 2, z + d],
      30,
      0.016,
      { size: 0.9 },
    );
  }
  // dotted inner glass
  stippleQuad(b, [cx, cy, z + d * 0.2], [w - 0.1, 0, 0], [0, h - 0.1, 0], fill, {
    alpha: alpha,
    alphaJitter: 0.35,
    sizeJitter: 0.22,
  });
  // top chrome bar
  dottedLine(b, [cx - w / 2 + 0.08, cy + h / 2 - 0.14, z + d + 0.01], [cx + w / 2 - 0.08, cy + h / 2 - 0.14, z + d + 0.01], 160, 0.014, {
    size: 1.05,
  });
}

function buildWindows(): ShapeData {
  const b = new Builder(404);
  const start = b.i;
  const R = b.rng;
  // main back window
  browserWindow(b, { cx: 0.25, cy: 2.28, w: 2.85, h: 1.95, z: -0.55, fill: 5000, alpha: 0.86 });
  // blocks inside the back window
  for (let i = 0; i < 3; i++) {
    const cx = -0.66 + i * 0.9;
    outlineRect(b, cx, 2.12, -0.42, 0.76, 0.92, 240, 0.016, { size: 0.95 });
    stippleQuad(b, [cx, 2.12, -0.43], [0.68, 0, 0], [0, 0.82, 0], 260, { alpha: 0.7, alphaJitter: 0.3 });
  }
  // left-mid window
  browserWindow(b, { cx: -0.42, cy: 2.02, w: 2.05, h: 1.7, z: -0.2, fill: 2500, alpha: 0.72 });
  // front tall grid window
  browserWindow(b, { cx: 0.38, cy: 1.68, w: 1.48, h: 2.02, z: 0.14, fill: 2700, alpha: 0.82 });
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const cx = -0.04 + c * 0.43;
      const cy = 2.42 - r * 0.45;
      outlineRect(b, cx, cy, 0.27, 0.35, 0.33, 95, 0.014, { size: 0.95 });
      stippleQuad(b, [cx, cy, 0.262], [0.29, 0, 0], [0, 0.27, 0], 68, { alpha: 0.78, alphaJitter: 0.3 });
    }
  }
  // lower-left window
  browserWindow(b, { cx: -0.45, cy: 1.18, w: 1.72, h: 1.05, z: 0.3, fill: 1700, alpha: 0.78 });
  // right window
  browserWindow(b, { cx: 0.98, cy: 1.55, w: 1.14, h: 1.04, z: 0.22, fill: 1200, alpha: 0.7 });

  // giant orange cursor arrow (Figma-like), filled with dots
  const arrow: [number, number][] = [
    [0, 0],
    [0, -0.58],
    [0.15, -0.44],
    [0.3, -0.74],
    [0.42, -0.68],
    [0.28, -0.4],
    [0.5, -0.4],
  ];
  const cxA = 1.62;
  const cyA = 3.18;
  for (let n = 0; n < 1150; n++) {
    const r1 = R();
    const r2 = R();
    if (r1 + r2 > 1) {
      // reflect into the triangle fan formed by the arrow
    }
    const a = r1;
    const c = r2;
    const k = a + c > 1 ? 1 / (a + c) : 1;
    const i0 = 0;
    const i1 = 1 + Math.floor(R() * (arrow.length - 2));
    const i2 = i1 + 1;
    const p0 = arrow[i0];
    const p1 = arrow[i1];
    const p2 = arrow[i2];
    const w0 = 1 - k * a - k * c;
    const w1 = k * a;
    const w2 = k * c;
    b.add(
      cxA + p0[0] * w0 + p1[0] * w1 + p2[0] * w2,
      cyA + p0[1] * w0 + p1[1] * w1 + p2[1] * w2,
      0.6 + (R() - 0.5) * 0.2,
      { accent: true, size: 1, alpha: 0.96 },
    );
  }
  // selection handles (orange)
  for (const [hx, hy] of [
    [-0.18, 2.6],
    [-0.18, 1.66],
    [0.94, 1.66],
    [0.94, 2.6],
    [-1.08, 2.86],
    [-1.08, 2.26],
  ]) {
    for (let n = 0; n < 34; n++) {
      b.add(hx + (R() - 0.5) * 0.08, hy + (R() - 0.5) * 0.08, 0.55, { accent: true, size: 0.95 });
    }
  }
  rotYPoints(b, start, b.i, -0.32);
  return b.finish();
}

/* ------------------------------------------------------------------ 5. idcard */

function buildIdCard(): ShapeData {
  const b = new Builder(505);
  const R = b.rng;
  // outer frame (double line, with depth)
  roundedOutline(b, 0, 2.08, 0.12, 3.66, 2.68, 0.14, 1900, 0.019, { size: 1.03 });
  roundedOutline(b, 0, 2.08, 0.085, 3.58, 2.6, 0.12, 1100, 0.014, { size: 0.92, alpha: 0.85 });
  roundedOutline(b, 0, 2.08, -0.08, 3.66, 2.68, 0.14, 650, 0.018, { size: 0.82, alpha: 0.6 });
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    dottedLine(
      b,
      [sx * 1.77, 2.08 + sy * 1.3, -0.08],
      [sx * 1.77, 2.08 + sy * 1.3, 0.12],
      30,
      0.018,
      { size: 0.85 },
    );
  }
  // top label pill
  roundedOutline(b, 0, 3.24, 0.16, 0.72, 0.16, 0.05, 260, 0.016, { size: 1 });
  stippleQuad(b, [0, 3.24, 0.16], [0.56, 0, 0], [0, 0.07, 0], 90, { alpha: 0.85 });
  dottedLine(b, [-1.44, 3.24, 0.16], [-0.62, 3.24, 0.16], 80, 0.016, { size: 0.95 });
  dottedLine(b, [0.62, 3.24, 0.16], [1.44, 3.24, 0.16], 80, 0.016, { size: 0.95 });

  // portrait silhouette
  ellipsoid(b, -0.72, 2.38, 0.2, 0.36, 0.42, 0.3, 3200, { size: 1, alpha: 0.95 });
  ellipsoid(b, -0.72, 1.22, 0.16, 0.66, 0.62, 0.3, 2200, { yMin: -0.05, yMax: 0.62, size: 1, alpha: 0.92 });
  // orange scan ring around the portrait
  ellipse(b, -0.72, 2.1, 0.52, 0.65, 0.65, 1050, 0.045, { accent: true, size: 1.05 }, Math.PI * 0.22, Math.PI * 1.72);
  ellipse(b, -0.72, 2.1, 0.5, 0.7, 0.7, 320, 0.02, { accent: true, size: 0.86, alpha: 0.7 }, Math.PI * 0.3, Math.PI * 1.62);
  // little scanner lens
  ellipse(b, -0.08, 1.68, 0.44, 0.15, 0.15, 220, 0.035, { accent: true, size: 1.02 });
  ellipse(b, -0.08, 1.68, 0.44, 0.075, 0.075, 110, 0.03, { accent: true, size: 0.95 });
  dottedLine(b, [-0.2, 1.8, 0.44], [-0.42, 2.0, 0.46], 100, 0.03, { accent: true, alpha: 0.85 });
  // "scan line" across the portrait
  dottedLine(b, [-1.38, 2.12, 0.5], [-0.06, 2.12, 0.5], 190, 0.025, { accent: true, size: 0.8, alpha: 0.55 });

  // text bars
  const bars: [number, number, number, number][] = [
    [0.12, 2.86, 1.34, 0.085],
    [0.12, 2.62, 1.08, 0.08],
    [0.12, 2.4, 1.28, 0.08],
    [0.12, 2.18, 0.72, 0.08],
    [0.12, 1.84, 0.52, 0.05],
    [0.12, 1.7, 0.42, 0.05],
  ];
  for (const [x0, y, len, th] of bars) {
    for (let n = 0; n < 210; n++) {
      b.add(x0 + R() * len, y + (R() - 0.5) * th, 0.16, { size: 1.02, alpha: 0.95 });
    }
  }
  // small text lines near the top
  dottedLine(b, [0.3, 3.07, 0.16], [1.2, 3.07, 0.16], 130, 0.018, { size: 0.95 });
  // barcode rows
  for (let row = 0; row < 2; row++) {
    const y = 1.2 - row * 0.15;
    let x = -1.44;
    while (x < 1.34) {
      const wBar = 0.035 + R() * 0.05;
      const hh = 0.09 + R() * 0.06;
      for (let n = 0; n < 16; n++) {
        b.add(x + R() * wBar, y + (R() - 0.5) * hh, 0.16, { size: 0.92, alpha: 0.95 });
      }
      x += wBar + 0.03 + R() * 0.035;
    }
  }
  // faint interior hatch
  for (let n = 0; n < 650; n++) {
    b.add((R() - 0.5) * 3.3, 0.98 + R() * 2.2, 0.13, { size: 0.6, alpha: 0.16 + R() * 0.2 });
  }
  return b.finish();
}

/* ------------------------------------------------------------------ 6. dashboard */

function stackOfLayers(
  b: Builder,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  layers: number,
  yStart: number,
  stepY: number,
  perLayer: number,
  seedShift = 0,
) {
  const R = b.rng;
  for (let l = 0; l < layers; l++) {
    const y = yStart + l * stepY;
    const shift = Math.sin(l * 1.25 + seedShift) * 0.08;
    const n = perLayer;
    for (let k = 0; k < n; k++) {
      const a = R() * Math.PI * 2;
      const rr = Math.sqrt(R());
      const edge = k > n * 0.55;
      const r = edge ? 0.94 + R() * 0.08 : rr;
      b.add(
        cx + shift + Math.cos(a) * rx * r,
        y + (R() - 0.5) * 0.065,
        cz + Math.sin(a) * rz * r + l * 0.006,
        {
          size: edge ? 1.02 : 0.86 + R() * 0.16,
          alpha: edge ? 0.98 : 0.42 + R() * 0.5,
        },
      );
    }
  }
}

function buildDashboard(): ShapeData {
  const b = new Builder(606);
  const R = b.rng;
  // layered stacks
  stackOfLayers(b, -1.62, -0.12, 0.5, 0.28, 12, 0.36, 0.19, 560, 0.2);
  stackOfLayers(b, -0.55, -0.26, 0.4, 0.24, 17, 0.36, 0.188, 520, 1.4);
  stackOfLayers(b, -1.08, 0.22, 0.34, 0.2, 7, 0.3, 0.18, 360, 2.2);

  // dashboard frame
  const cx = 0.86;
  const cy = 2.16;
  roundedOutline(b, cx, cy, 0.06, 2.02, 2.78, 0.07, 1250, 0.018, { size: 1.04 });
  // header row cards
  for (let i = 0; i < 3; i++) {
    const x = cx - 0.66 + i * 0.66;
    outlineRect(b, x, 3.08, 0.09, 0.52, 0.38, 200, 0.014, { size: 0.96 });
    dottedLine(b, [x - 0.17, 3.16, 0.1], [x + 0.05, 3.16, 0.1], 45, 0.018, { size: 1.02 });
    dottedLine(b, [x - 0.17, 3.05, 0.1], [x + 0.15, 3.05, 0.1], 40, 0.014, { size: 0.85, alpha: 0.75 });
    stippleQuad(b, [x - 0.08, 2.97, 0.1], [0.2, 0, 0], [0, 0.05, 0], 30, { alpha: 0.8 });
  }
  // left chart panel with bars
  outlineRect(b, cx - 0.44, 2.28, 0.09, 0.9, 1.06, 300, 0.016, { size: 0.95 });
  const bars = [0.28, 0.46, 0.38, 0.68, 0.84, 0.56, 0.74];
  bars.forEach((bh, i) => {
    const bx = cx - 0.79 + i * 0.115;
    stippleQuad(b, [bx, 1.84 + bh / 2, 0.1], [0.068, 0, 0], [0, bh, 0], Math.round(85 + bh * 70), {
      size: 0.98,
      alpha: 0.94,
    });
  });
  dottedLine(b, [cx - 0.86, 1.82, 0.1], [cx - 0.02, 1.82, 0.1], 100, 0.014, { size: 1 });
  // right chart panel with a scribble line
  outlineRect(b, cx + 0.46, 2.28, 0.09, 0.72, 1.06, 260, 0.016, { size: 0.95 });
  stippleQuad(b, [cx + 0.46, 2.16, 0.09], [0.64, 0, 0], [0, 0.7, 0], 540, {
    alpha: 0.5,
    alphaJitter: 0.35,
  });
  polyline(
    b,
    [
      [cx + 0.16, 1.98, 0.11],
      [cx + 0.26, 2.16, 0.11],
      [cx + 0.36, 2.06, 0.11],
      [cx + 0.48, 2.34, 0.11],
      [cx + 0.58, 2.26, 0.11],
      [cx + 0.66, 2.52, 0.11],
      [cx + 0.76, 2.62, 0.11],
    ],
    340,
    0.02,
    { size: 1.07 },
  );
  // bottom panel
  outlineRect(b, cx, 1.2, 0.09, 1.86, 0.72, 420, 0.016, { size: 0.95 });
  dottedLine(b, [cx - 0.82, 1.44, 0.1], [cx - 0.2, 1.44, 0.1], 90, 0.018, { size: 0.95 });
  dottedLine(b, [cx - 0.82, 1.2, 0.1], [cx + 0.5, 1.2, 0.1], 130, 0.014, { size: 0.8, alpha: 0.7 });
  dottedLine(b, [cx - 0.82, 1.0, 0.1], [cx + 0.1, 1.0, 0.1], 80, 0.014, { size: 0.8, alpha: 0.6 });

  // orange connectors with nodes
  const curves: [number, number, number, number, number, number, number, number, number, number, number, number][] = [
    [-1.18, 2.28, -0.12, -0.55, 2.74, -0.02, -0.54, 2.86, 0.02, -0.1, 3.0, 0.12],
    [-0.32, 2.42, -0.03, 0.25, 2.12, 0.04, 0.16, 1.82, 0.06, 0.26, 1.78, 0.12],
    [-0.42, 1.92, -0.05, 0.2, 1.72, 0.04, 0.16, 1.54, 0.06, 0.28, 1.52, 0.12],
  ];
  for (const c of curves) {
    const P0 = [c[0], c[1], c[2]];
    const P1 = [c[3], c[4], c[5]];
    const P2 = [c[6], c[7], c[8]];
    const P3 = [c[9], c[10], c[11]];
    const n = 380;
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const m = 1 - t;
      const x = m * m * m * P0[0] + 3 * m * m * t * P1[0] + 3 * m * t * t * P2[0] + t * t * t * P3[0];
      const y = m * m * m * P0[1] + 3 * m * m * t * P1[1] + 3 * m * t * t * P2[1] + t * t * t * P3[1];
      const z = m * m * m * P0[2] + 3 * m * m * t * P1[2] + 3 * m * t * t * P2[2] + t * t * t * P3[2];
      b.add(x + (R() - 0.5) * 0.03, y + (R() - 0.5) * 0.03, z, { size: 0.92, alpha: 0.92 });
    }
    // orange nodes
    for (let t = 0; t <= 1.001; t += 0.5) {
      const m = 1 - t;
      const x = m * m * m * P0[0] + 3 * m * m * t * P1[0] + 3 * m * t * t * P2[0] + t * t * t * P3[0];
      const y = m * m * m * P0[1] + 3 * m * m * t * P1[1] + 3 * m * t * t * P2[1] + t * t * t * P3[1];
      const z = m * m * m * P0[2] + 3 * m * m * t * P1[2] + 3 * m * t * t * P2[2] + t * t * t * P3[2];
      for (let q = 0; q < 80; q++) {
        const th = R() * Math.PI * 2;
        const rr = Math.sqrt(R()) * 0.085;
        b.add(x + Math.cos(th) * rr, y + Math.sin(th) * rr, z + (R() - 0.5) * 0.06, {
          accent: true,
          size: 1.08,
          alpha: 1,
        });
      }
    }
  }
  // orange anchor dots on the stacks
  for (const [x, y] of [
    [-1.6, 2.66],
    [-0.55, 3.52],
    [-1.5, 1.72],
    [-0.45, 2.14],
    [-0.38, 1.6],
  ]) {
    for (let q = 0; q < 70; q++) {
      const th = R() * Math.PI * 2;
      const rr = Math.sqrt(R()) * 0.07;
      b.add(x + Math.cos(th) * rr, y + Math.sin(th) * rr, 0.08, { accent: true, size: 1.05 });
    }
  }
  return b.finish();
}

/* ------------------------------------------------------------------ 7. phone & coins */

function coinStack(
  b: Builder,
  cx: number,
  cz: number,
  rx: number,
  rz: number,
  layers: number,
  yStart: number,
  stepY: number,
  accentTop = false,
) {
  const R = b.rng;
  const thick = stepY * 0.62;
  for (let l = 0; l < layers; l++) {
    const yb = yStart + l * stepY;
    const yt = yb + thick;
    const offset = Math.sin(l * 0.9 + cx * 2) * 0.025;
    // top rim ellipse
    ellipse(b, cx + offset, yt, cz, rx, rz, 150, 0.016, { size: 1, alpha: 0.96 }, 0, Math.PI * 2, "xz");
    // front edge
    const n = 120;
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI;
      const x = cx + offset + Math.cos(a) * rx;
      const z = cz + Math.sin(a) * rz;
      b.add(x, yb + R() * thick, z, { size: 1.02, alpha: 0.95 });
    }
    // inner shadow arc
    ellipse(b, cx + offset, yb, cz, rx * 0.92, rz * 0.92, 45, 0.012, { size: 0.8, alpha: 0.55 }, 0.15, Math.PI - 0.15, "xz");
  }
  // top face of the stack
  const topY = yStart + (layers - 1) * stepY + thick;
  const nTop = 1000;
  for (let k = 0; k < nTop; k++) {
    const a = R() * Math.PI * 2;
    const rr = Math.sqrt(R());
    b.add(cx + Math.cos(a) * rx * 0.94 * rr, topY + (R() - 0.5) * 0.03, cz + Math.sin(a) * rz * 0.94 * rr, {
      accent: accentTop,
      size: 1.02,
      alpha: accentTop ? 0.98 : 0.9,
    });
  }
}

function buildPhone(): ShapeData {
  const b = new Builder(707);
  const R = b.rng;
  // three coin stacks
  coinStack(b, -1.48, -0.08, 0.37, 0.23, 10, 0.34, 0.165, false);
  coinStack(b, -0.64, 0.02, 0.35, 0.22, 14, 0.34, 0.165, true);
  coinStack(b, -1.06, 0.42, 0.34, 0.21, 4, 0.3, 0.16, false);

  // phone frame
  const cx = 0.92;
  const cy = 2.06;
  const w = 1.5;
  const h = 2.9;
  const r = 0.22;
  roundedOutline(b, cx, cy, 0.16, w, h, r, 1400, 0.02, { size: 1.04 });
  roundedOutline(b, cx, cy, 0.1, w - 0.09, h - 0.09, r - 0.04, 900, 0.014, { size: 0.94 });
  roundedOutline(b, cx + 0.07, cy + 0.03, -0.08, w, h, r, 650, 0.018, { size: 0.84, alpha: 0.6 });
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    dottedLine(
      b,
      [cx + sx * (w / 2 - r * 0.3) + 0.07, cy + sy * (h / 2 - r * 0.3) + 0.03, -0.08],
      [cx + sx * (w / 2 - r * 0.3), cy + sy * (h / 2 - r * 0.3), 0.16],
      28,
      0.017,
      { size: 0.85 },
    );
  // notch
  roundedOutline(b, cx, 3.33, 0.18, 0.46, 0.1, 0.05, 150, 0.014, { size: 0.95 });
  stippleQuad(b, [cx, 3.33, 0.18], [0.38, 0, 0], [0, 0.07, 0], 70, { alpha: 0.85 });

  // header lines and tab pill
  dottedLine(b, [cx - 0.52, 3.12, 0.19], [cx - 0.2, 3.12, 0.19], 70, 0.02, { size: 1 });
  dottedLine(b, [cx + 0.28, 3.12, 0.19], [cx + 0.52, 3.12, 0.19], 50, 0.016, { size: 0.85 });
  roundedOutline(b, cx - 0.12, 2.86, 0.19, 0.86, 0.2, 0.06, 250, 0.016, { size: 0.96 });
  stippleQuad(b, [cx - 0.38, 2.86, 0.19], [0.22, 0, 0], [0, 0.09, 0], 80, { alpha: 0.9 });
  dottedLine(b, [cx + 0.1, 2.86, 0.19], [cx + 0.28, 2.86, 0.19], 40, 0.02, { size: 0.86 });

  // area chart
  const curve = (t: number) =>
    2.12 + 0.58 * Math.pow(t, 1.35) + Math.sin(t * 9.2) * 0.055 + Math.sin(t * 21) * 0.025;
  for (let n = 0; n < 1800; n++) {
    const t = R();
    const x = cx - 0.55 + t * 1.1;
    const top = curve(t);
    const y = 2.05 + R() * (top - 2.05);
    const nearTop = 1 - (top - y) / 0.64;
    b.add(x, y, 0.19, { size: 0.82 + nearTop * 0.18, alpha: 0.34 + nearTop * 0.58 });
  }
  for (let k = 0; k < 480; k++) {
    const t = k / 480;
    b.add(cx - 0.55 + t * 1.1, curve(t) + (R() - 0.5) * 0.02, 0.2, { size: 1.03, alpha: 0.98 });
  }
  // account rows
  for (let row = 0; row < 3; row++) {
    const y = 1.76 - row * 0.18;
    ellipse(b, cx - 0.48, y, 0.19, 0.055, 0.055, 50, 0.03, { size: 0.95 });
    dottedLine(b, [cx - 0.34, y + 0.025, 0.19], [cx + 0.02, y + 0.025, 0.19], 45, 0.018, { size: 0.95 });
    dottedLine(b, [cx - 0.34, y - 0.04, 0.19], [cx + 0.14, y - 0.04, 0.19], 40, 0.014, { size: 0.78, alpha: 0.7 });
    dottedLine(b, [cx + 0.26, y, 0.19], [cx + 0.5, y, 0.19], 36, 0.02, { size: 0.95 });
  }
  // bottom tab bar
  for (let i = 0; i < 4; i++) {
    const x = cx - 0.42 + i * 0.28;
    outlineRect(b, x, 1.02, 0.19, 0.12, 0.12, 45, 0.014, { size: 0.9 });
    if (i === 0) stippleQuad(b, [x, 1.02, 0.19], [0.06, 0, 0], [0, 0.06, 0], 22, { alpha: 0.95 });
  }
  // floating dashboard chip left of the phone
  roundedOutline(b, 0.03, 3.05, 0.12, 0.56, 0.26, 0.06, 170, 0.016, { size: 0.95 });
  dottedLine(b, [-0.13, 3.09, 0.13], [0.12, 3.09, 0.13], 45, 0.018, { size: 1 });
  dottedLine(b, [-0.13, 3.01, 0.13], [0.06, 3.01, 0.13], 35, 0.015, { size: 0.85, alpha: 0.8 });
  return b.finish();
}

/* ------------------------------------------------------------------ registry */

const builders: Partial<Record<SculptureKind, () => ShapeData>> = {
  robot: buildRobot,
  easel: buildEasel,
  city: buildCity,
  windows: buildWindows,
  idcard: buildIdCard,
  dashboard: buildDashboard,
  phone: buildPhone,
};

const cache = new Map<SculptureKind, ShapeData>();
let fallbackPortrait: ShapeData | null = null;
let loadedPortrait: ShapeData | null = null;

export function registerPortrait(shape: ShapeData) {
  loadedPortrait = shape;
  cache.set("portrait", shape);
}

export function getShape(kind: SculptureKind): ShapeData {
  const hit = cache.get(kind);
  if (hit) return hit;
  if (kind === "portrait") {
    if (!fallbackPortrait) fallbackPortrait = fallbackPortraitShape();
    return fallbackPortrait;
  }
  const fn = builders[kind];
  const shape = fn ? fn() : fallbackPortraitShape();
  cache.set(kind, shape);
  return shape;
}

export function prewarmShapes(kinds: SculptureKind[]) {
  for (const k of kinds) {
    if (k !== "portrait") getShape(k);
  }
}

export function hasLoadedPortrait() {
  return Boolean(loadedPortrait);
}
