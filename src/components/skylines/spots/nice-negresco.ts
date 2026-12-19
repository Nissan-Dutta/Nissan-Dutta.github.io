// The Hotel Negresco on the Promenade des Anglais: the white Belle Époque façade with its
// pink mansard and the pink-and-green dome over the corner rotunda, the Villa Masséna
// garden next door, palms, lamps and the blue chairs facing the Baie des Anges.
import { Sketch, rng, rect, poly, line, circle, smooth, cap, archHole, windowGrid, palm, tree, shimmer, houseRow, ridgePoints, wingShimmer, W, XL, XR, type Rng } from '../kit';

const GROUND = 322; // the hotels stand here
const WALK = 332; // the Promenade's walkway, between the road and the beach
const BEACH = 342;
const SEA = 348;
const r1 = (v: number) => Math.round(v * 10) / 10;

// The Negresco: main façade from NX0 to the rotunda on the south-east corner
const NX0 = 418;
const RX0 = 826; // rotunda
const RW_ = 80;
const RC = RX0 + RW_ / 2; // centre of the rotunda and its dome (866)
const PAV = [586, 682] as const; // the central pavilion
const FLOOR_H = 22;
const CORNICE = 196; // top of the façade, under the pink mansard
const MANSARD_TOP = 172;

const TONES = ['n', 'n a-sand', 'n a-pink', 'n deco-yellow', 'n', 'n a-sand'];

/**
 * A run of Belle Époque seafront buildings: flat façades, a tiled roof line, rows of windows.
 * `sparse` spaces the windows wider (used in the wings to keep the markup small).
 */
function seafront(s: Sketch, R: Rng, x0: number, x1: number, h: [number, number], sparse = false, lit = 0.45): void {
  const row = houseRow(R, x0, x1, GROUND, { w: [58, 96], h, roof: 'flat', gap: [0, 3] });
  // Walls change colour building by building; roofs and windows are gathered and drawn on top
  let roofs = '';
  const lights = { on: '', off: '' };
  for (const [x, w, fh] of row.fronts) {
    s.add(TONES[R.int(0, TONES.length - 1)], rect(x, GROUND - fh, w, fh));
    roofs += poly([[x - 2, GROUND - fh], [x + 4, GROUND - fh - 8], [x + w - 4, GROUND - fh - 8], [x + w + 2, GROUND - fh]]);
    const cols = Math.max(2, Math.floor((w - 10) / (sparse ? 20 : 15)));
    const gx = (w - 12 - cols * 7) / Math.max(1, cols - 1);
    const rows = Math.max(2, Math.floor((fh - 22) / (sparse ? 24 : 18)));
    const g = windowGrid(R, x + 6, GROUND - fh + 8, cols, rows, 7, 10, gx, sparse ? 14 : 8, lit);
    lights.on += g.on;
    lights.off += g.off;
  }
  s.add('n a-roof', roofs);
  s.windows(lights);
}

/** One of the blue chairs of the Promenade, seen from the front, standing on y. */
const chair = (x: number, y: number) =>
  poly([[x + 0.5, y - 8], [x, y - 17], [x + 11, y - 17], [x + 10.5, y - 8]]) + rect(x - 1, y - 8, 13, 3);
const chairLegs = (x: number, y: number) => line([[x + 1, y - 5], [x, y]]) + line([[x + 10, y - 5], [x + 11, y]]);

export function negresco(): string {
  const s = new Sketch();
  const R = rng(3401);
  const RW = rng(3402); // the wings use their own numbers so the composition stays the same

  // Far: the hills behind the city
  s.add('f', smooth(ridgePoints(RW, XL, XR, 236, 18, {}, 170), GROUND + 2));

  // Neighbours: seafront buildings to the west, across the rue Cronstadt
  seafront(s, RW, XL, 0, [92, 132], true);
  seafront(s, R, 0, 404, [100, 136]);

  // Behind the rue de Rivoli and the garden: the Villa Masséna, set back
  s.add('m', rect(906, 210, 40, GROUND - 210), rect(990, 238, 200, GROUND - 238), poly([[984, 238], [1090, 226], [1196, 238]]));
  s.windows(windowGrid(R, 1002, 250, 9, 3, 9, 14, 12.6, 9, 0.4, 'arch'));

  // The Palais de la Méditerranée: a white Art Deco front with tall piers, then more hotels
  const PX = 1252;
  s.add('n', rect(PX, 216, 262, GROUND - 216), rect(PX + 70, 204, 122, 12));
  let piers = '';
  for (let x = PX + 18; x < PX + 256; x += 20) piers += line([[x, 222], [x, 300]]);
  s.add('l', piers, line([[PX, 300], [PX + 262, 300]]));
  s.windows(windowGrid(R, PX + 4, 230, 13, 3, 12, 14, 8, 10, 0.5));
  s.add('wo', archHole(PX + 116, GROUND, 30, 20));
  seafront(s, R, 1524, 1640, [104, 128]);
  seafront(s, RW, 1640, XR, [92, 132], true);

  // --- The Negresco ---------------------------------------------------------------
  // White façade: high ground floor and four floors of rooms
  s.add('n', rect(NX0, CORNICE, RX0 - NX0, GROUND - CORNICE), rect(NX0 - 3, CORNICE - 4, RX0 - NX0 + 6, 6));
  // Pink mansard with light-green dormers, and the taller central pavilion with its four fire pots
  s.add('n a-pink', poly([[NX0 - 2, CORNICE - 4], [NX0 + 4, MANSARD_TOP], [RX0, MANSARD_TOP], [RX0, CORNICE - 4]]));
  s.add('n a-pink', poly([[PAV[0] - 2, CORNICE - 4], [PAV[0] + 6, 158], [PAV[1] - 6, 158], [PAV[1] + 2, CORNICE - 4]]));
  let dormers = '';
  for (let x = NX0 + 14; x < RX0 - 12; x += 30) {
    if (x > PAV[0] - 14 && x < PAV[1] + 4) continue;
    dormers += rect(x, 178, 9, 12) + cap(x + 4.5, 178, 13, 6);
  }
  dormers += circle((PAV[0] + PAV[1]) / 2, 176, 8) + rect(PAV[0] + 14, 176, 9, 13) + rect(PAV[1] - 23, 176, 9, 13);
  s.add('n deco-mint', dormers);
  let pots = '';
  for (const px of [PAV[0] + 8, PAV[0] + 34, PAV[1] - 34, PAV[1] - 8]) pots += poly([[px - 3, 158], [px - 4, 152], [px - 2, 149], [px + 2, 149], [px + 4, 152], [px + 3, 158]]);
  s.add('n', pots);
  // The pavilion stands slightly forward; string courses and balconies run along the floors
  s.add('n', rect(PAV[0] - 2, CORNICE - 4, PAV[1] - PAV[0] + 4, 290 - CORNICE + 4));
  s.add('l', line([[NX0, 290], [RX0, 290]]), line([[NX0, 287], [RX0, 287]]), line([[NX0, 221], [RX0, 221]]));
  s.windows(windowGrid(R, NX0 + 9, 290 - 4 * FLOOR_H + 6, 22, 4, 8, 12, 10, FLOOR_H - 12, 0.55));
  s.windows(windowGrid(R, NX0 + 9, 296, 22, 1, 8, 20, 10, 0, 0.6, 'arch'));

  // Corner rotunda with the dome
  s.add('n', rect(RX0, CORNICE - 6, RW_, GROUND - CORNICE + 6), rect(RX0 - 4, CORNICE - 10, RW_ + 8, 6));
  s.add('l', ...[RX0 + 6, RX0 + 26, RX0 + 54, RX0 + 74].map((x) => line([[x, 290], [x, CORNICE - 4]])), line([[RX0, 290], [RX0 + RW_, 290]]));
  s.windows(windowGrid(R, RX0 + 12, 290 - 4 * FLOOR_H + 2, 3, 4, 8, 13, 16, FLOOR_H - 13, 0.6));
  s.add('wo', archHole(RC - 11, GROUND, 22, 26), archHole(RX0 + 8, 316, 10, 18), archHole(RX0 + RW_ - 18, 316, 10, 18));
  s.add('n deco-sky', `M${RX0 + 2} 294Q${RC} 284 ${RX0 + RW_ - 2} 294L${RX0 + RW_ - 4} 298Q${RC} 290 ${RX0 + 4} 298Z`);
  // Drum, then the ogival pink dome with green ribs, its green lantern and the flag
  const DOME_BASE = 174;
  const DOME_TOP = 98;
  const DR = 44;
  s.add('n a-pink', rect(RX0 - 2, DOME_BASE, RW_ + 4, CORNICE - 10 - DOME_BASE));
  s.add('n deco-mint', circle(RC - 24, 181, 3.5), circle(RC, 181, 3.5), circle(RC + 24, 181, 3.5));
  s.add(
    'n a-pink',
    `M${RC - DR} ${DOME_BASE}C${RC - DR - 2} ${DOME_BASE - 44} ${RC - 20} ${DOME_TOP + 14} ${RC} ${DOME_TOP}C${RC + 20} ${DOME_TOP + 14} ${RC + DR + 2} ${
      DOME_BASE - 44
    } ${RC + DR} ${DOME_BASE}Z`,
  );
  let ribs = '';
  for (const o of [-30, -12, 12, 30]) ribs += `M${r1(RC + o * 1.45)} ${DOME_BASE}Q${r1(RC + o * 1.3)} ${DOME_TOP + 34} ${RC} ${DOME_TOP + 2}`;
  s.add('l', ribs);
  s.add('n deco-mint', rect(RC - DR + 1, DOME_BASE - 5, DR * 2 - 2, 5), poly([[RC - 5, DOME_TOP + 2], [RC - 4, DOME_TOP - 10], [RC, DOME_TOP - 26], [RC + 4, DOME_TOP - 10], [RC + 5, DOME_TOP + 2]]));
  s.add('l', line([[RC, DOME_TOP - 26], [RC, DOME_TOP - 42]]));
  s.add('n deco-sky', rect(RC, DOME_TOP - 42, 5, 8));
  s.add('n', rect(RC + 5, DOME_TOP - 42, 5, 8));
  s.add('n a-bridge', rect(RC + 10, DOME_TOP - 42, 5, 8));

  // Garden of the Villa Masséna between the hotel and the Palais
  for (const [tx, tr] of [[960, 18], [1024, 22], [1110, 20], [1176, 17], [1228, 15]] as const) s.tree(tree(R, tx, GROUND, tr));

  // The Promenade: road, walkway, pebble beach, the Baie des Anges
  s.add('m', rect(XL, GROUND, XR - XL, WALK - GROUND));
  s.add('wa', rect(XL, SEA, XR - XL, 400 - SEA));
  s.add('n a-sand', rect(XL, WALK, XR - XL, BEACH - WALK), smooth([[XL, 350], [-400, 351], [300, 349], [900, 351], [1500, 350], [2100, 352], [XR, 350]], BEACH));
  s.add('l', line([[XL, GROUND + 5], [XR, GROUND + 5]]));

  // Palms and lamp posts along the walkway
  for (const [px, ph, lean] of [[64, 72, -4], [196, 78, 5], [334, 82, -5], [478, 84, 4], [752, 86, 5], [968, 84, -4], [1106, 80, 6], [1236, 80, -5], [1380, 76, 4], [1516, 74, -3]] as const) {
    s.palm(palm(R, px, WALK + 6, ph, lean));
  }
  for (let px = XL + 60; px < -40; px += RW.int(300, 360)) s.palm(palm(RW, px, WALK + 6, RW.range(68, 80), RW.range(-6, 6)));
  for (let px = W + 100; px < XR; px += RW.int(300, 360)) s.palm(palm(RW, px, WALK + 6, RW.range(68, 80), RW.range(-6, 6)));
  let posts = '';
  let globes = '';
  for (let lx = XL + 130; lx < XR; lx += 280) {
    posts += line([[lx, WALK + 6], [lx, WALK - 36]]) + line([[lx - 6, WALK - 34], [lx + 6, WALK - 34]]);
    globes += circle(lx - 6, WALK - 37, 3) + circle(lx + 6, WALK - 37, 3);
  }
  s.add('l', posts);
  s.add('lamp', globes);

  // The blue chairs, in twos and threes, facing the sea
  let chairs = '';
  let legs = '';
  const groups: [number, number][] = [[-940, 2], [-610, 3], [-280, 2], [120, 2], [252, 3], [400, 2], [530, 3], [676, 2], [812, 3], [1030, 2], [1166, 3], [1306, 2], [1444, 3], [1700, 2], [2010, 3], [2330, 2]];
  for (const [gx, n] of groups) {
    for (let i = 0; i < n; i++) {
      const x = gx + i * 17;
      chairs += chair(x, BEACH);
      legs += chairLegs(x, BEACH);
    }
  }
  s.add('l', legs);
  s.add('n deco-sky', chairs);

  // A sailing boat out in the bay
  s.add('n', 'M1180 372l40 0l-6 7l-29 0z', 'M1200 370l0 -34l15 32z', 'M1197 370l0 -26l-12 24z');
  s.add('sh', shimmer(R, 0, W, 354, 398, 52), wingShimmer(RW, 354, 398, 52));
  return s.svg();
}
