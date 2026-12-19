// The Rialto Bridge seen from the Grand Canal: one white stone arch, the arcaded
// shops climbing both ramps to the central portico, Palazzo dei Camerlenghi on
// the left bank, the Fondaco dei Tedeschi on the right, gondolas in front.
import { Sketch, rng, rect, poly, line, circle, smooth, cap, archHole, pointedArch, windowGrid, repeat, shimmer, houseRow, ridgePoints, wingShimmer, W, XL, XR, type Rng, type Pt } from '../kit';

const BANK = 322; // fondamenta level: palazzi stand here
const WATER = 330; // the canal surface
const CX = 800; // the crown of the arch

// Bridge geometry: the deck climbs from both banks to the portico
const FOOT = 300; // half-length of the bridge
const DECK_TOP = 232; // deck height at the crown
const DECK_END = 306; // deck height at the banks
const deckY = (x: number) => DECK_TOP + (Math.min(FOOT, Math.abs(x - CX)) / FOOT) * (DECK_END - DECK_TOP);

// The single segmental arch, springing at the water
const SPAN = 360;
const RISE = 84;
const ARCH_R = (SPAN / 2) ** 2 / (2 * RISE) + RISE / 2;
const ARCH_CY = WATER - RISE + ARCH_R; // centre of the arch circle, below the water

const r1 = (v: number) => Math.round(v * 10) / 10;

/** Open arc of the arch circle with radius r, from the water on one side to the other. */
function archArc(r: number): string {
  const dx = Math.sqrt(r * r - (ARCH_CY - WATER) ** 2);
  return `M${r1(CX - dx)} ${WATER}A${r1(r)} ${r1(r)} 0 0 1 ${r1(CX + dx)} ${WATER}`;
}

/** Venetian funnel chimney (a stem with a flared head) standing on y. */
const chimney = (x: number, y: number) =>
  rect(x - 1.5, y - 10, 3, 10) + poly([[x - 2, y - 10], [x - 5, y - 16], [x + 5, y - 16], [x + 2, y - 10]]);

const TONES = ['n', 'n a-pink', 'n a-sand', 'n a-roof', 'n a-pink', 'n'];

/**
 * A run of Venetian palazzi rising from the canal bank: water doors, Gothic windows, chimneys.
 * `fine` draws arched windows; the wings use plain ones to keep the markup small.
 */
function palazzi(s: Sketch, R: Rng, x0: number, x1: number, h: [number, number], fine: boolean, lit = 0.5): void {
  const row = houseRow(R, x0, x1, BANK, { w: [56, 96], h, roof: 'flat', gap: [0, 2] });
  // Walls change colour house by house; chimneys, doors and windows are gathered and drawn on top
  let chimneys = '';
  let doors = '';
  let on = '';
  let off = '';
  row.fronts.forEach(([x, w, fh], i) => {
    s.add(TONES[(i + R.int(0, 5)) % TONES.length], rect(x, BANK - fh, w, fh));
    if (R.chance(0.8)) chimneys += chimney(x + R.range(8, w * 0.4), BANK - fh) + chimney(x + R.range(w * 0.6, w - 8), BANK - fh);
    // Water door and windows; the piano nobile gets a row of pointed arches
    doors += fine ? archHole(x + w / 2 - 7, BANK, 14, 22) : rect(x + w / 2 - 7, BANK - 20, 14, 20);
    const cols = Math.max(2, Math.floor((w - 12) / (fine ? 14 : 18)));
    const gx = (w - 12 - cols * 8) / Math.max(1, cols - 1);
    const floors = Math.max(1, Math.floor((fh - 34) / 26));
    for (let f = 0; f < floors; f++) {
      const base = BANK - 30 - f * 26;
      for (let c = 0; c < cols; c++) {
        const wx = x + 6 + c * (8 + gx);
        const d = !fine ? rect(wx, base - 14, 8, 14) : f === 0 ? pointedArch(wx, base, 8, 18) : archHole(wx, base, 8, 16);
        if (R.chance(lit)) on += d;
        else off += d;
      }
    }
  });
  s.add('n', chimneys);
  s.add('wo', doors);
  s.windows({ on, off });
}

/** Gondola facing right (dir 1) or left (dir -1), with its gondolier. */
function gondola(s: Sketch, x: number, y: number, k: number, dir: 1 | -1): void {
  const P = (dx: number, dy: number) => `${r1(x + dx * k * dir)} ${r1(y + dy * k)}`;
  s.add('boat', `M${P(0, 0)}Q${P(60, 16)} ${P(160, 14)}Q${P(220, 12)} ${P(244, -14)}L${P(238, -16)}Q${P(210, 2)} ${P(150, 4)}Q${P(60, 4)} ${P(6, -6)}Z`);
  s.add('boat', `M${P(236, -14)}L${P(250, -28)}L${P(254, -26)}L${P(248, -22)}L${P(252, -21)}L${P(247, -18)}L${P(251, -17)}L${P(245, -14)}Z`);
  s.add('l', `M${P(60, 0)}L${P(60, -25)}M${P(60, -19)}L${P(76, -9)}M${P(54, -36)}L${P(98, 18)}`);
  s.add('boat', circle(x + 60 * k * dir, y - 31 * k, 5 * k));
}

export function rialto(): string {
  const s = new Sketch();
  const R = rng(3301);
  const RW = rng(3302); // the wings use their own numbers so the composition stays the same

  // Far: the rest of the city behind, with a distant campanile
  const far: Pt[] = ridgePoints(RW, XL, XR, 262, 6, {}, 120);
  s.add('f', smooth(far, BANK + 4), rect(1480, 196, 14, 70), cap(1487, 196, 16, 22), rect(-520, 206, 12, 60), cap(-514, 206, 14, 20));

  // Mid: palazzi further up the canal, seen through and beside the arch
  let mid = '';
  for (let x = 470; x < 1130; ) {
    const w = R.int(34, 56);
    mid += rect(x, R.int(232, 262), w + 1, 120);
    x += w;
  }
  s.add('m', mid);
  s.windows(windowGrid(R, 520, 276, 26, 1, 6, 10, 16, 0, 0.4));

  // Left bank: palazzi, then Palazzo dei Camerlenghi at the foot of the bridge
  palazzi(s, RW, XL, -30, [96, 140], false);
  palazzi(s, R, -30, 250, [104, 132], true);
  const CAM_X = 256;
  const CAM_W = 246;
  s.add('n', rect(CAM_X, 196, CAM_W, BANK - 196));
  s.add('n a-roof', poly([[CAM_X - 4, 196], [CAM_X + 6, 186], [CAM_X + CAM_W - 6, 186], [CAM_X + CAM_W + 4, 196]]));
  s.add('l', line([[CAM_X - 3, 238], [CAM_X + CAM_W + 3, 238]]), line([[CAM_X - 3, 280], [CAM_X + CAM_W + 3, 280]]));
  s.windows(windowGrid(R, CAM_X + 12, 204, 11, 1, 12, 26, 9.6, 0, 0.55, 'arch'));
  s.windows(windowGrid(R, CAM_X + 12, 246, 11, 1, 12, 26, 9.6, 0, 0.55, 'arch'));
  s.add('wo', repeat(5, CAM_X + 14, 48, (x) => archHole(x, BANK, 22, 32)));
  s.add('n', chimney(CAM_X + 40, 186), chimney(CAM_X + 130, 186), chimney(CAM_X + 210, 186));

  // Right bank: the Fondaco dei Tedeschi with its crenellated top, then more palazzi
  const FON_X = 1098;
  const FON_W = 300;
  s.add('n a-sand', rect(FON_X, 192, FON_W, BANK - 192));
  s.add('n a-sand', repeat(25, FON_X + 2, 12, (x) => poly([[x, 192], [x, 184], [x + 4, 180], [x + 8, 184], [x + 8, 192]])));
  s.add('l', line([[FON_X, 280], [FON_X + FON_W, 280]]));
  s.add('wo', repeat(5, FON_X + 26, 56, (x) => archHole(x, BANK, 26, 34)));
  s.windows(windowGrid(R, FON_X + 14, 202, 14, 3, 9, 15, 11.6, 9, 0.5, 'arch'));
  palazzi(s, R, 1404, 1640, [104, 136], true);
  palazzi(s, RW, 1640, XR, [96, 140], false);

  // Fondamenta along both banks, then the canal
  s.add('m', rect(XL, BANK, XR - XL, WATER - BANK));
  s.add('wa', rect(XL, WATER, XR - XL, 400 - WATER));

  // The bridge, back to front: shops and portico first, then the stone body and its balustrade
  const shopTop = (x: number) => deckY(x) - 52;
  for (const side of [-1, 1]) {
    const a = CX + side * 252; // outer end of the shops
    const b = CX + side * 52; // where the portico begins
    const [x0, x1] = side < 0 ? [a, b] : [b, a];
    s.add('n', poly([[x0, deckY(x0)], [x0, shopTop(x0)], [x1, shopTop(x1)], [x1, deckY(x1)]]));
    s.add('n a-roof', poly([[x0 - 3, shopTop(x0) + 1], [x0, shopTop(x0) - 9], [x1, shopTop(x1) - 9], [x1 + 3, shopTop(x1) + 1]]));
    // Six arched shop fronts on each ramp
    let on = '';
    let off = '';
    for (let i = 0; i < 6; i++) {
      const xc = CX + side * (72 + i * 32);
      const d = archHole(xc - 9, deckY(xc) - 12, 18, 30);
      if (R.chance(0.6)) on += d;
      else off += d;
    }
    s.windows({ on, off });
  }
  // Central portico with its pediment
  const PORT_TOP = 166;
  s.add('n', rect(CX - 52, PORT_TOP, 104, 246 - PORT_TOP), poly([[CX - 58, PORT_TOP + 1], [CX, PORT_TOP - 32], [CX + 58, PORT_TOP + 1]]));
  s.add('l', line([[CX - 56, PORT_TOP + 6], [CX + 56, PORT_TOP + 6]]), line([[CX - 42, PORT_TOP + 10], [CX - 42, 240]]), line([[CX + 42, PORT_TOP + 10], [CX + 42, 240]]));
  s.add('wo', archHole(CX - 21, 238, 42, 62));
  s.add('n', circle(CX, PORT_TOP - 11, 4));

  // Stone body with the arch cut out
  const bodyOutline = poly([[CX - FOOT - 6, WATER], [CX - FOOT - 6, DECK_END], [CX, DECK_TOP], [CX + FOOT + 6, DECK_END], [CX + FOOT + 6, WATER]]);
  s.add('n eo', bodyOutline + archArc(ARCH_R) + 'Z');
  s.add('l', archArc(ARCH_R + 8));
  // Balustrade along the outer walkway
  const rail = (dy: number): Pt[] => [[CX - FOOT - 6, DECK_END - dy], [CX, DECK_TOP - dy], [CX + FOOT + 6, DECK_END - dy]];
  s.add('n', poly([...rail(0), ...rail(10).reverse()]));
  let balusters = '';
  for (let x = CX - FOOT + 2; x < CX + FOOT; x += 6) balusters += line([[x, deckY(x) - 1.5], [x, deckY(x) - 8.5]]);
  s.add('l', balusters);

  // Reflections of the bridge feet and the white stone
  s.add(
    'refl',
    rect(CX - FOOT, 334, 120, 9),
    rect(CX + FOOT - 120, 334, 120, 9),
    rect(CX - FOOT + 16, 348, 92, 6),
    rect(CX + FOOT - 108, 348, 92, 6),
    rect(CX - FOOT + 34, 360, 60, 3),
    rect(CX + FOOT - 94, 360, 60, 3),
    rect(CX - 120, 336, 240, 4),
  );

  // Mooring poles
  let poles = '';
  let bands = '';
  for (const px of [452, 468, 1132, 1148, 1164, -260, -244, 1880, 1896, 2420, 2436]) {
    poles += rect(px, 300, 6, 80);
    bands += line([[px, 312], [px + 6, 312]]);
  }
  s.add('n a-brick', poles);
  s.add('l', bands);

  // Gondolas
  gondola(s, 650, 372, 1, 1);
  gondola(s, 1330, 352, 0.6, -1);

  s.add('sh', shimmer(R, 0, W, 338, 398, 58), wingShimmer(RW, 338, 398, 58));
  return s.svg();
}
