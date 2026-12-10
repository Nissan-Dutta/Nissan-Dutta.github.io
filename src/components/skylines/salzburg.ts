import { Sketch, rng, rect, smooth, poly, gable, cap, onion, dome, spire, windowGrid, tree, shimmer, peaks, ridgePoints, heightAt, wingShimmer, W, XL, XR } from './kit';

// Salzburg from across the Salzach: the Alps behind, Hohensalzburg fortress on
// its hill, the cathedral's twin towers and dome in the old town below.
export function salzburg(): string {
  const s = new Sketch();
  const R = rng(2203);
  const RW = rng(2204); // the wings use their own numbers so the composition stays the same

  // Far: the Alps, with snow on the peaks
  s.add(
    'f',
    poly([
      [0, 330], [0, 214], [70, 190], [130, 204], [210, 150], [262, 170], [330, 116], [372, 138], [420, 128],
      [500, 176], [560, 158], [640, 198], [720, 168], [800, 186], [880, 132], [940, 150], [1010, 120], [1090, 166],
      [1160, 146], [1240, 182], [1330, 138], [1400, 160], [1470, 128], [1540, 168], [1600, 150], [1600, 330],
    ]),
  );
  s.add(
    'sn',
    poly([[310, 128], [330, 116], [352, 127], [342, 132], [330, 126], [318, 134]]),
    poly([[198, 158], [210, 150], [228, 157], [216, 161]]),
    poly([[862, 142], [880, 132], [898, 141], [886, 146], [878, 140]]),
    poly([[992, 130], [1010, 120], [1030, 131], [1016, 136], [1008, 130]]),
    poly([[1312, 148], [1330, 138], [1348, 149], [1336, 152]]),
    poly([[1454, 138], [1470, 128], [1488, 139], [1474, 143]]),
  );
  const alpsL = peaks(RW, XL, 0, 112, 210, 330, { to: 214 });
  const alpsR = peaks(RW, W, XR, 112, 210, 330, { from: 150 });
  s.add('f', alpsL.range, alpsR.range);
  s.add('sn', alpsL.snow, alpsR.snow);

  // Mid: Mönchsberg on the left, the Festungsberg rising to the fortress
  s.add('m', smooth([[0, 282], [110, 268], [230, 266], [330, 282], [420, 306]], 338));
  s.add('m', smooth([[470, 338], [560, 300], [660, 262], [770, 236], [890, 226], [1000, 230], [1110, 256], [1220, 296], [1320, 338]], 340));
  for (const tx of [40, 90, 150, 210, 270, 330]) s.tree(tree(R, tx, 276 + Math.abs(tx - 180) * 0.08, R.range(11, 16)));
  for (const tx of [600, 650, 1150, 1205, 1250]) s.tree(tree(R, tx, tx < 900 ? 300 - (tx - 560) * 0.5 : 262 + (tx - 1110) * 0.4, R.range(11, 15)));

  // Wings: the Mönchsberg running on to the west, the Kapuzinerberg to the east, wooded
  const hillL = ridgePoints(RW, XL, 0, 270, 14, { to: 282 });
  const hillR = ridgePoints(RW, W - 40, XR, 262, 18, { from: 338 });
  s.add('m', smooth(hillL, 338), smooth(hillR, 338));
  for (const [a, b, pts] of [[XL + 40, -30, hillL], [1660, XR - 40, hillR]] as const) {
    for (let tx = a; tx < b; tx += RW.int(64, 120)) s.tree(tree(RW, tx, heightAt(pts, tx) + 8, RW.range(11, 16)));
  }

  // Hohensalzburg fortress
  s.add('n', poly([[742, 252], [760, 214], [1090, 214], [1104, 252]])); // outer wall
  s.add('n', rect(790, 186, 96, 32), rect(1000, 190, 80, 28)); // bastions
  s.add('n', rect(872, 150, 132, 66), gable(872, 150, 132, 0, 22)); // Hoher Stock
  s.add('n', rect(842, 128, 26, 90), cap(855, 128, 30, 34)); // keep with pointed roof
  s.add('n', rect(1012, 140, 22, 52), onion(1023, 140, 12, 26)); // tower with cupola
  let crenels = '';
  for (let x = 790; x < 886; x += 12) crenels += rect(x, 180, 7, 6);
  for (let x = 1000; x < 1080; x += 12) crenels += rect(x, 184, 7, 6);
  s.add('n', crenels);
  s.windows(windowGrid(R, 884, 164, 8, 2, 7, 9, 8, 12, 0.55));
  s.windows(windowGrid(R, 800, 196, 6, 1, 6, 8, 9, 0, 0.5));
  s.windows(windowGrid(R, 1010, 198, 5, 1, 6, 8, 9, 0, 0.5));

  // Old town houses
  let houses = '';
  const fronts: [number, number, number][] = [];
  for (let x = 220; x < 1360; ) {
    if (x > 528 && x < 790) {
      x = 790;
      continue;
    }
    const w = R.int(30, 46);
    const hgt = R.int(40, 64);
    houses += gable(x, 338, w, hgt, R.int(10, 16));
    fronts.push([x, w, hgt]);
    x += w + 2;
  }
  s.add('n', houses);
  for (const [fx, fw, fh] of fronts) s.windows(windowGrid(R, fx + 6, 338 - fh + 10, fw > 38 ? 3 : 2, 2, 6, 9, fw > 38 ? 6 : 10, 9, 0.5));

  // Salzburg Cathedral: nave, dome on a drum, twin towers with baroque helmets
  s.add('n', rect(600, 250, 180, 88));
  s.add('n', rect(668, 210, 54, 40), dome(695, 210, 30, 34), rect(690, 164, 10, 14), onion(695, 164, 7, 16));
  s.add('n', rect(548, 196, 30, 142), rect(622, 196, 30, 142), rect(578, 236, 44, 102));
  s.add('n', gable(578, 236, 44, 0, 20));
  s.add('n', onion(563, 196, 17, 34), onion(637, 196, 17, 34));
  s.windows(windowGrid(R, 555, 210, 2, 4, 6, 12, 4, 16, 0.5, 'arch'));
  s.windows(windowGrid(R, 629, 210, 2, 4, 6, 12, 4, 16, 0.5, 'arch'));
  s.windows(windowGrid(R, 676, 220, 4, 1, 6, 14, 7, 0, 0.6, 'arch'));
  s.windows(windowGrid(R, 590, 258, 3, 1, 6, 16, 6, 0, 0.6, 'arch'));

  // Franciscan church spire
  s.add('n', spire(800, 338, 22, 112, 66));
  s.windows(windowGrid(R, 795, 248, 1, 3, 10, 14, 0, 14, 0.5, 'arch'));

  // Kollegienkirche dome on the left
  s.add('n', rect(398, 262, 92, 76), rect(424, 236, 40, 26), dome(444, 236, 22, 26), rect(440, 202, 8, 10), onion(444, 202, 6, 12));
  s.windows(windowGrid(R, 408, 280, 5, 2, 8, 12, 9, 12, 0.55, 'arch'));

  // Wings: more houses along the river
  const houses2 = { w: [30, 46] as [number, number], h: [38, 60] as [number, number], roofH: [10, 16] as [number, number] };
  s.town(RW, XL + 20, -40, 338, houses2, { trees: [11, 15] });
  s.town(RW, 1400, XR - 20, 338, houses2, { trees: [11, 15] });

  // Embankment and the Salzach
  s.add('m', rect(XL, 338, XR - XL, 8));
  s.add('wa', rect(XL, 346, XR - XL, 54));
  s.add('sh', shimmer(R, 0, 1600, 352, 398, 52), wingShimmer(RW, 352, 398, 52));
  return s.svg();
}
