// The Riva in Split: the palm-lined promenade with its white café umbrellas,
// the palace front and St Domnius's bell tower in the middle distance, the
// pine-covered Marjan hill to the west, Mosor behind, a ferry and a sailing boat.
import { Sketch, rng, rect, poly, line, cap, circle, smooth, archHole, windowGrid, frontWindows, palm, shimmer, wingShimmer, heightAt, ridgePoints, W, XL, XR, type Pt, type Rng, type Front } from '../kit';

const RIVA = 318; // building line of the Riva
const QUAY = 336; // edge of the promenade
const SEA = 334;

/** Aleppo / umbrella pine: a short leaning trunk under a wide, flat-topped crown. */
function pine(rand: Rng, cx: number, base: number, r: number): { crown: string; trunk: string } {
  const cy = base - r * 1.15;
  const top: Pt[] = [];
  const n = 5;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = cx - r * 1.35 + t * r * 2.7;
    const bulge = Math.sin(t * Math.PI) * r * 0.62 * rand.range(0.8, 1.1);
    top.push([x, cy - bulge]);
  }
  const crown = `${smooth(top)}Q${cx} ${cy + r * 0.42} ${top[0][0]} ${top[0][1]}Z`;
  const lean = rand.range(-r * 0.35, r * 0.35);
  return { crown, trunk: line([[cx, base], [cx + lean, cy + r * 0.1]]) };
}

/** A row of plain town fronts with terracotta roofs and windows. */
function fronts(s: Sketch, rand: Rng, x0: number, x1: number, h: [number, number], cls = 'n'): void {
  const fs: Front[] = [];
  for (let x = x0; x < x1; ) {
    const w = Math.min(rand.int(30, 52), x1 - x);
    if (w < 20) break;
    fs.push([x, w, rand.int(h[0], h[1])]);
    x += w + rand.int(0, 3);
  }
  s.add(cls, fs.map(([x, w, fh]) => rect(x, RIVA - fh, w, fh)).join(''));
  s.add('n a-roof', fs.map(([x, w, fh]) => poly([[x - 1.5, RIVA - fh], [x + w / 2, RIVA - fh - rand.int(5, 8)], [x + w + 1.5, RIVA - fh]])).join(''));
  s.windows(frontWindows(rand, fs, RIVA, 0.5, [5, 7]));
}

export function marjan(): string {
  const s = new Sketch();
  const R = rng(3511);
  const RW = rng(3512); // the wings use their own numbers so the composition stays the same

  // Far: Mosor and Kozjak behind the city; the island of Šolta on the western horizon
  const mosor = smooth([[260, 270], [420, 252], [600, 236], [780, 220], [940, 206], [1080, 214], [1220, 196], [1380, 210], [1500, 202], [1600, 210]], SEA);
  s.add('f', mosor, smooth(ridgePoints(RW, W, XR, 208, 16, { from: 210 }), SEA));
  s.add('f', smooth([[XL, 330], [-1020, 316], [-930, 308], [-850, 314], [-780, 326], [-740, SEA]], SEA));

  // Marjan: the wooded hill west of the old town, its summit with a flagpole
  const hill: Pt[] = [[-780, SEA], [-640, 304], [-470, 258], [-300, 214], [-120, 180], [40, 158], [130, 150], [240, 156], [360, 182], [460, 220], [540, 258], [620, 294], [690, 326], [720, SEA]];
  s.add('m', smooth(hill, SEA + 2));
  s.add('l', line([[134, 151], [134, 124]]));
  s.add('n a-bridge', poly([[134, 124], [148, 128], [134, 132]]));

  // The pine forest that covers the hill: one bumpy canopy, crown outlines inside it,
  // and a few umbrella pines standing clear on the skyline
  const canopy: Pt[] = [];
  for (let x = -770, i = 0; x <= 712; x += 24, i++) {
    const g = x < 0 ? RW : R;
    canopy.push([x, heightAt(hill, x) - (i % 2 ? g.range(10, 15) : g.range(1, 5))]);
  }
  s.add('tr', smooth(canopy, SEA));
  let crowns = '';
  for (let i = 0; i < 60; i++) {
    const g = i < 26 ? RW : R;
    const x = i < 26 ? g.range(-700, -20) : g.range(0, 640);
    const y = g.range(heightAt(hill, x) + 14, SEA - 8);
    const r = g.range(6, 10);
    crowns += `M${(x - r).toFixed(1)} ${y.toFixed(1)}q${r} ${(-r * 1.1).toFixed(1)} ${(2 * r).toFixed(1)} 0`;
  }
  s.add('l', crowns);
  for (const x of [-560, -330, -180, 10, 70, 190, 300, 420]) {
    const g = x < 0 ? RW : R;
    s.tree(pine(g, x, heightAt(hill, x) - 2, g.range(10, 13)));
  }
  // St Nicholas, the little church on the slope, with its bell-gable
  s.add('n', rect(404, 236, 26, 14), poly([[402, 236], [417, 228], [432, 236]]), rect(414, 220, 6, 9), cap(417, 220, 8, 5));

  // Veli Varoš: small houses stepping up the foot of the hill
  let varos = '';
  let varosRoofs = '';
  for (let x = 520; x < 760; ) {
    const w = R.int(16, 24);
    const base = Math.min(RIVA, heightAt(hill, x + w / 2) + 30);
    const h = R.int(14, 22);
    varos += rect(x, base - h, w, h);
    varosRoofs += poly([[x - 1, base - h], [x + w / 2, base - h - 5], [x + w + 1, base - h]]);
    x += w + R.int(1, 5);
  }
  s.add('n', varos);
  s.add('n a-roof', varosRoofs);

  // The Franciscan monastery at the west end of the Riva, with its small bell tower
  s.add('n', rect(726, 286, 54, 32), poly([[724, 286], [753, 274], [782, 286]]), rect(784, 256, 12, 62), cap(790, 256, 14, 12));
  s.add('wo', archHole(746, RIVA, 14, 20), archHole(786, 270, 4, 8));

  // Town east of the palace, and the Riva running on into the right wing
  fronts(s, R, 800, 840, [34, 44]);
  fronts(s, R, 1276, W, [34, 56]);
  fronts(s, RW, W, XR, [30, 60]);

  // Roofs inside the palace and the bell tower of St Domnius rising above them
  let roofs = '';
  for (let x = 846; x < 1268; ) {
    const w = R.int(22, 36);
    roofs += poly([[x, 268], [x, 268 - R.int(6, 16)], [x + w / 2, 268 - R.int(18, 24)], [x + w, 268 - R.int(6, 16)], [x + w, 268]]);
    x += w + R.int(0, 4);
  }
  s.add('n a-roof', roofs);
  const TX = 930;
  s.add('n glow', rect(TX - 11, 234, 22, 34), rect(TX - 10, 210, 20, 24), rect(TX - 9, 190, 18, 20), rect(TX - 7, 178, 14, 12), cap(TX, 178, 16, 16));
  s.add('l', line([[TX, 162], [TX, 155]]), line([[TX - 2.5, 158], [TX + 2.5, 158]]));
  s.windows({ on: '', off: [242, 216, 195].map((y, i) => archHole(TX - 7 + i * 0.5, y + 16, 5, 13) + archHole(TX + 2 - i * 0.5, y + 16, 5, 13)).join('') + archHole(TX - 2, 188, 4, 8) });

  // The south front of Diocletian's Palace with the arcaded gallery along its top
  s.add('n', rect(842, 266, 430, RIVA - 266));
  s.add('wo', Array.from({ length: 34 }, (_, i) => archHole(852 + i * 12.4, 284, 6, 11)).join(''));
  s.add('l', line([[842, 288], [1272, 288]]));
  s.windows(windowGrid(R, 856, 296, 22, 1, 7, 8, 12.2, 0, 0.5));

  // The sea, then the white stone promenade over it
  s.add('wa', rect(XL, SEA, XR - XL, 400 - SEA));
  s.add('n a-sand', rect(700, RIVA, XR - 700, QUAY - RIVA));
  s.add('l', line([[700, QUAY - 4], [XR, QUAY - 4]]));

  // Café terraces under rows of square white umbrellas
  let shades = '';
  let poles = '';
  for (let x = 806; x < 2200; x += 42) {
    if (x > 1270 && x < 1300) continue;
    shades += poly([[x, 300], [x + 19, 291], [x + 38, 300], [x + 38, 304], [x, 304]]);
    poles += line([[x + 19, 304], [x + 19, RIVA]]);
  }
  s.add('l', poles);
  s.add('n', shades);

  // Street lamps and the row of palms along the water
  let posts = '';
  let lamps = '';
  for (let x = 705; x < 2600; x += 110) {
    posts += line([[x, QUAY - 4], [x, 300]]);
    lamps += circle(x, 298, 3);
  }
  s.add('l', posts);
  s.add('lamp', lamps);
  for (const px of [650, 760, 862, 1000, 1110, 1220, 1330, 1440, 1550]) s.palm(palm(R, px, QUAY - 2, R.range(84, 94), R.range(-5, 5)));
  for (let px = 1660; px < 2650; px += RW.int(130, 170)) s.palm(palm(RW, px, QUAY - 2, RW.range(80, 92), RW.range(-5, 5)));

  // A Jadrolinija-style car ferry heading out, its wake behind it
  const FY = 374; // waterline
  s.add('refl', poly([[1160, FY], [1452, FY], [1440, 396], [1176, 396]]));
  s.add('foam', line([[1456, 372], [1540, 368]]), line([[1460, 377], [1580, 380]]), line([[1500, 374], [1600, 374]]));
  s.add('n', poly([[1146, 352], [1460, 352], [1456, FY], [1172, FY]]));
  s.add('boat', poly([[1160, 366], [1458, 366], [1456, FY], [1172, FY]]));
  s.add('n', rect(1196, 336, 244, 16), rect(1232, 322, 180, 14), rect(1240, 312, 52, 10));
  s.add('n', rect(1352, 300, 22, 22));
  s.add('n a-bridge', rect(1352, 304, 22, 5));
  s.windows(windowGrid(R, 1204, 341, 22, 1, 7, 6, 3.8, 0, 0.6));
  s.windows(windowGrid(R, 1240, 326, 16, 1, 7, 6, 3.6, 0, 0.6));
  s.windows({ on: '', off: rect(1246, 315, 40, 4) });

  // A sailing boat off Marjan, and a little fishing boat
  s.add('refl', poly([[364, 380], [420, 380], [414, 392], [370, 392]]));
  s.add('n', poly([[360, 370], [424, 370], [416, 380], [368, 380]]));
  s.add('n', poly([[394, 368], [394, 300], [422, 366]]), poly([[389, 368], [389, 316], [364, 366]]));
  s.add('n', poly([[2196, 366], [2240, 366], [2234, 373], [2202, 373]]), poly([[2220, 364], [2220, 318], [2238, 362]]), poly([[2216, 364], [2216, 330], [2200, 362]]));
  s.add('boat', poly([[560, 352], [596, 352], [592, 359], [565, 359]]));
  s.add('n', rect(570, 344, 12, 8));

  s.add('sh', shimmer(R, 0, 1600, 342, 398, 64), wingShimmer(RW, 342, 398, 64));
  return s.svg();
}
