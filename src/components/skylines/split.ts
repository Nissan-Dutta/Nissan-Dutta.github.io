import { Sketch, rng, rect, smooth, gable, cap, dome, archHole, windowGrid, tree, palm, shimmer, poly, line, repeat, houseRow, frontWindows, ridgePoints, heightAt, wingShimmer, W, XL, XR, type Pt } from './kit';

// Split from the harbour: Mosor behind, Marjan hill on the left, the south
// wall of Diocletian's Palace, the bell tower of St. Domnius, the Riva palms.
export function split(): string {
  const s = new Sketch();
  const R = rng(5501);
  const RW = rng(5502); // the wings use their own numbers so the composition stays the same

  // Far: the Mosor ridge
  s.add('f', smooth([[0, 246], [200, 232], [420, 248], [600, 222], [820, 210], [1000, 230], [1200, 216], [1400, 238], [1600, 226]], 330));
  s.add('f', smooth(ridgePoints(RW, XL, 0, 238, 14, { to: 246 }), 330), smooth(ridgePoints(RW, W, XR, 226, 16, { from: 226 }), 330));

  // Marjan hill with pines and a small chapel
  s.add('m', smooth([[0, 262], [120, 242], [240, 238], [360, 256], [450, 292], [520, 326]], 330));
  for (const [tx, ty] of [[30, 262], [80, 250], [140, 244], [200, 242], [300, 248], [360, 262], [410, 280]] as const) {
    s.tree(tree(R, tx, ty + 10, R.range(12, 16)));
  }
  s.add('n', rect(236, 222, 22, 18), gable(236, 222, 22, 0, 10), rect(244, 206, 6, 8), cap(247, 206, 8, 8));

  // Wings, west: the rest of Marjan, its summit and pines, Veli Varoš at its foot
  const marjan: Pt[] = [[XL, 304], [-900, 276], [-720, 244], [-520, 226], [-330, 232], [-150, 248], [0, 262]];
  s.add('m', smooth(marjan, 330));
  for (let tx = XL + 60; tx < -10; tx += RW.int(56, 100)) s.tree(tree(RW, tx, heightAt(marjan, tx) + 10, RW.range(12, 16)));
  const varos = houseRow(RW, -560, -60, 326, { w: [26, 40], h: [24, 40], roofH: [8, 12], gap: [0, 10] });
  s.add('n', varos.d);
  s.windows(frontWindows(RW, varos.fronts, 326, 0.5, [6, 8]));

  // Terracotta roofs inside the palace walls
  let roofs = '';
  for (let x = 500; x < 1170; ) {
    const w = R.int(30, 48);
    roofs += gable(x, 264, w, R.int(8, 26), R.int(10, 15));
    x += w + R.int(0, 6);
  }
  s.add('n a-roof', roofs);
  s.add('n', rect(684, 236, 32, 28), dome(700, 236, 16, 18));

  // Bell tower of the Cathedral of St. Domnius, narrowing in stages
  const stages: [number, number, number][] = [
    [264, 226, 44],
    [226, 190, 41],
    [190, 156, 38],
    [156, 124, 35],
  ];
  for (const [b, t, w] of stages) s.add('n', rect(820 - w / 2, t, w, b - t));
  s.add('n', cap(820, 124, 38, 40));
  s.add('l', line([[820, 84], [820, 72]]), line([[815, 77], [825, 77]]));
  for (const [b, t, w] of stages) {
    const ow = w * 0.22;
    s.windows({ on: '', off: archHole(820 - ow - 3, b - 6, ow, (b - t) * 0.62) + archHole(820 + 3, b - 6, ow, (b - t) * 0.62) });
  }

  // South wall of the palace with its arcaded gallery
  s.add('n', rect(480, 264, 700, 62));
  s.add('wo', repeat(24, 498, 28, (x) => archHole(x, 298, 14, 22)));
  s.add('l', line([[480, 302], [1180, 302]]));
  s.windows(windowGrid(R, 500, 308, 18, 1, 10, 10, 28, 0, 0.45));

  // Houses east of the palace
  const fronts: [number, number, number][] = [];
  for (let x = 1180; x < XR; ) {
    const g = x < W ? R : RW;
    const w = g.int(40, 62);
    const h = g.int(56, 84);
    fronts.push([x, w, h]);
    x += w;
  }
  s.add('n', fronts.map(([x, w, h]) => rect(x, 326 - h, w, h)).join(''));
  s.add('n a-roof', fronts.map(([x, w, h]) => poly([[x - 2, 326 - h], [x + w / 2, 326 - h - 12], [x + w + 2, 326 - h]])).join(''));
  for (const [x, w, h] of fronts) s.windows(windowGrid(x < W ? R : RW, x + 7, 326 - h + 10, Math.floor((w - 10) / 14), Math.floor((h - 14) / 18), 7, 10, 7, 8, 0.5));

  // Riva promenade with café awnings
  s.add('m', rect(XL, 326, XR - XL, 8));
  s.add('n a-sand', repeat(14, 520, 46, (x) => poly([[x, 324], [x + 18, 312], [x + 36, 324]])));

  // Palms in a neat row
  for (let i = 0; i < 9; i++) s.palm(palm(R, 520 + i * 82, 334, R.range(62, 74), R.range(-4, 4)));

  // The Adriatic and a sailboat
  s.add('wa', rect(XL, 334, XR - XL, 66));
  s.add('n', 'M1296 372l60 0l-8 9l-46 0z');
  s.add('n', 'M1328 370l0 -58l26 56z', 'M1323 370l0 -44l-20 42z');
  s.add('sh', shimmer(R, 0, 1600, 340, 398, 60), wingShimmer(RW, 340, 398, 60));
  return s.svg();
}
