import { Sketch, rng, rect, smooth, gable, spire, windowGrid, tree, cypress, ridgePoints, W, XL, XR } from './kit';

// Fallback for places without a custom drawing: rolling hills and a small town.
export function generic(): string {
  const s = new Sketch();
  const R = rng(9901);
  const RW = rng(9902); // the wings use their own numbers so the composition stays the same

  s.add('f', smooth([[0, 250], [200, 226], [420, 246], [640, 214], [860, 236], [1080, 220], [1300, 242], [1600, 226]], 340));
  s.add('m', smooth([[0, 300], [260, 284], [520, 298], [800, 280], [1060, 296], [1340, 284], [1600, 298]], 340));
  s.add('f', smooth(ridgePoints(RW, XL, 0, 236, 16, { to: 250 }), 340), smooth(ridgePoints(RW, W, XR, 232, 16, { from: 226 }), 340));
  s.add('m', smooth(ridgePoints(RW, XL, 0, 292, 10, { to: 300 }), 340), smooth(ridgePoints(RW, W, XR, 290, 10, { from: 298 }), 340));
  const cottages = { w: [36, 54] as [number, number], h: [34, 54] as [number, number], roofH: [14, 22] as [number, number] };
  s.town(RW, XL + 60, -60, 340, cottages, { trees: [14, 20], cluster: [120, 260] });
  s.town(RW, 1660, XR - 60, 340, cottages, { trees: [14, 20], cluster: [120, 260] });

  let houses = '';
  const fronts: [number, number, number][] = [];
  for (let x = 520; x < 1100; ) {
    if (x > 770 && x < 830) {
      x = 830;
      continue;
    }
    const w = R.int(36, 54);
    const h = R.int(36, 60);
    houses += gable(x, 340, w, h, R.int(14, 22));
    fronts.push([x, w, h]);
    x += w + R.int(2, 8);
  }
  s.add('n', houses);
  s.add('n', spire(800, 340, 30, 120, 70));
  s.windows(windowGrid(R, 793, 240, 1, 3, 14, 16, 0, 16, 0.5, 'arch'));
  for (const [x, w, h] of fronts) s.windows(windowGrid(R, x + 8, 340 - h + 10, Math.floor((w - 12) / 14), Math.max(1, Math.floor((h - 16) / 18)), 7, 9, 7, 9, 0.5));
  for (const tx of [430, 470, 1140, 1190, 1240]) s.tree(tree(R, tx, 340, R.range(14, 20)));
  s.add('tr', cypress(1290, 340, 14, 60), cypress(1312, 340, 12, 48), cypress(380, 340, 14, 56));
  s.add('m', rect(XL, 340, XR - XL, 60));
  return s.svg();
}
