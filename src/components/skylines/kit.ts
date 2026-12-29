// A small drawing kit for the hero skylines. Every city is drawn in the same
// 1600 × 400 viewBox from simple shapes, so the style stays consistent.
// Shapes are SVG path strings; a Sketch collects them by paint order and CSS
// class (see world.css for what each class looks like by day and by night).

export const W = 1600;
export const H = 400;

export type Pt = [number, number];

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Deterministic pseudo-random numbers, so drawings are identical on every build. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    range: (min: number, max: number) => min + next() * (max - min),
    int: (min: number, max: number) => Math.floor(min + next() * (max - min + 1)),
    chance: (p: number) => next() < p,
  };
}
export type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Primitive shapes (all return path data)
// ---------------------------------------------------------------------------

/** Rectangle from its top-left corner. */
export const rect = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`;

export const poly = (pts: Pt[]) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}Z`;

export const line = (pts: Pt[]) => `M${pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join('L')}`;

export const circle = (cx: number, cy: number, r: number) =>
  `M${r1(cx - r)} ${r1(cy)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-2 * r)} 0Z`;

/** Smooth curve through points (Catmull–Rom → cubic Bézier). Closed down to `baseY` if given. */
export function smooth(pts: Pt[], baseY?: number): string {
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  if (baseY !== undefined) {
    d += `L${r1(pts[pts.length - 1][0])} ${r1(baseY)}L${r1(pts[0][0])} ${r1(baseY)}Z`;
  }
  return d;
}

/** House with a pitched roof. `base` is the ground line. */
export const gable = (x: number, base: number, w: number, wallH: number, roofH: number) =>
  poly([
    [x, base],
    [x, base - wallH],
    [x + w / 2, base - wallH - roofH],
    [x + w, base - wallH],
    [x + w, base],
  ]);

/** Dutch stepped gable. */
export function steppedGable(x: number, base: number, w: number, wallH: number, steps = 3, stepH = 9): string {
  const pts: Pt[] = [
    [x, base],
    [x, base - wallH],
  ];
  const inset = w / 2 / (steps + 1);
  for (let i = 1; i <= steps; i++) {
    pts.push([x + inset * (i - 1) + inset * 0.15, base - wallH - stepH * (i - 1)]);
    pts.push([x + inset * i, base - wallH - stepH * (i - 1)]);
    pts.push([x + inset * i, base - wallH - stepH * i]);
  }
  const top = base - wallH - stepH * steps;
  pts.push([x + w - inset * steps, top]);
  for (let i = steps; i >= 1; i--) {
    pts.push([x + w - inset * i, base - wallH - stepH * (i - 1)]);
    pts.push([x + w - inset * (i - 1) - inset * 0.15, base - wallH - stepH * (i - 1)]);
  }
  pts.push([x + w, base - wallH], [x + w, base]);
  return poly(pts);
}

/** Tower with a pointed spire. */
export const spire = (cx: number, base: number, w: number, h: number, spireH: number) =>
  poly([
    [cx - w / 2, base],
    [cx - w / 2, base - h],
    [cx, base - h - spireH],
    [cx + w / 2, base - h],
    [cx + w / 2, base],
  ]);

/** Pyramid or roof cap sitting on `baseY`. */
export const cap = (cx: number, baseY: number, w: number, h: number) =>
  poly([
    [cx - w / 2, baseY],
    [cx, baseY - h],
    [cx + w / 2, baseY],
  ]);

/** Half-ellipse dome sitting on `baseY`. */
export const dome = (cx: number, baseY: number, r: number, h = r) =>
  `M${r1(cx - r)} ${r1(baseY)}A${r1(r)} ${r1(h)} 0 0 1 ${r1(cx + r)} ${r1(baseY)}Z`;

/** Onion / bulb dome ending in a point. */
export const onion = (cx: number, baseY: number, r: number, h: number) =>
  `M${r1(cx - r * 0.78)} ${r1(baseY)}C${r1(cx - r * 1.3)} ${r1(baseY - h * 0.38)} ${r1(cx - r * 0.85)} ${r1(
    baseY - h * 0.72,
  )} ${r1(cx)} ${r1(baseY - h)}C${r1(cx + r * 0.85)} ${r1(baseY - h * 0.72)} ${r1(cx + r * 1.3)} ${r1(
    baseY - h * 0.38,
  )} ${r1(cx + r * 0.78)} ${r1(baseY)}Z`;

/** Opening with a round top (windows, arcades). `base` is the bottom edge. */
export const archHole = (x: number, base: number, w: number, h: number) => {
  const r = w / 2;
  return `M${r1(x)} ${r1(base)}V${r1(base - h + r)}A${r1(r)} ${r1(r)} 0 0 1 ${r1(x + w)} ${r1(base - h + r)}V${r1(base)}Z`;
};

/** Pointed (Gothic / Venetian) arch opening. */
export const pointedArch = (x: number, base: number, w: number, h: number) =>
  `M${r1(x)} ${r1(base)}V${r1(base - h * 0.62)}Q${r1(x)} ${r1(base - h * 0.92)} ${r1(x + w / 2)} ${r1(base - h)}Q${r1(
    x + w,
  )} ${r1(base - h * 0.92)} ${r1(x + w)} ${r1(base - h * 0.62)}V${r1(base)}Z`;

/** Repeat a shape along x. */
export function repeat(n: number, x0: number, step: number, draw: (x: number, i: number) => string): string {
  let d = '';
  for (let i = 0; i < n; i++) d += draw(x0 + i * step, i);
  return d;
}

/**
 * Grid of windows split into "lit at night" and "dark" sets, chosen at random
 * so evening skylines look lived-in.
 */
export function windowGrid(
  rand: Rng,
  x: number,
  y: number,
  cols: number,
  rows: number,
  w: number,
  h: number,
  gx: number,
  gy: number,
  lit = 0.55,
  shape: 'rect' | 'arch' = 'rect',
): { on: string; off: string } {
  let on = '';
  let off = '';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x + c * (w + gx);
      const wy = y + r * (h + gy);
      const d = shape === 'arch' ? archHole(wx, wy + h, w, h) : rect(wx, wy, w, h);
      if (rand.chance(lit)) on += d;
      else off += d;
    }
  }
  return { on, off };
}

/** Round, slightly irregular tree crown with a short trunk. */
export function tree(rand: Rng, cx: number, base: number, r: number, trunk = r * 0.45): { crown: string; trunk: string } {
  const cy = base - trunk - r * 0.85;
  const pts: Pt[] = [];
  const n = 6;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI + (i / n) * Math.PI; // top half, left to right
    const rr = r * rand.range(0.82, 1.08);
    pts.push([cx + Math.cos(a) * rr * 1.08, cy + Math.sin(a) * rr]);
  }
  const bottom = cy + r * 0.55;
  const crown = `${smooth(pts).replace(/^M/, 'M')}Q${r1(cx + r * 0.9)} ${r1(bottom)} ${r1(cx)} ${r1(bottom)}Q${r1(
    cx - r * 0.9,
  )} ${r1(bottom)} ${r1(pts[0][0])} ${r1(pts[0][1])}Z`;
  return { crown, trunk: line([[cx, base], [cx, bottom - 2]]) };
}

/** Tall narrow cypress / poplar. */
export const cypress = (cx: number, base: number, w: number, h: number) =>
  `M${r1(cx)} ${r1(base - h)}C${r1(cx + w * 0.75)} ${r1(base - h * 0.62)} ${r1(cx + w * 0.62)} ${r1(base - h * 0.12)} ${r1(
    cx,
  )} ${r1(base)}C${r1(cx - w * 0.62)} ${r1(base - h * 0.12)} ${r1(cx - w * 0.75)} ${r1(base - h * 0.62)} ${r1(cx)} ${r1(
    base - h,
  )}Z`;

/** Palm tree: a gently curved tapered trunk and a crown of drooping fronds. */
export function palm(rand: Rng, x: number, base: number, h: number, lean = 0): { trunk: string; fronds: string } {
  const topX = x + lean;
  const topY = base - h;
  const midX = x + lean * 0.35 + h * 0.06 * Math.sign(lean || 1);
  const w0 = Math.max(3, h * 0.055);
  const w1 = Math.max(1.8, h * 0.028);
  const trunk = `M${r1(x - w0)} ${r1(base)}Q${r1(midX - w0)} ${r1(base - h * 0.5)} ${r1(topX - w1)} ${r1(topY)}L${r1(
    topX + w1,
  )} ${r1(topY)}Q${r1(midX + w0)} ${r1(base - h * 0.5)} ${r1(x + w0)} ${r1(base)}Z`;

  let fronds = '';
  const count = 8;
  for (let i = 0; i < count; i++) {
    // Spread fronds across a fan from left to right; outer ones droop more.
    const t = i / (count - 1); // 0..1
    const angle = Math.PI * (1.02 - t * 1.04) + rand.range(-0.08, 0.08); // ~184° → ~-3°
    const len = h * rand.range(0.36, 0.5);
    const droop = len * (0.35 + Math.abs(Math.cos(angle)) * 0.55);
    const tipX = topX + Math.cos(angle) * len;
    const tipY = topY - Math.sin(angle) * len * 0.55 + droop;
    const midFX = topX + Math.cos(angle) * len * 0.55;
    const midFY = topY - Math.sin(angle) * len * 0.75 - len * 0.08;
    const thick = Math.max(2.2, h * 0.04);
    fronds += `M${r1(topX)} ${r1(topY)}Q${r1(midFX)} ${r1(midFY - thick)} ${r1(tipX)} ${r1(tipY)}Q${r1(midFX)} ${r1(
      midFY + thick,
    )} ${r1(topX)} ${r1(topY + 1)}Z`;
  }
  return { trunk, fronds };
}

/** Short horizontal glints on water. */
export function shimmer(rand: Rng, x0: number, x1: number, y0: number, y1: number, count: number): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const y = rand.range(y0, y1);
    const depth = (y - y0) / Math.max(1, y1 - y0); // nearer = longer
    const len = rand.range(8, 26) * (0.6 + depth);
    const x = rand.range(x0, x1 - len);
    d += `M${r1(x)} ${r1(y)}h${r1(len)}`;
  }
  return d;
}

/** Point on a quadratic Bézier. */
export const quadAt = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => [
  (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t ** 2 * p2[0],
  (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t ** 2 * p2[1],
];

// ---------------------------------------------------------------------------
// Wings: every drawing continues past its 0–1600 composition on both sides.
// The hero scales the skyline to the height it can spare, so on wide, short
// screens the composition sits in the middle and the wings fill the width.
// ---------------------------------------------------------------------------

export const WING = 1100;
export const XL = -WING;
export const XR = W + WING;
export const VIEWBOX = `${XL} 0 ${XR - XL} ${H}`;

/** The left and right wing spans, as [from, to] pairs. */
export const WINGS: [number, number][] = [
  [XL, 0],
  [W, XR],
];

/** Height of a polyline at x (linear between its points); used to stand trees on hills. */
export function heightAt(pts: Pt[], x: number): number {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0 || 1);
  }
  return pts[pts.length - 1][1];
}

/** Points of a gently wavy ridge from x0 to x1 around height y (±amp); ends can be pinned. */
export function ridgePoints(rand: Rng, x0: number, x1: number, y: number, amp: number, pin: { from?: number; to?: number } = {}, step = 150): Pt[] {
  const pts: Pt[] = [[x0, pin.from ?? y + rand.range(-amp, amp)]];
  for (let x = x0 + step * rand.range(0.7, 1.1); x < x1 - step * 0.5; x += step * rand.range(0.7, 1.3)) {
    pts.push([x, y + rand.range(-amp, amp)]);
  }
  pts.push([x1, pin.to ?? y + rand.range(-amp, amp)]);
  return pts;
}

/** Jagged mountains from x0 to x1 (peaks between yTop and yLow), closed to baseY, with snow on the highest peaks. */
export function peaks(rand: Rng, x0: number, x1: number, yTop: number, yLow: number, baseY: number, pin: { from?: number; to?: number } = {}): { range: string; snow: string } {
  const pts: Pt[] = [[x0, pin.from ?? rand.range(yTop, yLow)]];
  let high = true;
  for (let x = x0 + rand.range(40, 80); x < x1 - 40; x += rand.range(50, 92)) {
    const mid = (yTop + yLow) / 2;
    pts.push([x, high ? rand.range(yTop, mid) : rand.range(mid, yLow)]);
    high = !high;
  }
  pts.push([x1, pin.to ?? rand.range(yTop, yLow)]);
  let snow = '';
  const snowLine = yTop + (yLow - yTop) * 0.32;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i];
    if (py > snowLine || py > pts[i - 1][1] || py > pts[i + 1][1]) continue;
    const lerp = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const left = lerp(pts[i], pts[i - 1], 0.26);
    const right = lerp(pts[i], pts[i + 1], 0.26);
    snow += poly([
      left,
      [px, py],
      right,
      [right[0] - (right[0] - px) * 0.4, right[1] + 3],
      [px + 2, py + (right[1] - py) * 0.7],
      [left[0] + (px - left[0]) * 0.45, left[1] + 4],
    ]);
  }
  return { range: poly([[x0, baseY], ...pts, [x1, baseY]]), snow };
}

export type Front = [x: number, w: number, h: number];

/** A row of houses from x0 to x1 standing on `base`; returns the outline and each front (for windows). */
export function houseRow(
  rand: Rng,
  x0: number,
  x1: number,
  base: number,
  o: { w: [number, number]; h: [number, number]; roof?: 'gable' | 'stepped' | 'flat'; roofH?: [number, number]; gap?: [number, number] },
): { d: string; fronts: Front[] } {
  let d = '';
  const fronts: Front[] = [];
  for (let x = x0; x < x1; ) {
    const w = Math.min(rand.int(o.w[0], o.w[1]), x1 - x);
    if (w < o.w[0] * 0.7) break;
    const h = rand.int(o.h[0], o.h[1]);
    const roof = o.roof ?? 'gable';
    if (roof === 'stepped') d += steppedGable(x, base, w, h, rand.int(2, 3), 8);
    else if (roof === 'flat') d += rect(x, base - h, w, h);
    else d += gable(x, base, w, h, rand.int(o.roofH?.[0] ?? 10, o.roofH?.[1] ?? 16));
    fronts.push([x, w, h]);
    x += w + (o.gap ? rand.int(o.gap[0], o.gap[1]) : 0);
  }
  return { d, fronts };
}

/** Simple window grids for house fronts: two or three columns, as many rows as fit. */
export function frontWindows(rand: Rng, fronts: Front[], base: number, lit = 0.5, size: [number, number] = [7, 10]): { on: string; off: string } {
  let on = '';
  let off = '';
  for (const [x, w, h] of fronts) {
    const cols = w > 46 ? 3 : 2;
    const gx = (w - 14 - cols * size[0]) / Math.max(1, cols - 1);
    const rows = Math.max(1, Math.floor((h - 20) / (size[1] + 10)));
    const g = windowGrid(rand, x + 7, base - h + 10, cols, rows, size[0], size[1], gx, 10, lit);
    on += g.on;
    off += g.off;
  }
  return { on, off };
}

/** Glints on the water of both wings, at the same density as `countInCore` over the composition. */
export function wingShimmer(rand: Rng, y0: number, y1: number, countInCore: number): string {
  const n = Math.round((countInCore * WING) / W);
  return WINGS.map(([a, b]) => shimmer(rand, a, b, y0, y1, n)).join('');
}

// ---------------------------------------------------------------------------
// Sketch: collect shapes in paint order, then emit compact SVG
// ---------------------------------------------------------------------------

export class Sketch {
  private items: { cls: string; d: string }[] = [];
  /** Consecutive trees, palms or window sets are gathered here and emitted as one path per class. */
  private pending: Record<string, string> | null = null;

  private push(cls: string, d: string): void {
    if (!d) return;
    const last = this.items[this.items.length - 1];
    if (last && last.cls === cls) last.d += d;
    else this.items.push({ cls, d });
  }

  private flush(): void {
    const p = this.pending;
    this.pending = null;
    if (p) for (const [cls, d] of Object.entries(p)) this.push(cls, d);
  }

  private gather(parts: Record<string, string>): this {
    if (this.pending && Object.keys(this.pending).join() !== Object.keys(parts).join()) this.flush();
    this.pending ??= Object.fromEntries(Object.keys(parts).map((k) => [k, '']));
    for (const [cls, d] of Object.entries(parts)) this.pending[cls] += d;
    return this;
  }

  /** Add a filled/stroked shape. Consecutive shapes with the same class merge into one <path>. */
  add(cls: string, ...ds: string[]): this {
    this.flush();
    for (const d of ds) this.push(cls, d);
    return this;
  }

  windows(set: { on: string; off: string }): this {
    return this.gather({ wo: set.off, w: set.on });
  }

  tree(t: { crown: string; trunk: string }): this {
    return this.gather({ l: t.trunk, tr: t.crown });
  }

  palm(p: { trunk: string; fronds: string }): this {
    return this.gather({ pt: p.trunk, pf: p.fronds });
  }

  /** Clusters of houses separated by small groups of trees, filling x0..x1 (used for the wings). */
  town(
    rand: Rng,
    x0: number,
    x1: number,
    base: number,
    house: Parameters<typeof houseRow>[4],
    o: { cls?: string; trees?: [number, number]; lit?: number; cluster?: [number, number] } = {},
  ): this {
    let houses = '';
    const fronts: Front[] = [];
    const trees: { crown: string; trunk: string }[] = [];
    for (let x = x0; x < x1; ) {
      const len = rand.int(o.cluster?.[0] ?? 150, o.cluster?.[1] ?? 320);
      const row = houseRow(rand, x, Math.min(x1, x + len), base, house);
      houses += row.d;
      fronts.push(...row.fronts);
      const last = row.fronts[row.fronts.length - 1];
      x = (last ? last[0] + last[1] : x + len) + rand.int(18, 30);
      if (o.trees) {
        const n = rand.int(1, 3);
        for (let i = 0; i < n && x < x1 - 10; i++) {
          trees.push(tree(rand, x + 12, base, rand.range(o.trees[0], o.trees[1])));
          x += rand.int(28, 40);
        }
        x += rand.int(8, 20);
      } else {
        x += rand.int(10, 40);
      }
    }
    this.add(o.cls ?? 'n', houses);
    this.windows(frontWindows(rand, fronts, base, o.lit ?? 0.45));
    for (const t of trees) this.tree(t);
    return this;
  }

  svg(): string {
    this.flush();
    return this.items.map(({ cls, d }) => `<path class="${cls}" d="${d}"/>`).join('');
  }
}
