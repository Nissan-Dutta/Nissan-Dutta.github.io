import { Sketch, rng, rect, poly, line, circle, smooth, palm, shimmer, repeat, ridgePoints, wingShimmer, type Pt, type Rng, XL, XR, WINGS } from '../kit';

// South Beach: three of the playful lifeguard stands on stilts with their ramps
// down to the wide sand, the turquoise Atlantic with lines of surf behind,
// palms at the edges and distant high-rises along the shore.

const HORIZON = 232;
const SHORE = 300; // wet-sand line

type Deco = 'deco-pink' | 'deco-mint' | 'deco-yellow' | 'deco-sky';

interface Stand {
  x: number; // centre of the hut
  base: number; // where the stilts meet the sand
  k: number; // scale: further stands are smaller
  cls: Deco;
  trim: Deco;
  roof: 'barrel' | 'wedge' | 'hat';
  ramp: -1 | 1; // ramp runs down to the left or right
  stripes?: Deco[];
}

/**
 * One lifeguard stand, drawn in local units (x right, y up from the sand) and
 * scaled by k: four stilts, a deck with a railing, a hut with a wide lookout
 * window, a sculpted roof, a flag and a ramp.
 */
function stand(s: Sketch, R: Rng, o: Stand): void {
  const P = (lx: number, ly: number): Pt => [o.x + lx * o.k, o.base - ly * o.k];
  const at = (lx: number, ly: number) => P(lx, ly).map((v) => Math.round(v * 10) / 10).join(' ');
  const box = (x0: number, y0: number, x1: number, y1: number) => poly([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]);
  const seg = (pts: [number, number][]) => line(pts.map(([a, b]) => P(a, b)));
  const d = o.ramp;

  // Shadow on the sand
  s.add('refl', `M${P(-80, 0)[0]} ${o.base}Q${o.x} ${o.base + 9 * o.k} ${P(90, 0)[0]} ${o.base}Q${o.x} ${o.base - 5 * o.k} ${P(-80, 0)[0]} ${o.base}Z`);

  // Ramp: a plank from the deck down to the sand, with a handrail on posts and a prop underneath
  const r0 = 66 * d;
  const r1 = 186 * d;
  const plankY = (t: number) => 78 * (1 - t);
  const rampX = (t: number) => r0 + (r1 - r0) * t;
  let posts = seg([[rampX(0.45), plankY(0.45)], [rampX(0.45), 0]]);
  for (const t of [0.33, 0.66, 0.97]) posts += seg([[rampX(t), plankY(t)], [rampX(t), plankY(t) + 18]]);
  s.add('l', posts, seg([[r0, 98], [rampX(0.97), plankY(0.97) + 18]]));
  s.add(`n ${o.trim}`, poly([P(r0, 82), P(r1, 0), P(r1 - 14 * d, 0), P(r0, 74)]));

  // Stilts with cross bracing
  let stilts = '';
  for (const lx of [-50, -18, 14, 46]) stilts += box(lx, 0, lx + 6, 76);
  s.add('l', seg([[-47, 8], [-15, 70]]), seg([[-15, 8], [-47, 70]]), seg([[17, 8], [49, 70]]), seg([[49, 8], [17, 70]]));
  s.add('n', stilts);

  // Hut
  // Under a barrel roof the hut's front wall rises into the vault
  const hut =
    o.roof === 'barrel'
      ? `M${at(-54, 80)}V${P(0, 151.6)[1]}A${60 * o.k} ${22 * o.k} 0 0 1 ${at(54, 151.6)}V${P(0, 80)[1]}Z`
      : box(-54, 80, 54, 142);
  s.add(`n ${o.cls}`, hut);
  if (o.stripes) {
    o.stripes.forEach((c, i) => s.add(`n ${c}`, box(-54, 80 + i * 7, 54, 87 + i * 7)));
  }
  // Lookout window with mullions, and a porthole by the door on the ramp side
  s.add('w', box(-42, 106, 30, 130));
  s.add('l', repeat(3, -24, 18, (lx) => seg([[lx, 106], [lx, 130]])));
  s.windows(R.chance(0.5) ? { on: circle(...P(42, 118), 5 * o.k), off: '' } : { on: '', off: circle(...P(42, 118), 5 * o.k) });

  // Deck and railing across the front
  s.add(`n ${o.trim}`, box(-68, 74, 68, 82));
  s.add('l', seg([[-68, 100], [68, 100]]), repeat(9, -68, 17, (lx) => seg([[lx, 82], [lx, 100]])));

  // Roof
  let roof: string;
  let peak: Pt;
  if (o.roof === 'barrel') {
    // A rounded barrel vault with a deep overhang
    roof = `M${at(-68, 138)}A${68 * o.k} ${30 * o.k} 0 0 1 ${at(68, 138)}L${at(60, 142)}A${60 * o.k} ${22 * o.k} 0 0 0 ${at(-60, 142)}Z`;
    peak = P(0, 168);
  } else if (o.roof === 'wedge') {
    roof = poly([P(-64, 140), P(-64, 148), P(66, 170), P(66, 160)]);
    peak = P(40, 164);
  } else {
    roof = poly([P(-66, 140), P(0, 176), P(66, 140), P(60, 136), P(-60, 136)]);
    peak = P(0, 176);
  }
  s.add(`n ${o.trim}`, roof);

  // Flag on a pole
  const [fx, fy] = peak;
  s.add('l', line([[fx, fy], [fx, fy - 38 * o.k]]));
  s.add('n a-bridge', poly([[fx, fy - 38 * o.k], [fx + 22 * o.k, fy - 33 * o.k], [fx, fy - 26 * o.k]]));
}

export function lifeguard(): string {
  const s = new Sketch();
  const R = rng(3703);
  const RW = rng(3704); // the wings use their own numbers so the composition stays the same

  // Distant high-rises along the shore: Mid-Beach to the north (left), South Pointe to the south (right)
  let towers = '';
  const cluster = (rand: Rng, x0: number, x1: number, hMin: number, hMax: number) => {
    for (let x = x0; x < x1; ) {
      const w = rand.int(14, 30);
      const top = HORIZON - rand.int(hMin, hMax);
      towers += rand.chance(0.25) ? `M${x} ${HORIZON + 4}V${top + 8}A${w / 2} 8 0 0 1 ${x + w} ${top + 8}V${HORIZON + 4}Z` : rect(x, top, w, HORIZON + 4 - top);
      x += w + rand.int(2, 16);
    }
  };
  cluster(R, 40, 380, 34, 96);
  cluster(R, 1260, 1520, 30, 88);
  cluster(RW, XL + 40, -60, 30, 90);
  cluster(RW, 1700, XR - 60, 26, 80);
  s.add('f', towers);
  s.add('f', smooth(ridgePoints(RW, XL, 400, HORIZON + 2, 1, { to: HORIZON + 4 }), HORIZON + 8), smooth(ridgePoints(RW, 1200, XR, HORIZON + 2, 1, { from: HORIZON + 4 }), HORIZON + 8));

  // The Atlantic: turquoise water with lines of surf coming in
  s.add('wa', rect(XL, HORIZON, XR - XL, SHORE - HORIZON + 6));
  s.add('sh', shimmer(R, 0, 1600, HORIZON + 6, SHORE - 18, 46), wingShimmer(RW, HORIZON + 6, SHORE - 18, 46));
  let surf = '';
  for (const [y, amp, len] of [[252, 1.2, 60], [268, 1.8, 80], [284, 2.4, 100]] as const) {
    for (let x = XL + R.int(0, 200); x < XR; x += R.int(len * 3, len * 6)) {
      surf += `M${x} ${y}q${len / 4} ${-amp} ${len / 2} 0t${len / 2} 0`;
    }
  }
  s.add('foam', surf, repeat((XR - XL) / 90, XL, 90, (x) => `M${x} ${SHORE - 3}q22.5 -4 45 0t45 0`));

  // Wide sand from the waterline to the foreground
  const shore: Pt[] = [];
  for (let x = XL; x <= XR; x += 200) shore.push([x, SHORE + R.range(-2, 3)]);
  s.add('n a-sand', smooth(shore, 400));
  // A few ripples left by the wind
  let ripples = '';
  for (let i = 0; i < 16; i++) {
    const x = R.range(XL + 40, XR - 80);
    const y = R.range(320, 396);
    const len = 18 + (y - 320) * 0.4;
    ripples += `M${x} ${y}q${len / 2} -2 ${len} 0`;
  }
  s.add('l', ripples);

  // The lifeguard stands: the nearest one centred, two more further down the beach
  stand(s, R, { x: 452, base: 330, k: 0.55, cls: 'deco-mint', trim: 'deco-pink', roof: 'wedge', ramp: 1 });
  stand(s, R, { x: 1182, base: 338, k: 0.62, cls: 'deco-sky', trim: 'deco-yellow', roof: 'hat', ramp: 1, stripes: ['deco-pink', 'deco-yellow', 'deco-mint'] });
  stand(s, R, { x: 836, base: 390, k: 1.25, cls: 'deco-pink', trim: 'deco-yellow', roof: 'barrel', ramp: -1 });
  // Wings: far-off stands keep the rhythm of the beach
  const wingStands = [-300, 1960];
  stand(s, RW, { x: wingStands[0], base: 326, k: 0.45, cls: 'deco-yellow', trim: 'deco-sky', roof: 'hat', ramp: -1 });
  stand(s, RW, { x: wingStands[1], base: 328, k: 0.48, cls: 'deco-pink', trim: 'deco-mint', roof: 'wedge', ramp: 1 });

  // Palms at the back of the beach, framing the view
  for (const [px, ph, lean] of [[70, 150, 10], [176, 118, -6], [1452, 124, 8], [1556, 156, -10]] as const) s.palm(palm(R, px, 392, ph, lean));
  for (const [a, b] of WINGS) {
    for (let px = a + 80; px < b - 40; px += RW.int(150, 320)) {
      const ph = RW.range(110, 160);
      const lean = RW.range(-10, 10);
      if (wingStands.some((x) => Math.abs(px - x) < 140)) continue; // keep the far stands in view
      s.palm(palm(RW, px, 392, ph, lean));
    }
  }
  return s.svg();
}
