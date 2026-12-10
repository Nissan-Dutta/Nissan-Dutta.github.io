import { Sketch, rng, rect, smooth, dome, windowGrid, tree, palm, shimmer, line, poly, repeat, houseRow, frontWindows, ridgePoints, heightAt, wingShimmer, W, XL, XR, type Pt } from './kit';

// Nice along the Baie des Anges: hotel façades on the Promenade des Anglais
// (one with a pink dome), palms, Castle Hill on the right, the Mediterranean.
export function nice(): string {
  const s = new Sketch();
  const R = rng(4409);
  const RW = rng(4410); // the wings use their own numbers so the composition stays the same

  // Far: foothills of the Alps behind the city
  s.add('f', smooth([[0, 250], [160, 234], [320, 246], [480, 216], [640, 236], [800, 220], [960, 240], [1120, 226], [1260, 250]], 334));
  s.add('f', smooth(ridgePoints(RW, XL, 0, 242, 14, { to: 250 }), 334), smooth(ridgePoints(RW, W, XR, 228, 16, { from: 262 }), 334));

  // Castle Hill with trees and the round Tour Bellanda
  s.add('m', smooth([[1030, 334], [1110, 286], [1210, 238], [1320, 214], [1430, 220], [1530, 246], [1600, 258]], 336));
  for (const [tx, ty] of [[1180, 258], [1230, 236], [1290, 222], [1350, 216], [1410, 220], [1470, 232], [1530, 250]] as const) {
    s.tree(tree(R, tx, ty + 8, R.range(13, 18)));
  }
  s.add('n', rect(1110, 262, 42, 52), repeat(4, 1110, 11, (x) => rect(x, 256, 7, 6)));
  s.windows(windowGrid(R, 1120, 274, 2, 2, 7, 10, 8, 10, 0.5, 'arch'));

  // Wings, east: past Castle Hill the port, then Mont Boron, wooded
  const east: Pt[] = [[1600, 258], [1700, 276], [1820, 306], [1960, 316], [2080, 292], [2220, 252], [2380, 232], [2540, 240], [XR, 252]];
  s.add('m', smooth(east, 336));
  for (let tx = 2120; tx < XR - 30; tx += RW.int(56, 96)) s.tree(tree(RW, tx, heightAt(east, tx) + 8, RW.range(13, 18)));
  for (let tx = 1640; tx < 1780; tx += RW.int(44, 70)) s.tree(tree(RW, tx, heightAt(east, tx) + 8, RW.range(12, 16)));
  const port = houseRow(RW, 1800, 2100, 330, { w: [36, 60], h: [22, 40], roof: 'flat', gap: [0, 6] });
  s.add('n', port.d);
  s.windows(frontWindows(RW, port.fronts, 330, 0.5, [6, 7]));

  // Hotels along the curve of the bay: smaller (farther) to the left
  const fronts: [number, number, number][] = [];
  let x = 40;
  while (x < 1080) {
    const scale = 0.55 + (x / 1080) * 0.45;
    const w = Math.round(R.int(70, 104) * scale);
    const h = Math.round(R.int(62, 108) * scale);
    if (x > 540 && x < 560) x = 560;
    fronts.push([x, w, h]);
    x += w + Math.round(4 * scale);
    if (x > 540 && x < 720) x = 720;
  }
  // Negresco-style hotel with a pink dome
  s.add('n', rect(560, 232, 152, 98));
  s.add('n a-pink', rect(670, 212, 36, 20), dome(688, 212, 22, 30), rect(684, 172, 8, 10));
  s.add('l', line([[688, 172], [688, 158]]));
  s.add('a-pink', poly([[688, 158], [700, 162], [688, 166]]));
  s.windows(windowGrid(R, 570, 242, 9, 6, 9, 9, 7.2, 5, 0.55));

  // Wings, west: the Promenade des Anglais goes on, smaller with distance
  for (let wx = XL + 30; wx < 20; ) {
    const scale = Math.max(0.34, 0.55 + (wx / 1080) * 0.22);
    const w = Math.round(RW.int(70, 104) * scale);
    const h = Math.round(RW.int(62, 108) * scale);
    fronts.push([wx, w, h]);
    wx += w + Math.round(4 * scale);
  }

  let blocks = '';
  for (const [fx, fw, fh] of fronts) blocks += rect(fx, 330 - fh, fw, fh);
  s.add('n', blocks);
  for (const [fx, fw, fh] of fronts) {
    const scale = fx < 0 ? Math.max(0.34, 0.55 + (fx / 1080) * 0.22) : 0.55 + (fx / 1080) * 0.45;
    const ww = Math.max(4, 7 * scale);
    const cols = Math.max(2, Math.floor((fw - 8) / (ww * 2)));
    const rows = Math.max(2, Math.floor((fh - 10) / (ww * 2.1)));
    s.windows(windowGrid(fx < 0 ? RW : R, fx + 5, 330 - fh + 6, cols, rows, ww, ww, ww * 0.95, ww * 1.1, 0.5));
  }

  // Promenade and pebble beach
  s.add('m', rect(XL, 330, XR - XL, 7));
  s.add('n a-sand', smooth([[XL, 336], [0, 337], [400, 337], [900, 338], [1300, 340], [1600, 342], [XR, 344]], 348));

  // Palms along the Promenade des Anglais
  for (const [px, ph, lean] of [[120, 62, -4], [230, 70, 5], [350, 78, -3], [480, 86, 6], [790, 92, -6], [920, 98, 4], [1040, 90, -5]] as const) {
    s.palm(palm(R, px, 336, ph, lean));
  }
  for (let px = XL + 90; px < 40; px += RW.int(100, 150)) s.palm(palm(RW, px, 336, Math.max(34, 62 + px * 0.03), RW.range(-5, 5)));

  // The Mediterranean
  s.add('wa', rect(XL, 346, XR - XL, 54));
  s.add('n', 'M1380 370l46 0l-6 8l-34 0z');
  s.add('n', 'M1404 368l0 -40l18 38z', 'M1400 368l0 -30l-14 28z');
  s.add('sh', shimmer(R, 0, 1600, 352, 398, 56), wingShimmer(RW, 352, 398, 56));
  return s.svg();
}
