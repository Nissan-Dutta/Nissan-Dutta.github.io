// Salzburg Cathedral from the Residenzplatz: the Baroque façade with its twin
// towers and the green dome behind, the Dombögen arcades, the Residenz on the
// left, the Glockenspiel tower on the right, and the Residenz Fountain in the square.
import { Sketch, type Pt, rng, rect, poly, line, smooth, dome, onion, circle, archHole, windowGrid, tree, ridgePoints, heightAt, houseRow, frontWindows, XL, XR } from '../kit';
import { fortress, ellipse } from './salzburg-parts';

const GROUND = 322;
const CX = 830; // axis of the cathedral
const TW = 58; // tower width
const CW = 154; // centre bay width
const LT = CX - CW / 2 - TW; // left edge of the left tower
const RT = CX + CW / 2; // left edge of the right tower

/** A horse leaping out of the rock, facing right (flip = 1) or left (-1); (x, y) is where its chest meets the rock. */
function seaHorse(x: number, y: number, k: number, flip: number): string {
  const P = (pts: Pt[]) => poly(pts.map(([px, py]) => [x + px * k * flip, y + py * k] as Pt));
  return (
    // neck and head, raised, muzzle tipped down, ears pricked
    P([[-8, 2], [-7, -10], [-4, -20], [0, -27], [3, -33], [5, -39], [8, -33], [12, -31], [22, -25], [26, -20], [23, -16], [15, -17], [10, -15], [12, -7], [8, 0]]) +
    // forelegs reaching forward, bent at the knee
    P([[9, -9], [21, -13], [25, -5], [27, -2], [22, -1], [19, -7], [10, -3]]) +
    P([[7, -3], [19, -2], [20, 5], [17, 6], [15, 1], [5, 2]])
  );
}

/** One of the Atlas figures holding up the great basin; `base` is where it stands, `top` the basin's underside. */
function atlas(x: number, base: number, top: number): string {
  const k = (base - top) / 40;
  const P = (pts: Pt[]) => poly(pts.map(([px, py]) => [x + px * k, base + py * k] as Pt));
  return (
    P([[-8, 0], [-6, -14], [-8, -22], [-9, -29], [-13, -33], [-10, -40], [-6, -40], [-8, -34], [-4, -29], [4, -29], [8, -34], [6, -40], [10, -40], [13, -33], [9, -29], [8, -22], [6, -14], [8, 0], [3, 0], [0, -12], [-3, 0]]) +
    circle(x, base - 32.5 * k, 3.8 * k)
  );
}

export function cathedral(): string {
  const s = new Sketch();
  const R = rng(3211);
  const RW = rng(3212); // the wings use their own numbers so the composition stays the same

  // Far: the Gaisberg and the hills around the city
  s.add('f', smooth([[XL, 236], [-500, 226], [0, 238], [700, 232], [1200, 214], [1500, 196], [1900, 206], [2300, 224], [XR, 220]], 330));

  // Mid: the Festungsberg with Hohensalzburg looking down over the old town
  const festung: Pt[] = [[-120, 300], [20, 268], [150, 232], [280, 206], [400, 196], [500, 198], [600, 214], [720, 248], [860, 290], [980, 322]];
  const hillL = ridgePoints(RW, XL, -120, 284, 14, { to: 300 });
  const hillR = ridgePoints(RW, 1500, XR, 262, 16, { from: 290 });
  s.add('m', smooth(hillL, 330), smooth(festung, 330), smooth([[1240, 322], [1380, 290], [1500, 290]], 330), smooth(hillR, 330));
  for (const tx of [60, 130, 210, 560, 620, 690]) s.tree(tree(R, tx, heightAt(festung, tx) + 8, R.range(10, 14)));
  for (const [a, b, pts] of [[XL + 40, -160, hillL], [1540, XR - 40, hillR]] as const) {
    for (let tx = a; tx < b; tx += RW.int(64, 120)) s.tree(tree(RW, tx, heightAt(pts, tx) + 8, RW.range(10, 15)));
  }
  fortress(s, R, 420, 202, 0.62);
  for (const tx of [300, 336, 516, 546]) s.tree(tree(R, tx, heightAt(festung, tx) + 16, R.range(9, 12)));

  // Wings: houses around the old town's squares, roofs hidden behind straight parapets
  // and a church tower in each wing
  s.add('n', rect(-560, 170, 34, 152), rect(-564, 166, 42, 6));
  s.add('n a-green', onion(-543, 166, 20, 30));
  s.add('n', rect(2160, 196, 70, 126), rect(2178, 172, 34, 24));
  s.add('n a-green', dome(2195, 172, 24, 26));
  for (const [a, b] of [[XL + 20, 0], [1640, XR - 20]] as const) {
    const row = houseRow(RW, a, b, GROUND, { w: [44, 70], h: [58, 96], roof: 'flat', gap: [0, 3] });
    let roofs = '';
    for (const [x, w, h] of row.fronts) {
      if (RW.chance(0.55)) roofs += poly([[x + 2, GROUND - h], [x + 9, GROUND - h - RW.int(8, 13)], [x + w - 9, GROUND - h - 10], [x + w - 2, GROUND - h]]);
    }
    s.add('n a-roof', roofs);
    s.add('n', row.d);
    s.windows(frontWindows(RW, row.fronts, GROUND, 0.45, [8, 11]));
  }

  // The Residenz, the prince-archbishops' palace, along the west side of the square
  const RX0 = 0;
  const RX1 = 556;
  s.add('n a-roof', poly([[RX0, 218], [RX0 + 10, 200], [RX1 - 14, 200], [RX1 + 2, 218]]));
  s.add('n', rect(RX0, 218, RX1 - RX0, GROUND - 218));
  s.add('l', line([[RX0, 262], [RX1, 262]]));
  for (const [x0, n] of [[14, 11], [380, 6]] as const) {
    s.windows(windowGrid(R, x0, 226, n, 2, 10, 14, 19, 9, 0.5));
    s.windows(windowGrid(R, x0, 272, n, 2, 10, 14, 19, 9, 0.45));
  }
  // marble portal with its balcony
  s.add('n', rect(296, 250, 64, 72), rect(288, 246, 80, 6));
  s.windows(windowGrid(R, 306, 226, 3, 1, 10, 16, 12, 0, 0.7));
  s.add('n eo', rect(304, 262, 48, 60) + archHole(312, GROUND, 32, 50));

  // The Dombögen: arcades closing the cathedral square, seen through to the shade beyond
  const arcades: [number, number][] = [[556, LT], [RT + TW, 1110]];
  for (const [a, b] of arcades) {
    s.add('m', rect(a, 270, b - a, GROUND - 270));
    const n = 3;
    const step = (b - a) / n;
    let holes = '';
    for (let i = 0; i < n; i++) holes += archHole(a + i * step + step * 0.18, GROUND, step * 0.64, 40);
    s.add('n eo', rect(a, 262, b - a, GROUND - 262) + holes);
    s.add('n', rect(a, 232, b - a, 24), rect(a - 2, 256, b - a + 4, 6));
    s.windows(windowGrid(R, a + step * 0.32, 238, n, 1, step * 0.36, 12, step * 0.64, 0, 0.5));
  }

  // The dome on its drum, behind the façade
  s.add('n', rect(CX - 48, 150, 96, 44));
  s.windows(windowGrid(R, CX - 40, 160, 6, 1, 7, 16, 7.4, 0, 0.6, 'arch'));
  s.add('n a-green', dome(CX, 150, 52, 46));
  s.add('n', rect(CX - 8, 88, 16, 18));
  s.add('n a-green', onion(CX, 88, 9, 18));
  s.add('l', line([[CX, 70], [CX, 60]]), line([[CX - 4, 64], [CX + 4, 64]]));

  // The façade: three portals below, the great window, the gable with its statues
  const top = 176; // top of the centre bay's upper storey
  s.add('n', rect(LT, 250, TW * 2 + CW, GROUND - 250)); // portal storey, full width
  s.add('n', rect(LT - 4, 244, TW * 2 + CW + 8, 7)); // its cornice
  s.add('n', rect(CX - CW / 2, top, CW, 244 - top)); // upper storey
  s.add(
    'n',
    poly([
      [CX - CW / 2, top], [CX - CW / 2 + 16, top - 8], [CX - 46, top - 10], [CX - 40, top - 22], [CX - 22, top - 28], [CX, top - 40],
      [CX + 22, top - 28], [CX + 40, top - 22], [CX + 46, top - 10], [CX + CW / 2 - 16, top - 8], [CX + CW / 2, top],
    ]),
  ); // gable with volutes
  // the statues of Christ, Moses and Elijah on the gable
  const figure = (x: number, y: number, h: number) =>
    poly([[x - 3.5, y], [x - 4.5, y - h * 0.6], [x - 2, y - h * 0.78], [x + 2, y - h * 0.78], [x + 4.5, y - h * 0.6], [x + 3.5, y]]) + circle(x, y - h * 0.87, h * 0.12);
  s.add('n', figure(CX, top - 40, 18), figure(CX - 44, top - 12, 14), figure(CX + 44, top - 12, 14));
  s.add('l', line([[CX - CW / 2, 214], [CX + CW / 2, 214]]));
  s.windows(windowGrid(R, CX - 16, 186, 1, 1, 32, 50, 0, 0, 0.8, 'arch')); // great window
  s.windows(windowGrid(R, CX - 58, 194, 2, 1, 14, 38, 88, 0, 0.5, 'arch')); // niches
  s.windows(windowGrid(R, CX - 70, 268, 3, 1, 28, 52, 28, 0, 0.75, 'arch')); // portals
  // the four saints on the forecourt
  s.add('n', figure(CX - 58, 300, 22), figure(CX - 20, 300, 22), figure(CX + 20, 300, 22), figure(CX + 58, 300, 22));
  s.add('n', rect(CX - 66, 300, 16, 22), rect(CX - 28, 300, 16, 22), rect(CX + 12, 300, 16, 22), rect(CX + 50, 300, 16, 22));

  // The towers: three storeys, clocks, belfries, and copper helmets with lanterns
  for (const x of [LT, RT]) {
    const c = x + TW / 2;
    s.add('n', rect(x, 150, TW, 100), rect(x - 3, 196, TW + 6, 6), rect(x - 3, 148, TW + 6, 6));
    s.windows(windowGrid(R, x + 18, 206, 1, 1, 22, 36, 0, 0, 0.5, 'arch')); // middle storey
    s.windows(windowGrid(R, x + 10, 156, 2, 1, 14, 30, 10, 0, 0.6, 'arch')); // belfry
    s.windows(windowGrid(R, x + 14, 260, 1, 1, 30, 46, 0, 0, 0.5, 'arch')); // ground storey
    s.add('n', circle(c, 228, 10));
    s.add('l', line([[c, 228], [c, 221], [c + 5, 228]]));
    s.add('n a-green', onion(c, 148, 34, 46));
    s.add('n', rect(c - 6, 94, 12, 14));
    s.add('n a-green', onion(c, 94, 8, 18));
    s.add('l', line([[c, 76], [c, 66]]), line([[c - 4, 70], [c + 4, 70]]));
  }

  // The Neue Residenz with the Glockenspiel tower on the east side of the square
  const NX0 = 1110;
  const NX1 = 1620;
  s.add('n a-roof', poly([[NX0, 238], [NX0 + 10, 222], [NX1 - 10, 222], [NX1, 238]]));
  s.add('n', rect(NX0, 238, NX1 - NX0, GROUND - 238));
  s.windows(windowGrid(R, NX0 + 12, 248, 8, 3, 10, 14, 10, 12, 0.5));
  s.windows(windowGrid(R, 1330, 248, 13, 3, 10, 14, 10, 12, 0.5));
  const GX = 1296; // axis of the Glockenspiel tower
  s.add('n', rect(GX - 30, 160, 60, GROUND - 160), rect(GX - 34, 156, 68, 6));
  s.windows(windowGrid(R, GX - 8, 230, 1, 3, 16, 20, 0, 12, 0.5, 'arch'));
  s.add('n', circle(GX, 192, 12));
  s.add('l', line([[GX, 192], [GX, 184], [GX + 6, 192]]));
  // the open bell frame with its tiers of bells, under a small cupola
  s.add('n', rect(GX - 28, 152, 56, 4), rect(GX - 28, 108, 56, 4), rect(GX - 28, 108, 4, 48), rect(GX + 24, 108, 4, 48), rect(GX - 2, 108, 4, 48));
  let bells = '';
  for (const [by, xs] of [[130, [-17, -9, 9, 17]], [146, [-19, -11, 11, 19]]] as const) {
    for (const bx of xs) bells += `M${GX + bx - 3} ${by}Q${GX + bx - 3} ${by - 8} ${GX + bx} ${by - 8}Q${GX + bx + 3} ${by - 8} ${GX + bx + 3} ${by}Z`;
  }
  s.add('a-gold', bells);
  s.add('n a-green', onion(GX, 108, 22, 30));
  s.add('l', line([[GX, 78], [GX, 68]]));

  // The square, its pavement along the buildings
  s.add('n a-sand', rect(XL, GROUND, XR - XL, 400 - GROUND));
  s.add('m', rect(XL, GROUND + 0.6, XR - XL, 6)); // the pavement along the buildings
  s.add('l', line([[XL, GROUND + 7], [XR, GROUND + 7]]));
  // two lanterns on the square
  for (const lx of [1020, 1200]) {
    s.add('n', rect(lx - 1.5, 300, 3, 40), rect(lx - 5, 338, 10, 4));
    s.add('lamp', poly([[lx - 6, 286], [lx + 6, 286], [lx + 4, 300], [lx - 4, 300]]));
    s.add('n', poly([[lx - 7, 286], [lx, 280], [lx + 7, 286]]));
  }

  // The Residenz Fountain: sea horses bursting from a rock, Atlas figures holding the great basin,
  // dolphins under the upper bowl, and a Triton blowing water from a conch at the top
  const FX = 600;
  const FY = 362; // water level of the lower basin
  const RXB = 100;
  const RYB = 12;
  s.add('n', ellipse(FX, FY, RXB, RYB));
  s.add('wa', ellipse(FX, FY, RXB - 8, RYB - 3));
  s.add('sh', line([[FX - 80, FY + 2], [FX - 58, FY + 2]]), line([[FX + 58, FY - 2], [FX + 82, FY - 2]]));
  // spouts from the horses' mouths, behind the horses themselves
  s.add(
    'foam',
    `M${FX - 64} ${FY - 34}Q${FX - 80} ${FY - 36} ${FX - 86} ${FY + 1}`,
    `M${FX + 64} ${FY - 34}Q${FX + 80} ${FY - 36} ${FX + 86} ${FY + 1}`,
    // water falling from the great basin's rim
    `M${FX - 72} ${FY - 98}Q${FX - 88} ${FY - 86} ${FX - 90} ${FY - 2}`,
    `M${FX + 72} ${FY - 98}Q${FX + 88} ${FY - 86} ${FX + 90} ${FY - 2}`,
    `M${FX - 60} ${FY - 96}Q${FX - 74} ${FY - 80} ${FX - 78} ${FY}`,
    `M${FX + 60} ${FY - 96}Q${FX + 74} ${FY - 80} ${FX + 78} ${FY}`,
  );
  const rock = smooth([[FX - 50, FY + 4], [FX - 42, FY - 14], [FX - 30, FY - 26], [FX - 20, FY - 42], [FX - 6, FY - 56], [FX + 8, FY - 58], [FX + 20, FY - 46], [FX + 32, FY - 30], [FX + 44, FY - 14], [FX + 50, FY + 4]]) + 'Z';
  s.add('n', rock, seaHorse(FX - 32, FY - 10, 1.25, -1), seaHorse(FX + 32, FY - 10, 1.25, 1));
  s.add('n', rect(FX - 5, FY - 94, 10, 44), atlas(FX - 20, FY - 50, FY - 86), atlas(FX + 20, FY - 50, FY - 86));
  // the great basin, seen from below its rim
  s.add('n', `M${FX - 74} ${FY - 102}L${FX + 74} ${FY - 102}L${FX + 70} ${FY - 96}Q${FX + 40} ${FY - 84} ${FX} ${FY - 84}Q${FX - 40} ${FY - 84} ${FX - 70} ${FY - 96}Z`);
  // stem with dolphins, the upper bowl, the Triton with its conch
  s.add('n', rect(FX - 5, FY - 128, 10, 26));
  s.add('n', `M${FX - 5} ${FY - 106}C${FX - 18} ${FY - 108} ${FX - 18} ${FY - 122} ${FX - 8} ${FY - 126}L${FX - 5} ${FY - 120}C${FX - 12} ${FY - 118} ${FX - 11} ${FY - 112} ${FX - 5} ${FY - 112}Z`);
  s.add('n', `M${FX + 5} ${FY - 106}C${FX + 18} ${FY - 108} ${FX + 18} ${FY - 122} ${FX + 8} ${FY - 126}L${FX + 5} ${FY - 120}C${FX + 12} ${FY - 118} ${FX + 11} ${FY - 112} ${FX + 5} ${FY - 112}Z`);
  s.add('n', `M${FX - 26} ${FY - 132}L${FX + 26} ${FY - 132}L${FX + 23} ${FY - 128}Q${FX + 12} ${FY - 122} ${FX} ${FY - 122}Q${FX - 12} ${FY - 122} ${FX - 23} ${FY - 128}Z`);
  s.add('n', poly([[FX - 7, FY - 132], [FX - 6, FY - 146], [FX - 3, FY - 152], [FX + 4, FY - 152], [FX + 7, FY - 146], [FX + 6, FY - 132]]), circle(FX + 1, FY - 156, 4));
  s.add('n', poly([[FX + 4, FY - 158], [FX + 13, FY - 164], [FX + 16, FY - 160], [FX + 6, FY - 154]])); // conch
  s.add('foam', line([[FX + 15, FY - 163], [FX + 18, FY - 184]]), `M${FX + 18} ${FY - 184}Q${FX + 30} ${FY - 186} ${FX + 26} ${FY - 132}`, `M${FX - 24} ${FY - 131}Q${FX - 30} ${FY - 122} ${FX - 34} ${FY - 102}`);
  // the lower basin's front wall, over the foot of the rock
  s.add('n', `M${FX - RXB} ${FY}L${FX - RXB} ${FY + 16}A${RXB} ${RYB} 0 0 0 ${FX + RXB} ${FY + 16}L${FX + RXB} ${FY}A${RXB} ${RYB} 0 0 1 ${FX - RXB} ${FY}Z`);
  s.add('l', line([[XL, 400], [XR, 400]]));
  return s.svg();
}
