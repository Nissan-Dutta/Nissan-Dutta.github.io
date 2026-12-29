import { Sketch, rng, rect, poly, line, smooth, tree, cypress, archHole, windowGrid, ridgePoints, repeat, type Rng, XL, XR, W } from '../kit';

// The Painted Ladies: the row of pastel Queen Anne houses on Steiner Street,
// seen across Alamo Square's sloping lawn, with downtown behind them: the
// Transamerica Pyramid and the Salesforce Tower rising above the gables.

type Paint = 'deco-pink' | 'deco-mint' | 'deco-yellow' | 'deco-sky' | 'a-green' | 'a-pink';

const HOUSE_W = 82;
const WALL = 138; // ground to eaves
const ROOF = 46; // eaves to the gable's peak
const STOOP = 22; // raised basement under the parlour floor

/** One Queen Anne row house: a steep front gable, a two-storey bay window, a raised entrance with steps. */
function victorian(s: Sketch, R: Rng, x: number, base: number, paint: Paint, detail = true): void {
  const w = HOUSE_W;
  const cx = x + w / 2;
  const eave = base - WALL;
  const peak = eave - ROOF;
  const cls = `n ${paint}`;

  // Façade with its gable, then the roof edge (bargeboards) framing the gable
  s.add(cls, poly([[x, base], [x, eave], [cx, peak], [x + w, eave], [x + w, base]]));
  s.add('n a-roof', poly([[x - 6, eave + 6], [cx, peak - 6], [x + w + 6, eave + 6], [x + w - 2, eave + 6], [cx, peak + 3], [x + 2, eave + 6]]));

  // White trim: frieze under the gable, the floor band and the basement band
  s.add('n', rect(x, eave + 4, w, 6), rect(x, base - STOOP - 4, w, 4));
  if (!detail) {
    s.windows(windowGrid(R, x + 10, base - STOOP - 44, 3, 2, 12, 26, 9, 22, 0.5));
    s.windows({ on: '', off: archHole(cx - 7, eave - 6, 14, 20) });
    return;
  }

  // Attic window with a sunburst above it
  s.windows(R.chance(0.5) ? { on: archHole(cx - 8, eave - 4, 16, 22), off: '' } : { on: '', off: archHole(cx - 8, eave - 4, 16, 22) });
  s.add('l', line([[cx, eave - 30], [cx, eave - 38]]), line([[cx - 9, eave - 28], [cx - 15, eave - 34]]), line([[cx + 9, eave - 28], [cx + 15, eave - 34]]));

  // Bay window on the left: three facets, two storeys, a cornice on top
  const bx = x + 6;
  const bw = 40;
  const bTop = eave + 16;
  const bBot = base - STOOP - 4;
  s.add(cls, rect(bx, bTop, bw, bBot - bTop));
  s.add('n', rect(bx - 3, bTop - 4, bw + 6, 5), rect(bx - 2, (bTop + bBot) / 2 - 2, bw + 4, 4));
  const floorH = (bBot - bTop) / 2;
  for (let f = 0; f < 2; f++) {
    const wy = bTop + 8 + f * floorH;
    s.windows(windowGrid(R, bx + 4, wy, 3, 1, 8, floorH - 16, 4, 0, 0.55));
  }
  s.add('l', line([[bx + 9.5, bTop + 1], [bx + 9.5, bBot]]), line([[bx + bw - 9.5, bTop + 1], [bx + bw - 9.5, bBot]]));

  // Entrance on the right: a tall upstairs window, an arched door up a flight of steps
  const ex = x + w - 26;
  s.windows(windowGrid(R, ex + 3, bTop + 6, 1, 1, 14, floorH - 14, 0, 0, 0.5));
  s.add('wo', archHole(ex + 2, base - STOOP - 4, 16, 36));
  s.add('n', archHole(ex - 1, base - STOOP - 34, 22, 14));
  s.add('n', poly([[ex - 2, base - STOOP], [ex + 22, base - STOOP], [ex + 22, base], [ex - 14, base]]));
  s.add('l', repeat(3, 0, 1, (i) => line([[ex - 2 - (i + 1) * 3, base - STOOP + (i + 1) * 5.5], [ex + 22, base - STOOP + (i + 1) * 5.5]])));
  // Basement window / garage
  s.add('wo', rect(bx + 6, base - STOOP + 4, bw - 12, STOOP - 8));
}

/** Downtown tower with its rounded crown (the Salesforce Tower), tapering slightly. */
const salesforce = (cx: number, base: number, top: number, w: number) => {
  const tw = w * 0.82;
  const crown = top + w * 0.7;
  return `M${cx - w / 2} ${base}L${cx - tw / 2} ${crown}Q${cx - tw / 2} ${top} ${cx} ${top}Q${cx + tw / 2} ${top} ${cx + tw / 2} ${crown}L${cx + w / 2} ${base}Z`;
};

/** The Transamerica Pyramid: a tall thin pyramid with its two "wings" and a spire. */
const transamerica = (cx: number, base: number, top: number, w: number) =>
  poly([[cx - w / 2, base], [cx - w * 0.09, top + 26], [cx - w * 0.17, top + 22], [cx - w * 0.06, top + 8], [cx, top], [cx + w * 0.06, top + 8], [cx + w * 0.17, top + 22], [cx + w * 0.09, top + 26], [cx + w / 2, base]]);

export function paintedLadies(): string {
  const s = new Sketch();
  const R = rng(3801);
  const RW = rng(3802); // the wings use their own numbers so the composition stays the same

  // Far: the East Bay hills and the downtown skyline
  s.add('m', smooth(ridgePoints(RW, XL, XR, 250, 10), 345));
  let towers = '';
  for (let x = 120; x < 1480; ) {
    const w = R.int(18, 40);
    const centre = Math.abs(x - 700) < 320; // the Financial District is tallest behind the houses
    const top = centre ? R.int(130, 200) : R.int(186, 236);
    towers += rect(x, top, w, 345 - top);
    x += w + R.int(2, 12);
  }
  for (const [a, b] of [[XL + 80, 60], [1540, XR - 80]]) {
    for (let x = a; x < b; ) {
      const w = RW.int(16, 34);
      towers += rect(x, RW.int(206, 246), w, 140);
      x += w + RW.int(6, 40);
    }
  }
  s.add('m', towers);
  // Signature towers, a shade nearer
  s.add('f', rect(632, 118, 30, 190), rect(770, 140, 28, 170)); // 555 California, 345 California
  s.add('f', transamerica(600, 300, 98, 46));
  s.add('f', salesforce(712, 300, 62, 36));
  s.add('l', line([[712, 62], [712, 54]]));
  // Office lights downtown, for the evening
  s.windows(windowGrid(R, 700, 96, 3, 9, 4, 3, 4, 7, 0.45));
  s.windows(windowGrid(R, 636, 126, 4, 6, 4, 3, 3, 7, 0.4));
  s.windows(windowGrid(R, 774, 148, 3, 4, 4, 3, 4, 7, 0.4));

  // The seven Painted Ladies, stepping up the street to the right
  const paints: Paint[] = ['deco-mint', 'deco-yellow', 'deco-sky', 'deco-pink', 'a-green', 'deco-yellow', 'deco-sky'];
  const x0 = 800 - (7 * HOUSE_W) / 2;
  // Steiner Street climbs gently to the right, levelling out in the wings
  const baseAt = (x: number) => 326 - Math.max(-300, Math.min(860, x - x0)) * 0.04;
  const grade: [number, number][] = [];
  for (let x = XL; x <= XR; x += 100) grade.push([x, baseAt(x)]);
  s.add('m', poly([...grade.map(([x, y]): [number, number] => [x, y - 2]), [XR, 400], [XL, 400]]));
  s.add('l', line(grade.map(([x, y]): [number, number] => [x, y + 12])));
  paints.forEach((p, i) => victorian(s, R, x0 + i * HOUSE_W, baseAt(x0 + i * HOUSE_W), p));
  // Their neighbours: plainer Victorians continuing up and down Steiner Street
  const wingPaints: Paint[] = ['deco-pink', 'deco-sky', 'a-pink', 'deco-yellow', 'deco-mint'];
  const neighbours = (from: number, to: number, dir: 1 | -1) => {
    for (let x = from, i = 0; dir > 0 ? x < to : x > to; i++) {
      const hx = dir > 0 ? x : x - HOUSE_W;
      victorian(s, RW, hx, baseAt(hx), wingPaints[i % wingPaints.length], false);
      x += dir * (HOUSE_W + (RW.chance(0.3) ? RW.int(30, 60) : 0));
    }
  };
  // (the park's trees fill the rest of the core, so the seven stand out)
  neighbours(-20, XL + 40, -1);
  neighbours(W + 20, XR - 40, 1);

  // Alamo Square: the lawn sloping down towards the street, with trees and a path
  const lawnPts: [number, number][] = [];
  for (let x = XL; x <= XR; x += 250) lawnPts.push([x, baseAt(x) + 26 + RW.range(-6, 6)]);
  const lawn = smooth(lawnPts, 400);
  s.add('n a-green', lawn);
  for (const [cx, r] of [[70, 44], [170, 54], [290, 40], [392, 50], [1210, 50], [1318, 42], [1430, 56], [1540, 46]] as const) {
    s.tree(tree(R, cx, baseAt(cx) + 40, r));
  }
  s.add('tr', cypress(480, baseAt(480) + 36, 20, 96), cypress(1120, baseAt(1120) + 36, 18, 90));
  for (let x = XL + 60; x < XR - 40; x += RW.int(140, 260)) {
    if (x > -40 && x < W + 40) continue; // the core has its own trees
    s.tree(tree(RW, x, baseAt(x) + 40, RW.range(28, 46)));
  }
  return s.svg();
}
