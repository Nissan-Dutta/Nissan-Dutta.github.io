import { Sketch, rng, rect, poly, line, circle, smooth, windowGrid, ridgePoints, shimmer, quadAt, pointedArch, type Pt, type Rng, XL, XR } from '../kit';

// A California Street cable car climbing Nob Hill: the street rises to the
// right past Edwardian and Victorian bay-windowed buildings; down the hill on
// the left, the Bay Bridge and the Transamerica Pyramid; Grace Cathedral on the crest.

const LOW = 392; // street level down by the bay
const GRADE = 0.075; // rise per unit to the right
const CLIMB_FROM = 60;
const CLIMB_TO = 1460;

/** Smooth clamp of u to [a, b] (softplus corners), so the hill eases in and out. */
function soft(u: number, a: number, b: number, r = 60): number {
  const sp = (z: number) => r * Math.log1p(Math.exp(z / r));
  return a + sp(u - a) - sp(u - b);
}

/** Street level (the far kerb) at x. */
const street = (x: number) => LOW - GRADE * soft(x, CLIMB_FROM, CLIMB_TO);

type Paint = 'n' | 'n a-sand' | 'n deco-pink' | 'n deco-mint' | 'n deco-yellow' | 'n deco-sky' | 'n a-pink' | 'n a-brick';

/** A flat-roofed San Francisco building with a cornice and one or two bay windows, standing on the slope. */
function building(s: Sketch, R: Rng, x: number, w: number, storeys: number, paint: Paint, bays: number): void {
  const ground = street(x + w / 2) - 4;
  const floorH = 30;
  const top = ground - storeys * floorH - 12;
  const foot = street(x) + 12; // below the street surface, hidden by it
  s.add(paint, rect(x, top, w, foot - top));
  s.add('n', rect(x - 4, top - 6, w + 8, 7), rect(x - 2, top + 1, w + 4, 4)); // cornice
  // Bay windows run up the upper floors; plain windows between them
  const bayW = 30;
  const slots = bays === 2 ? [x + 8, x + w - 8 - bayW] : [x + (w - bayW) / 2];
  for (const bx of slots) {
    s.add(paint, rect(bx, top + 10, bayW, storeys * floorH - floorH + 4));
    s.add('l', line([[bx + 7, top + 10], [bx + 7, top + 10 + storeys * floorH - floorH + 4]]), line([[bx + bayW - 7, top + 10], [bx + bayW - 7, top + 10 + storeys * floorH - floorH + 4]]));
    s.windows(windowGrid(R, bx + 2, top + 16, 3, storeys - 1, 7, 16, 2.5, floorH - 16, 0.5));
  }
  const gapX = bays === 2 ? x + 8 + bayW + 4 : x + 6;
  const gapW = bays === 2 ? w - 2 * (8 + bayW + 4) : (w - bayW) / 2 - 12;
  if (gapW >= 10) {
    const cols = Math.max(1, Math.floor(gapW / 16));
    s.windows(windowGrid(R, gapX + (gapW - cols * 10 - (cols - 1) * 6) / 2, top + 18, cols, storeys - 1, 10, 14, 6, floorH - 14, 0.5));
    if (bays === 1) s.windows(windowGrid(R, x + w - 6 - gapW + (gapW - cols * 10 - (cols - 1) * 6) / 2, top + 18, cols, storeys - 1, 10, 14, 6, floorH - 14, 0.5));
  }
  // Shopfront / entrance on the ground floor
  s.add('wo', rect(x + 8, ground - 22, w - 16, 18));
}

/**
 * The cable car, drawn in local units (x along the street, y up from the rails)
 * and tilted to the grade: a double-ended California Street car with open
 * benches at both ends, a closed saloon in the middle and a clerestory roof.
 */
function cableCar(s: Sketch, R: Rng, cx: number): void {
  const railY = street(cx) + 24;
  const theta = Math.atan(GRADE);
  const c = Math.cos(theta);
  const sn = Math.sin(theta);
  const K = 1.22; // drawn a little larger than life so it reads on a phone
  const P = (lx: number, ly: number): Pt => [cx + K * (lx * c - ly * sn), railY - K * (lx * sn + ly * c)];
  const box = (x0: number, y0: number, x1: number, y1: number) => poly([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)]);
  const seg = (pts: [number, number][]) => line(pts.map(([a, b]) => P(a, b)));
  const L = 116; // half length

  // Trucks and wheels
  s.add('pt', box(-88, 6, -40, 14), box(40, 6, 88, 14));
  s.add('pt', circle(...P(-76, 7), 8.5), circle(...P(-52, 7), 8.5), circle(...P(52, 7), 8.5), circle(...P(76, 7), 8.5));

  // Running boards and the red lower body with its cream belt rail
  s.add('n a-roof', box(-L - 4, 14, L + 4, 19));
  s.add('n a-bridge', poly([P(-L, 19), P(L, 19), P(L + 2, 30), P(L, 46), P(-L, 46), P(-L - 2, 30)]));
  s.add('n', box(-L, 42, L, 47));
  s.add('l', seg([[-64, 19], [-64, 42]]), seg([[64, 19], [64, 42]]), seg([[-L + 6, 30], [-70, 30]]), seg([[70, 30], [L - 6, 30]]));

  // Closed saloon in the middle: cream with a row of windows
  s.add('n', box(-64, 47, 64, 88));
  let on = '';
  let off = '';
  for (let lx = -58; lx < 56; lx += 19) (R.chance(0.65) ? (on += box(lx, 54, lx + 14, 80)) : (off += box(lx, 54, lx + 14, 80)));
  s.windows({ on, off });

  // Open ends: benches, grab poles and passengers
  let people = '';
  for (const side of [-1, 1]) {
    const inner = 64 * side;
    const outer = (L - 4) * side;
    for (const lx of [inner + 16 * side, inner + 32 * side]) {
      people += circle(...P(lx, 66), 5) + poly([P(lx - 5, 47), P(lx + 5, 47), P(lx + 4, 61), P(lx - 4, 61)]);
    }
    // a rider hanging on outside, on the running board
    const hx = outer + 6 * side;
    people += circle(...P(hx, 76), 5) + poly([P(hx - 2.5, 19), P(hx + 2.5, 19), P(hx + 3.5, 71), P(hx - 3.5, 71)]);
  }
  s.add('pt', people);
  s.add('l', seg([[-L + 2, 47], [-L + 2, 88]]), seg([[-88, 47], [-88, 88]]), seg([[88, 47], [88, 88]]), seg([[L - 2, 47], [L - 2, 88]]));
  s.add('n a-sand', box(-L + 4, 46, -66, 50), box(66, 46, L - 4, 50)); // bench backs

  // Roof with rounded ends and the raised clerestory
  s.add('n a-roof', poly([P(-L - 8, 88), P(L + 8, 88), P(L + 4, 95), P(L - 6, 98), P(-L + 6, 98), P(-L - 4, 95)]));
  s.add('n', box(-70, 98, 70, 106));
  let clere = '';
  for (let lx = -62; lx < 60; lx += 14) clere += box(lx, 100, lx + 9, 104);
  s.add('w', clere);
  // Headlamps, the bell and the gripman's lever
  s.add('lamp', circle(...P(-L - 1, 36), 4), circle(...P(L + 1, 36), 4));
  s.add('l', seg([[-70, 19], [-70, 64]]));
}

export function cableCarCalifornia(): string {
  const s = new Sketch();
  const R = rng(3803);
  const RW = rng(3804); // the wings use their own numbers so the composition stays the same

  // Far: the East Bay hills and Yerba Buena Island
  s.add('f', smooth(ridgePoints(RW, XL, 700, 286, 8, { to: 300 }), 330));
  s.add('f', smooth([[-420, 316], [-330, 288], [-220, 280], [-120, 296], [-40, 318]], 330));

  // The bay, below the Bay Bridge
  s.add('wa', rect(XL, 318, 1560, 82));
  s.add('sh', shimmer(RW, XL + 40, 400, 326, 368, 40));

  // Bay Bridge western span: deck, two towers and the main cables (grey, a shade nearer)
  const deckY = 304;
  const towers = [-40, 250];
  let bridge = rect(-420, deckY, 920, 5);
  for (const tx of towers) bridge += rect(tx - 5, 222, 4, deckY + 14 - 222) + rect(tx + 2, 222, 4, deckY + 14 - 222) + rect(tx - 5, 236, 11, 3);
  const spans: [Pt, Pt, Pt][] = [
    [[-300, deckY - 2], [-170, deckY - 2], [-40, 224]],
    [[-40, 224], [105, 330], [250, 224]],
    [[250, 224], [380, deckY - 2], [500, deckY - 2]],
  ];
  for (const [p0, p1, p2] of spans) {
    bridge += `M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}L${p2[0]} ${p2[1] + 1.6}Q${p1[0]} ${p1[1] + 1.6} ${p0[0]} ${p0[1] + 1.6}Z`;
    for (let t = 0.06; t < 1; t += 0.07) {
      const [hx, hy] = quadAt(p0, p1, p2, t);
      if (hy < deckY - 3) bridge += rect(hx, hy, 0.8, deckY - hy);
    }
  }
  for (let x = 500; x < 640; x += 28) bridge += rect(x, deckY + 5, 4, 14);
  s.add('m', bridge);

  // Down the hill: the Financial District and the Transamerica Pyramid
  let fidi = '';
  for (let x = XL + 60; x < -460; ) {
    const w = RW.int(26, 50);
    fidi += rect(x, RW.int(150, 250), w, 200);
    x += w + RW.int(4, 20);
  }
  for (let x = 330; x < 700; ) {
    const w = R.int(24, 44);
    fidi += rect(x, R.int(170, 250), w, 200);
    x += w + R.int(2, 10);
  }
  fidi += rect(XL, 330, 640, 70); // the waterfront the towers stand on
  fidi += poly([[440, 330], [459, 108], [462, 100], [465, 108], [484, 330]]); // Transamerica Pyramid
  s.add('m', fidi);

  // Buildings lining California Street up the hill (core), then the wings
  const paints: Paint[] = ['n a-sand', 'n deco-sky', 'n', 'n a-brick', 'n deco-yellow', 'n deco-mint', 'n a-pink', 'n'];
  let i = 0;
  for (let x = 360; x < 1640; i++) {
    const w = R.int(84, 124);
    building(s, R, x, w, R.int(3, 5), paints[i % paints.length], w > 104 ? 2 : 1);
    x += w + R.int(0, 6);
  }
  for (let x = 1650; x < XR - 40; i++) {
    const w = RW.int(84, 124);
    if (x > 1800 && x < 2000) {
      // Grace Cathedral's twin towers on the crest of Nob Hill
      const g = street(1900) - 4;
      s.add('n a-sand', rect(1820, g - 120, 160, 130), rect(1836, g - 186, 34, 196), rect(1930, g - 186, 34, 196));
      s.add('n a-sand', poly([[1832, g - 186], [1853, g - 222], [1874, g - 186]]), poly([[1926, g - 186], [1947, g - 222], [1968, g - 186]]));
      s.add('wo', pointedArch(1878, g - 30, 44, 70), pointedArch(1843, g - 120, 20, 40), pointedArch(1937, g - 120, 20, 40));
      s.add('w', circle(1900, g - 90, 13));
      x = 2000;
      continue;
    }
    building(s, RW, x, w, RW.int(3, 5), paints[i % paints.length], w > 104 ? 2 : 1);
    x += w + RW.int(0, 8);
  }
  // Low waterfront sheds along the Embarcadero in the left wing
  let wharf = '';
  for (let x = -460; x < 300; ) {
    const w = RW.int(60, 110);
    const h = RW.int(20, 40);
    wharf += poly([[x, 330], [x, 318 - h], [x + w / 2, 306 - h], [x + w, 318 - h], [x + w, 330]]);
    x += w + RW.int(40, 140);
  }
  s.add('m', wharf);

  // The street: far sidewalk, roadway with the rails and the cable slot, near kerb
  const pts: Pt[] = [];
  for (let x = XL; x <= XR; x += 40) pts.push([x, street(x)]);
  const along = (dy: number) => pts.map(([x, y]): Pt => [x, y + dy]);
  s.add('n a-sand', poly([...along(-6), [XR, 400], [XL, 400]]));
  s.add('m', poly([...along(0), ...along(40).reverse()]));
  s.add('l', line(along(14)), line(along(20)), line(along(26)));
  s.add('l', line(along(40)));
  // Paving joints on the near sidewalk
  let joints = '';
  for (let x = XL + 20; x < XR; x += 64) joints += line([[x, street(x) + 40], [x - 10, street(x) + 70]]);
  s.add('l', joints, line(along(70)));

  // The cable car, climbing towards the crest
  cableCar(s, R, 800);

  // Street lamps on the near kerb
  for (const lx of [430, 1180, 1520, -200, 2100]) {
    const y = street(lx) + 44;
    s.add('l', line([[lx, y], [lx, y - 70]]));
    s.add('lamp', circle(lx, y - 74, 5));
  }
  return s.svg();
}
