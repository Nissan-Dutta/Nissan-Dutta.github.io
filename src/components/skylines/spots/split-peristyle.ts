// The Peristyle of Diocletian's Palace: the Prothyron (four red granite columns,
// a pediment broken by the Syrian arch) at the end of the court, the arcades on
// both sides, St Domnius's bell tower rising behind, white stone paving in front.
import { Sketch, rng, rect, poly, line, cap, repeat, cypress, spire, archHole, pointedArch, windowGrid, frontWindows, ridgePoints, smooth, W, XL, XR, type Rng, type Front } from '../kit';

const G = 322; // floor of the court, where the arcades and houses stand
const ARCADE_TOP = 198;

/** Stone houses of the old town: walls, low terracotta roofs and windows. */
function stoneHouses(s: Sketch, rand: Rng, x0: number, x1: number, h: [number, number]): void {
  const fronts: Front[] = [];
  let greenery = '';
  for (let x = x0; x < x1; ) {
    // Now and then a small garden with a cypress breaks the row
    if (x1 - x0 > 600 && x > x0 + 80 && rand.chance(0.2)) {
      greenery += cypress(x + 14, G, 14, rand.int(70, 96));
      x += 30;
      continue;
    }
    const w = Math.min(rand.int(40, 66), x1 - x);
    if (w < 24) break;
    fronts.push([x, w, rand.int(h[0], h[1])]);
    x += w;
  }
  s.add('tr', greenery);
  s.add('n', fronts.map(([x, w, fh]) => rect(x, G - fh, w, fh)).join(''));
  s.add('n a-roof', fronts.map(([x, w, fh]) => poly([[x - 2, G - fh], [x + w / 2, G - fh - rand.int(8, 12)], [x + w + 2, G - fh]])).join(''));
  s.windows(frontWindows(rand, fronts, G, 0.45, [7, 11]));
}

/**
 * One colonnade of the court: pedestals, granite shafts, Corinthian capitals,
 * round arches springing straight from the capitals and the wall above them.
 * `infill` lists bays walled up by later houses (as on the west side).
 */
function colonnade(s: Sketch, rand: Rng, x0: number, bays: number, bay: number, infill: number[] = []): void {
  const x1 = x0 + bays * bay;
  const spring = 236; // top of the capitals, where the arches start
  const span = bay - 23; // clear width between the abaci
  // Deep shade behind the columns
  s.add('m', rect(x0, ARCADE_TOP, x1 - x0, G - ARCADE_TOP));
  // Bays filled in by medieval houses: a wall with a door or a window
  let walls = '';
  let doors = '';
  const win = { on: '', off: '' };
  for (const i of infill) {
    const bx = x0 + i * bay + 6;
    walls += rect(bx, spring - 4, bay - 12, G - spring + 4);
    if (i % 2) doors += archHole(bx + (bay - 12) / 2 - 9, G - 8, 18, 34);
    else for (const wx of [bx + 12, bx + bay - 34]) win[rand.chance(0.5) ? 'on' : 'off'] += rect(wx, 256, 10, 16);
  }
  s.add('n', walls);
  s.add('wo', doors);
  s.windows(win);
  // The wall over the arches, with half-round openings cut out of it
  let holes = '';
  for (let i = 0; i < bays; i++) holes += archHole(x0 + i * bay + 11.5, spring, span, span / 2);
  s.add('n eo', rect(x0, ARCADE_TOP + 6, x1 - x0, spring - ARCADE_TOP - 6) + holes);
  // Archivolts and the cornice
  let rings = '';
  for (let i = 0; i < bays; i++) {
    const cx = x0 + i * bay + bay / 2;
    const r = span / 2 + 5;
    rings += `M${cx - r} ${spring}A${r} ${r} 0 0 1 ${cx + r} ${spring}`;
  }
  s.add('l', rings, line([[x0, ARCADE_TOP + 12], [x1, ARCADE_TOP + 12]]));
  s.add('n', rect(x0 - 4, ARCADE_TOP, x1 - x0 + 8, 6));
  // Supports: wide piers at the ends, granite or marble columns between
  let pedestals = '';
  let granite = '';
  let marble = '';
  let capitals = '';
  for (let i = 0; i <= bays; i++) {
    const cx = x0 + i * bay;
    const end = i === 0 || i === bays;
    const cw = end ? 18 : 13;
    pedestals += rect(cx - cw / 2 - 3, G - 16, cw + 6, 16);
    const shaft = rect(cx - cw / 2, 250, cw, G - 16 - 250);
    if (end || i % 3 === 2) marble += shaft;
    else granite += shaft;
    capitals += poly([[cx - cw / 2, 250], [cx - cw / 2 - 4, 240], [cx + cw / 2 + 4, 240], [cx + cw / 2, 250]]) + rect(cx - cw / 2 - 5, spring, cw + 10, 4);
  }
  s.add('n', marble);
  s.add('n a-pink', granite);
  s.add('n', pedestals, capitals);
  s.add('l', repeat(bays + 1, x0, bay, (cx) => line([[cx - 4, 245], [cx + 4, 245]])));
}

export function peristyle(): string {
  const s = new Sketch();
  const R = rng(3501);
  const RW = rng(3502); // the wings use their own numbers so the composition stays the same

  // Far: rooftops of the old town beyond the court, and the hills above Split
  s.add('f', smooth(ridgePoints(RW, XL, XR, 236, 10, {}, 160), G));
  let roofline = '';
  for (let x = XL; x < XR; ) {
    const w = RW.int(50, 110);
    const top = RW.int(178, 214);
    roofline += poly([[x, G], [x, top + 8], [x + w / 2, top], [x + w, top + 8], [x + w, G]]);
    x += w;
  }
  s.add('m', roofline);

  // Bell towers of other old-town churches in the wings
  for (const tx of [-640, 2240]) {
    s.add('n', spire(tx, G, 30, 170, 34));
    s.windows({ on: '', off: archHole(tx - 9, G - 140, 7, 18) + archHole(tx + 2, G - 140, 7, 18) });
  }

  // Houses at the edges of the composition and in the wings
  stoneHouses(s, RW, XL, 0, [74, 132]);
  stoneHouses(s, R, 0, 262, [80, 128]);
  stoneHouses(s, R, 1418, W, [84, 136]);
  stoneHouses(s, RW, W, XR, [74, 132]);

  // The cathedral (Diocletian's mausoleum) behind the east colonnade:
  // an octagon ringed by columns, under a low tiled pyramid roof
  s.add('n', rect(304, 168, 248, 32), rect(334, 146, 188, 22));
  s.add('l', repeat(16, 312, 15.4, (x) => line([[x, 172], [x, 198]])), line([[381, 146], [381, 168]]), line([[475, 146], [475, 168]]));
  s.add('n a-roof', poly([[326, 146], [428, 120], [530, 146]]));

  // Bell tower of St Domnius: Romanesque stages with ever more arched openings,
  // an octagonal belfry and a stone spire
  const TX = 642;
  const stages: [number, number, number, number][] = [
    // bottom, top, width, openings
    [ARCADE_TOP, 160, 52, 2],
    [160, 127, 48, 2],
    [127, 100, 44, 3],
  ];
  let tower = '';
  let ledges = '';
  for (const [b, t, w] of stages) {
    tower += rect(TX - w / 2, t, w, b - t);
    ledges += rect(TX - w / 2 - 3, t - 3, w + 6, 4);
  }
  s.add('n glow', tower, ledges, rect(TX - 18, 78, 36, 19), rect(TX - 21, 75, 42, 4));
  s.add('n glow', cap(TX, 75, 38, 24));
  s.add('l', line([[TX, 51], [TX, 43]]), line([[TX - 4, 46], [TX + 4, 46]]), line([[TX - 9, 79], [TX - 9, 97]]), line([[TX + 9, 79], [TX + 9, 97]]));
  let openings = '';
  for (const [b, t, w, n] of stages) {
    const ow = n === 3 ? 8 : 10;
    const gap = (w - n * ow) / (n + 1);
    for (let i = 0; i < n; i++) openings += archHole(TX - w / 2 + gap + i * (ow + gap), b - 5, ow, (b - t) * 0.6);
  }
  openings += archHole(TX - 15, 94, 5, 12) + archHole(TX - 2.5, 94, 5, 12) + archHole(TX + 10, 94, 5, 12);
  s.windows({ on: '', off: openings });

  // The vestibule rising behind the Prothyron, its rough top where the dome fell in
  s.add('n', poly([[752, G], [752, 126], [776, 121], [800, 124], [840, 118], [880, 123], [904, 120], [928, 126], [928, G]]));
  s.windows(windowGrid(R, 770, 150, 2, 1, 8, 12, 132, 0, 0.3, 'arch'));

  // East colonnade (left) and west colonnade (right), its arches walled up by houses
  colonnade(s, R, 266, 7, 66);
  s.add('n', rect(944, 128, 168, 70), rect(1112, 144, 146, 54), rect(1258, 122, 160, 76));
  s.add('n a-roof', poly([[940, 128], [1028, 116], [1116, 128]]), poly([[1108, 144], [1185, 134], [1262, 144]]), poly([[1254, 122], [1338, 110], [1422, 122]]));
  s.windows(windowGrid(R, 958, 140, 5, 2, 12, 18, 21, 10, 0.5, 'arch'));
  s.windows(windowGrid(R, 1126, 154, 4, 1, 12, 20, 22, 0, 0.5, 'rect'));
  s.add('wo', repeat(4, 1276, 36, (x) => pointedArch(x, 186, 14, 34))); // Gothic windows of the Grisogono-Cipci palace
  s.add('l', line([[944, 172], [1112, 172]]), line([[1258, 150], [1418, 150]]));
  colonnade(s, R, 956, 7, 66, [0, 1, 2, 5, 6]);

  // The Egyptian black granite sphinx on its plinth by the east colonnade
  s.add('n', rect(536, 296, 44, 18), rect(532, 292, 52, 5));
  s.add('boat', poly([[538, 292], [539, 286], [544, 282], [562, 282], [565, 279], [565, 272], [568, 268], [575, 268], [578, 272], [578, 279], [576, 283], [578, 288], [588, 289], [588, 292]]));

  // The Prothyron: podium with side stairs, four red granite columns, the
  // Syrian arch breaking up into the pediment, a plinth for a lost quadriga
  const P = 292; // top of the podium
  s.add('m', rect(748, 194, 184, P - 194)); // the shaded porch
  s.add('wo', archHole(814, P, 52, 72)); // doorway into the vestibule
  s.add('n', rect(748, 214, 46, P - 214), rect(886, 214, 46, P - 214)); // Renaissance chapels in the side bays
  s.windows({ on: archHole(764, 268, 14, 22), off: archHole(902, 268, 14, 22) });
  s.add('n glow', rect(824, 136, 32, 14)); // plinth above the pediment
  s.add('n glow', poly([[742, 195], [840, 147], [938, 195]]), poly([[758, 193], [840, 154], [922, 193]]));
  s.add('m', archHole(806, 208, 68, 34)); // the open arch
  s.add('n glow', `M748 208H806A34 34 0 0 1 874 208H932V194H883.8A46 46 0 0 0 796.2 194H748Z`);
  s.add('l', line([[748, 201], [801, 201]]), line([[879, 201], [932, 201]]), 'M800 208A40 40 0 0 1 880 208');
  const cols = [764, 802, 878, 916];
  s.add('n', cols.map((cx) => rect(cx - 9, P - 12, 18, 12)).join(''));
  s.add('n a-pink', cols.map((cx) => rect(cx - 6, 220, 12, P - 12 - 220)).join(''));
  s.add('n glow', cols.map((cx) => poly([[cx - 6, 220], [cx - 10, 212], [cx + 10, 212], [cx + 6, 220]]) + rect(cx - 11, 208, 22, 4)).join(''));
  // Podium, with the side stairs and the stair down to the vestibule
  s.add('n', rect(736, P, 208, G - P));
  s.add('l', line([[736, 300], [770, 300]]), line([[736, 308], [760, 308]]), line([[736, 315], [750, 315]]));
  s.add('l', line([[944, 300], [910, 300]]), line([[944, 308], [920, 308]]), line([[944, 315], [930, 315]]));
  s.add('wo', archHole(818, G, 44, 26));

  // The court: worn white stone paving, a step along each colonnade, cushions on the steps
  s.add('n a-sand', rect(XL, G, XR - XL, 400 - G));
  s.add('n', rect(258, G - 6, 478, 6), rect(944, G - 6, 478, 6));
  s.add('n a-brick', repeat(6, 300, 66, (x) => rect(x, G - 10, 18, 4)), repeat(5, 1000, 66, (x) => rect(x, G - 10, 18, 4)));
  let paving = '';
  for (const y of [334, 352, 380]) paving += line([[XL, y], [XR, y]]);
  const VP = 840; // the joints run towards the Prothyron
  for (let k = -6; k <= 6; k++) {
    const xb = VP + k * 190;
    const t = (334 - G) / (400 - G); // start the joints at the first row of flags
    paving += line([[VP + (xb - VP) * t, G + (400 - G) * t], [xb, 400]]);
  }
  s.add('l', paving);
  return s.svg();
}
