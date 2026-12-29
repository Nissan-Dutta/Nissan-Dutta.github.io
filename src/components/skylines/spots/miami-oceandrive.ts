import { Sketch, rng, rect, poly, line, circle, dome, palm, windowGrid, repeat, type Rng, XL, XR, WINGS } from '../kit';

// Ocean Drive close up: a row of pastel Art Deco hotels with eyebrow ledges,
// rounded corners and roof fins, the Breakwater-style sign spire in the middle
// (its neon lights up at night), sidewalk cafés, the street and Lummus Park palms.

const BASE = 322; // hotels stand on the sidewalk
const KERB = 334; // sidewalk / street edge
const PARK = 368; // street / Lummus Park edge
const FLOOR = 34; // storey height

type Deco = 'deco-pink' | 'deco-mint' | 'deco-yellow' | 'deco-sky';

interface Hotel {
  x: number;
  w: number;
  floors: number;
  cls: Deco;
  trim: Deco;
  /** Corner radius on the left / right (streamline corners). */
  rl?: number;
  rr?: number;
  /** Vertical fins rising above the parapet. */
  fins?: number;
  /** Stepped "ziggurat" parapet in the middle. */
  tiers?: boolean;
  /** Porthole windows on the top floor. */
  portholes?: boolean;
}

/** Façade outline with optional rounded top corners. */
function body(x: number, top: number, w: number, h: number, rl = 0, rr = 0): string {
  const b = top + h;
  let d = `M${x} ${b}V${top + rl}`;
  d += rl ? `A${rl} ${rl} 0 0 1 ${x + rl} ${top}` : '';
  d += `H${x + w - rr}`;
  d += rr ? `A${rr} ${rr} 0 0 1 ${x + w} ${top + rr}` : '';
  return `${d}V${b}Z`;
}

function hotel(s: Sketch, R: Rng, h: Hotel): void {
  const H = h.floors * FLOOR + 26; // floors plus a tall ground-floor porch
  const top = BASE - H;
  const { x, w } = h;
  const cx = x + w / 2;

  // Roof fins and stepped parapet sit behind the façade's top edge
  if (h.tiers) {
    s.add(`n ${h.cls}`, rect(cx - 34, top - 10, 68, 12), rect(cx - 22, top - 20, 44, 12), rect(cx - 10, top - 30, 20, 12));
  }
  s.add(`n ${h.cls}`, body(x, top, w, H, h.rl, h.rr));
  // Vertical fins run up the façade and stand proud of the parapet
  if (h.fins) {
    const gap = w / (h.fins + 1);
    for (let i = 1; i <= h.fins; i++) s.add(`n ${h.trim}`, body(x + gap * i - 4, top - 30, 8, 30 + FLOOR * 1.4, 4, 4));
  }

  // Coloured band at the parapet and the ground-floor porch
  s.add(`n ${h.trim}`, rect(x + (h.rl ?? 0) * 0.3, top + 8, w - ((h.rl ?? 0) + (h.rr ?? 0)) * 0.3, 6));
  shopfront(s, x + 10, w - 20);
  s.add(`n ${h.trim}`, rect(x + 4, BASE - 28, w - 8, 6)); // porch canopy

  // Windows per floor, each row under an eyebrow ledge
  const cols = Math.max(2, Math.floor((w - 20) / 22));
  const gx = (w - 20 - cols * 12) / Math.max(1, cols - 1);
  let brows = '';
  for (let f = 0; f < h.floors; f++) {
    const wy = top + 22 + f * FLOOR;
    if (h.portholes && f === 0) {
      let on = '';
      let off = '';
      for (let c = 0; c < cols; c++) (R.chance(0.6) ? (on += circle(x + 16 + c * (gx + 12), wy + 7, 5)) : (off += circle(x + 16 + c * (gx + 12), wy + 7, 5)));
      s.windows({ on, off });
    } else {
      s.windows(windowGrid(R, x + 10, wy, cols, 1, 12, 15, gx, 0, 0.6));
    }
    brows += rect(x + 6, wy - 5, w - 12, 3);
  }
  s.add('l', brows);
  s.add('neon1', line([[x + (h.rl ?? 0) + 2, top + 3], [x + w - (h.rr ?? 0) - 2, top + 3]]));
}

/** The centre hotel: a symmetrical Breakwater-style block with a stepped tower and a vertical blade sign. */
function signHotel(s: Sketch, R: Rng): void {
  const x = 690;
  const w = 220;
  const cx = x + w / 2;
  const floors = 4;
  const H = floors * FLOOR + 26;
  const top = BASE - H;

  // Stepped tower behind the sign
  s.add('n deco-sky', rect(cx - 36, top - 24, 72, 26), rect(cx - 26, top - 42, 52, 20), rect(cx - 17, top - 56, 34, 16));
  s.add('n deco-yellow', rect(cx - 38, top - 28, 76, 6), rect(cx - 28, top - 46, 56, 5), rect(cx - 19, top - 60, 38, 5));

  // Main block with rounded corners, yellow racing stripes
  s.add('n deco-sky', body(x, top, w, H, 18, 18));
  s.add('n deco-yellow', rect(x + 6, top + 8, w - 12, 6), rect(cx - 30, top + 14, 60, H - 42));
  shopfront(s, x + 10, w - 20);
  s.add('n deco-yellow', rect(x + 2, BASE - 30, w - 4, 7));

  // Windows in the two wings either side of the sign pier
  let brows = '';
  for (let f = 0; f < floors; f++) {
    const wy = top + 22 + f * FLOOR;
    s.windows(windowGrid(R, x + 12, wy, 3, 1, 14, 15, 9, 0, 0.6));
    s.windows(windowGrid(R, cx + 37, wy, 3, 1, 14, 15, 9, 0, 0.6));
    brows += rect(x + 6, wy - 5, 76, 3) + rect(cx + 32, wy - 5, 76, 3);
  }
  s.add('l', brows);

  // Blade sign: a tall fin standing proud of the pier, letters suggested by short bars
  const signTop = top - 84;
  const signBot = top + 92;
  s.add('n glow', rect(cx - 11, signTop, 22, signBot - signTop));
  s.add('n deco-sky', rect(cx - 14, signTop - 8, 28, 9), poly([[cx - 6, signTop - 8], [cx, signTop - 26], [cx + 6, signTop - 8]]));
  s.add('l', repeat(9, signTop + 10, 18.5, (y) => line([[cx - 5, y], [cx + 5, y]]) + line([[cx - 5, y + 8], [cx + 5, y + 8]])));
  s.add('neon2', line([[cx - 11, signTop], [cx - 11, signBot], [cx + 11, signBot], [cx + 11, signTop], [cx - 11, signTop]]));
  s.add('neon1', repeat(9, signTop + 10, 18.5, (y) => line([[cx - 5, y + 4], [cx + 5, y + 4]])));
  s.add('neon1', line([[x + 20, top + 3], [x + w - 20, top + 3]]), line([[x + 4, BASE - 31], [x + w - 4, BASE - 31]]));
  s.add('neon2', line([[cx - 24, top - 40], [cx + 24, top - 40]]));
}

/** Glazed ground floor with mullions and a door in the middle. */
function shopfront(s: Sketch, x: number, w: number): void {
  const panes = Math.max(3, Math.round(w / 22));
  const step = w / panes;
  s.add('w', rect(x, BASE - 20, w, 20));
  s.add('l', repeat(panes - 1, x + step, step, (px) => line([[px, BASE - 20], [px, BASE]])), line([[x, BASE - 20], [x + w, BASE - 20]]));
}

/** Kit palm with a slimmer trunk: Lummus Park's coconut palms are tall and thin. */
function slimPalm(R: Rng, x: number, base: number, h: number, lean: number): { trunk: string; fronds: string } {
  const crown = 130; // fronds sized like a 130-unit palm, so they don't swamp the façades
  const p = palm(R, x + lean * (1 - crown / h), base - (h - crown), crown, lean * (crown / h));
  const tx = x + lean;
  const ty = base - h;
  const mx = x + lean * 0.4;
  const trunk = `M${x - 4} ${base}Q${mx - 3} ${base - h * 0.5} ${tx - 2} ${ty}L${tx + 2} ${ty}Q${mx + 3} ${base - h * 0.5} ${x + 4} ${base}Z`;
  return { trunk, fronds: p.fronds };
}

/** A café umbrella over a little table, standing on the sidewalk. */
function umbrella(cx: number): { canopy: string; frame: string } {
  const frame =
    line([[cx, 306], [cx, 330]]) + line([[cx - 7, 322], [cx + 7, 322]]) + line([[cx - 4, 322], [cx - 6, 330]]) + line([[cx + 4, 322], [cx + 6, 330]]);
  return { canopy: dome(cx, 306, 17, 9), frame };
}

export function oceanDrive(): string {
  const s = new Sketch();
  const R = rng(3701);
  const RW = rng(3702); // the wings use their own numbers so the composition stays the same

  // Far: a few high-rises of Brickell across the bay, low behind the roofs
  let far = '';
  for (let x = XL + 40; x < XR - 40; ) {
    const w = RW.int(24, 46);
    far += rect(x, RW.int(150, 230), w, 200);
    x += w + RW.int(30, 110);
  }
  s.add('f', far);

  // The hotel row (core)
  const hotels: Hotel[] = [
    { x: 92, w: 150, floors: 3, cls: 'deco-mint', trim: 'deco-pink', rr: 20 },
    { x: 246, w: 168, floors: 3, cls: 'deco-yellow', trim: 'deco-sky', tiers: true },
    { x: 418, w: 132, floors: 4, cls: 'deco-pink', trim: 'deco-mint', fins: 3, portholes: true },
    { x: 554, w: 132, floors: 3, cls: 'deco-mint', trim: 'deco-yellow', rl: 22 },
    { x: 914, w: 136, floors: 3, cls: 'deco-pink', trim: 'deco-sky', rr: 22, portholes: true },
    { x: 1054, w: 164, floors: 4, cls: 'deco-yellow', trim: 'deco-pink', fins: 3 },
    { x: 1222, w: 140, floors: 3, cls: 'deco-sky', trim: 'deco-mint', tiers: true },
    { x: 1366, w: 150, floors: 3, cls: 'deco-pink', trim: 'deco-yellow', rl: 20 },
  ];
  for (const h of hotels) hotel(s, R, h);
  signHotel(s, R);

  // Wings: more of Ocean Drive, alternating colours and parapet styles
  const decos: Deco[] = ['deco-sky', 'deco-yellow', 'deco-pink', 'deco-mint'];
  for (const [a, b] of [[XL + 30, 80], [1530, XR - 30]] as const) {
    for (let x = a, i = 0; x < b - 120; i++) {
      const w = RW.int(120, 170);
      hotel(s, RW, {
        x,
        w: Math.min(w, b - x),
        floors: RW.int(2, 3),
        cls: decos[i % 4],
        trim: decos[(i + 2) % 4],
        rl: RW.chance(0.25) ? 20 : 0,
        rr: RW.chance(0.25) ? 20 : 0,
        fins: RW.chance(0.3) ? 3 : 0,
        tiers: RW.chance(0.25),
      });
      x += w + RW.int(4, 40);
    }
  }

  // Sidewalk, street and kerbs
  s.add('n a-sand', rect(XL, BASE, XR - XL, KERB - BASE));
  s.add('m', rect(XL, KERB, XR - XL, PARK - KERB));
  s.add('l', repeat((XR - XL) / 60, XL, 60, (x) => line([[x, 351], [x + 28, 351]])));

  // Sidewalk cafés in front of the hotels
  const cafes: [number, Deco][] = [
    [140, 'deco-pink'], [186, 'deco-sky'], [300, 'deco-mint'], [350, 'deco-pink'], [610, 'deco-yellow'],
    [966, 'deco-mint'], [1010, 'deco-yellow'], [1120, 'deco-sky'], [1290, 'deco-pink'], [1430, 'deco-mint'],
  ];
  for (const [cx, cls] of cafes) {
    const u = umbrella(cx);
    s.add('l', u.frame).add(`n ${cls}`, u.canopy);
  }

  // A vintage convertible cruising past
  const carX = 742;
  s.add('n deco-mint', `M${carX} 360L${carX + 6} 346L${carX + 30} 344L${carX + 44} 336L${carX + 74} 336L${carX + 84} 344L${carX + 112} 346L${carX + 118} 360Z`);
  s.add('l', line([[carX + 8, 352], [carX + 112, 352]]), line([[carX + 46, 337], [carX + 52, 344]]));
  s.add('pt', circle(carX + 26, 361, 7), circle(carX + 94, 361, 7));

  // Lummus Park: grass and palms
  s.add('n a-green', rect(XL, PARK, XR - XL, 400 - PARK));
  for (const [px, ph, lean] of [[60, 214, 10], [252, 236, -12], [520, 226, 14], [1072, 232, -12], [1300, 218, 12], [1520, 240, -10]] as const) {
    s.palm(slimPalm(R, px, 392, ph, lean));
  }
  for (const [a, b] of WINGS) {
    for (let px = a + 60; px < b - 30; px += RW.int(160, 280)) s.palm(slimPalm(RW, px, 392, RW.range(190, 240), RW.range(-14, 14)));
  }
  return s.svg();
}
