import { Sketch, rng, rect, smooth, gable, steppedGable, cap, archHole, windowGrid, tree, shimmer, circle, line, ridgePoints, wingShimmer, W, XL, XR } from './kit';

// Maastricht from the east bank of the Maas: the Sint Servaasbrug in front,
// the twin-towered St. Servatius and the red tower of Sint-Janskerk behind.
export function maastricht(): string {
  const s = new Sketch();
  const R = rng(1101);
  const RW = rng(1102); // the wings use their own numbers so the composition stays the same

  // Far: Sint-Pietersberg to the south, low hills to the east
  s.add('f', smooth([[0, 288], [100, 270], [220, 262], [340, 276], [450, 296], [540, 314]], 330));
  s.add('f', smooth([[1150, 318], [1280, 298], [1420, 290], [1600, 300]], 330));
  s.add('f', smooth(ridgePoints(RW, XL, 0, 274, 14, { to: 288 }), 330), smooth(ridgePoints(RW, W, XR, 292, 12, { from: 300 }), 330));

  // Mid: rooftops of the old town
  let roofs = '';
  for (let x = 150; x < 1500; ) {
    const w = R.int(26, 38);
    roofs += gable(x, 322, w, R.int(24, 46), R.int(10, 18));
    x += w + R.int(-4, 6);
  }
  for (const [a, b] of [[XL, 150], [1500, XR]]) {
    for (let x = a; x < b; ) {
      const w = RW.int(26, 38);
      roofs += gable(x, 322, w, RW.int(20, 42), RW.int(10, 18));
      x += w + RW.int(-4, 6);
    }
  }
  s.add('m', roofs);

  // St. Servatius: westwork with two towers
  s.add('n', rect(612, 206, 132, 116), gable(612, 206, 132, 0, 28));
  s.add('n', rect(596, 146, 32, 176), rect(728, 146, 32, 176));
  s.add('n', cap(612, 146, 38, 46), cap(744, 146, 38, 46));
  s.add('n', rect(664, 170, 28, 36), cap(678, 170, 32, 30));
  s.windows(windowGrid(R, 604, 162, 2, 3, 6, 14, 4, 18, 0.5, 'arch'));
  s.windows(windowGrid(R, 736, 162, 2, 3, 6, 14, 4, 18, 0.5, 'arch'));
  s.add('wo', archHole(660, 322, 36, 48));
  s.windows(windowGrid(R, 628, 236, 6, 1, 10, 22, 8, 0, 0.6, 'arch'));

  // Sint-Janskerk: tall red Gothic tower and its nave
  s.add('n', gable(898, 322, 120, 56, 40));
  s.windows(windowGrid(R, 912, 278, 5, 1, 10, 26, 13, 0, 0.6, 'arch'));
  s.add('n a-brick', rect(860, 146, 40, 176));
  s.add('n a-brick', rect(865, 112, 30, 34));
  s.add('n', cap(880, 112, 34, 58));
  s.add('n', cap(862, 146, 9, 16), cap(898, 146, 9, 16));
  s.windows(windowGrid(R, 870, 160, 2, 4, 7, 18, 6, 14, 0.45, 'arch'));

  // Riverfront houses with Dutch stepped gables
  let houses = '';
  let x = 300;
  const fronts: [number, number, number][] = [];
  while (x < 590) {
    const w = R.int(34, 48);
    const hgt = R.int(62, 92);
    houses += steppedGable(x, 322, w, hgt, 3, 8);
    fronts.push([x, w, hgt]);
    x += w;
  }
  x = 1018;
  while (x < 1340) {
    const w = R.int(34, 50);
    const hgt = R.int(58, 88);
    houses += steppedGable(x, 322, w, hgt, R.int(2, 3), 8);
    fronts.push([x, w, hgt]);
    x += w;
  }
  s.add('n', houses);
  for (const [fx, fw, fh] of fronts) {
    const cols = fw > 42 ? 3 : 2;
    const gx = (fw - 12 - cols * 7) / Math.max(1, cols - 1);
    s.windows(windowGrid(R, fx + 6, 322 - fh + 12, cols, Math.max(2, Math.floor((fh - 20) / 22)), 7, 11, gx, 11, 0.5));
  }

  // Trees along the quay
  for (const tx of [250, 285, 1370, 1410, 1452, 1500]) s.tree(tree(R, tx, 322, R.range(14, 20)));

  // Wings: more of the riverfront, houses between trees
  const gables = { w: [34, 48] as [number, number], h: [50, 80] as [number, number], roof: 'stepped' as const };
  s.town(RW, XL + 30, -60, 322, gables, { trees: [13, 19] });
  s.town(RW, 1560, XR - 30, 322, gables, { trees: [13, 19] });

  // The Maas
  s.add('wa', rect(XL, 322, XR - XL, 78));

  // Sint Servaasbrug: a band of stone with arches (evenodd cuts the openings). The seven
  // arches of the composition repeat outwards into the wings, so the bridge reaches the
  // edges of the window at any width.
  const pier = 18;
  const span = (1370 - 230 - pier * 8) / 7;
  const step = span + pier;
  const extra = Math.ceil((230 - XL) / step);
  const x0 = 230 - extra * step;
  const x1 = 1370 + extra * step;
  const n = 7 + 2 * extra;
  let bridge = rect(x0, 312, x1 - x0, 60);
  for (let i = 0; i < n; i++) {
    const ax = x0 + pier + i * step;
    bridge += `M${ax.toFixed(1)} 372A${(span / 2).toFixed(1)} 30 0 0 1 ${(ax + span).toFixed(1)} 372Z`;
  }
  s.add('n eo', bridge);
  s.add('n', rect(x0 - 6, 304, x1 - x0 + 12, 8)); // parapet
  s.add('l', line([[x0, 322], [x1, 322]]));
  // Cutwaters at each pier
  let cut = '';
  for (let i = 0; i <= n; i++) {
    const px = x0 + i * step;
    cut += `M${px.toFixed(1)} 372L${(px + pier / 2).toFixed(1)} 384L${(px + pier).toFixed(1)} 372Z`;
  }
  s.add('n', cut);
  // Lamps on the parapet
  let posts = '';
  let lamps = '';
  for (let i = 1; i < n; i++) {
    const px = x0 + i * step + pier / 2;
    posts += line([[px, 304], [px, 280]]);
    lamps += circle(px, 278, 3.2);
  }
  s.add('l', posts).add('lamp', lamps);

  // Glints on the water
  s.add('sh', shimmer(R, 0, 1600, 378, 398, 46), wingShimmer(RW, 378, 398, 46));
  return s.svg();
}
