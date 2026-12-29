// Aldo Rossi's Bonnefanten Museum (1995) seen across the Maas from the west bank:
// the brick E-shaped building with its wings ending at the river and the zinc "rocket"
// dome on the cylindrical tower in the middle; the Hoge Brug footbridge on the left.
import { Sketch, rng, rect, poly, line, smooth, gable, circle, quadAt, repeat, windowGrid, tree, shimmer, wingShimmer, ridgePoints, houseRow, frontWindows, H, W, XL, XR, type Pt } from '../kit';

const G = 322; // top of the far quay, where the buildings stand
const WATER = 338; // the river surface
const CX = 800; // axis of the dome tower

/** The zinc dome: a slender bullet on the drum, with seams, the lookout ledge and a finial. */
function rocket(s: Sketch): void {
  const r = 34; // drum radius
  const drumTop = 164;
  const tip = 62;
  // Brick base of the cylinder (stone bands), then the zinc-clad drum with small square windows
  s.add('n a-brick', rect(CX - r, 226, 2 * r, G - 226));
  s.add('n a-sand', rect(CX - r, 300, 2 * r, 8), rect(CX - r, 250, 2 * r, 5));
  s.add('n deco-sky', rect(CX - r, drumTop, 2 * r, 226 - drumTop));
  s.add('l', line([[CX - r * 0.55, drumTop], [CX - r * 0.55, 226]]), line([[CX + r * 0.55, drumTop], [CX + r * 0.55, 226]]));
  s.add('n', rect(CX - r - 3, 222, 2 * r + 6, 5), rect(CX - r - 3, drumTop - 5, 2 * r + 6, 5)); // cornices
  // windows get smaller towards the top, as on the real tower
  const R = rng(3191);
  s.windows(windowGrid(R, CX - 15, 206, 3, 1, 8, 8, 3, 0, 0.6));
  s.windows(windowGrid(R, CX - 12, 190, 3, 1, 6, 6, 3, 0, 0.6));
  s.windows(windowGrid(R, CX - 9, 176, 3, 1, 4, 4, 3, 0, 0.6));
  s.windows(windowGrid(R, CX - 14, 264, 3, 1, 6, 24, 5, 0, 0.5));
  // the dome itself: a tall, pointed bullet
  const base = drumTop - 5;
  const k = base - tip;
  const dome = `M${CX - r} ${base}C${CX - r} ${base - k * 0.62} ${CX - 13} ${tip + 12} ${CX} ${tip}C${CX + 13} ${tip + 12} ${CX + r} ${base - k * 0.62} ${CX + r} ${base}Z`;
  s.add('n deco-sky', dome);
  // vertical seams of the zinc sheets, converging on the tip
  let seams = '';
  for (const t of [-0.5, 0, 0.5]) {
    const p0: Pt = [CX + t * r, base];
    const p1: Pt = [CX + t * r, base - k * 0.55];
    seams += line(Array.from({ length: 8 }, (_, i) => quadAt(p0, p1, [CX + t * 6, 92], i / 7)));
  }
  s.add('l', seams);
  // lookout ledge near the tip, with a railing, and the finial
  const ly = 88;
  s.add('n', rect(CX - 13, ly, 26, 3));
  s.add('l', line([[CX - 12, ly - 5], [CX + 12, ly - 5]]), repeat(5, CX - 12, 6, (x) => line([[x, ly], [x, ly - 5]])), line([[CX, tip], [CX, tip - 12]]));
  s.add('a-gold', circle(CX, tip - 13, 2));
}

/** A wing end of the museum: brick with stone base and band, a low zinc gable, few small windows. */
function wingEnd(s: Sketch, x: number, w: number, top: number, seed: number): void {
  const R = rng(seed);
  s.add('n a-brick', rect(x, top, w, G - top));
  s.add('n deco-sky', gable(x - 3, top, w + 6, 0, 18));
  s.add('n a-sand', rect(x, 304, w, 18), rect(x, top + 22, w, 5));
  s.windows(windowGrid(R, x + w / 2 - 33, top + 36, 4, 1, 9, 9, 10, 0, 0.5));
  s.add('wo', rect(x + w / 2 - 12, 262, 8, 42), rect(x + w / 2 + 4, 262, 8, 42)); // two tall narrow slots
}

export function bonnefanten(): string {
  const s = new Sketch();
  const R = rng(3103);
  const RW = rng(3104); // the wings use their own numbers so the composition stays the same

  // Far: Sint-Pietersberg to the south (right), low hills of the east bank
  s.add('f', smooth([[0, 282], [260, 268], [520, 282], [800, 276], [1080, 270], [1340, 256], [1600, 246]], G));
  s.add('f', smooth(ridgePoints(RW, XL, 0, 280, 10, { to: 282 }), G), smooth(ridgePoints(RW, W, XR, 238, 18, { from: 246 }), G));

  // Mid: the Céramique quarter behind the museum, modern blocks and one tall slab
  let blocks = '';
  for (let x = 60; x < 1560; ) {
    const w = R.int(60, 110);
    blocks += rect(x, G - R.int(70, 120), w, 120);
    x += w + R.int(-10, 30);
  }
  blocks += rect(1236, 150, 54, G - 150);
  for (let x = XL; x < XR; ) {
    const w = RW.int(60, 110);
    if (x < 0 || x > W) blocks += rect(x, G - RW.int(60, 110), w, 110);
    x += w + RW.int(10, 50);
  }
  s.add('m', blocks);

  // ---------------------------------------------------------------- the museum
  // Spine of the E behind, joining the three wings
  s.add('n deco-sky', poly([[476, 226], [490, 212], [1110, 212], [1124, 226]]));
  s.add('n a-brick', rect(480, 226, 640, G - 226));
  s.add('n a-sand', rect(480, 308, 640, 14), rect(480, 248, 640, 4));
  s.windows(windowGrid(R, 590, 266, 5, 1, 8, 8, 18, 0, 0.45));
  s.windows(windowGrid(R, 888, 266, 5, 1, 8, 8, 18, 0, 0.45));
  s.add('refl', rect(588, 212, 424, G - 212)); // the spine lies back, in the courtyards' shade
  // The two side wings end at the river
  wingEnd(s, 492, 96, 210, 3192);
  wingEnd(s, 1012, 96, 210, 3193);
  // The central wing ends in the cylindrical tower with the dome
  rocket(s);

  // Trees on the bank either side of the museum
  for (const [tx, r] of [[1150, 22], [1192, 26], [1236, 20], [1300, 24], [1350, 18]] as const) s.tree(tree(R, tx, G, r, 16));

  // Houses of Wyck to the north, beyond the bridge
  const wyck = houseRow(R, 150, 440, G, { w: [30, 44], h: [44, 70], roof: 'stepped' });
  s.add('n', wyck.d);
  s.windows(frontWindows(R, wyck.fronts, G, 0.5));
  // Wings: more of the east bank, houses between trees
  const houses = { w: [32, 46] as [number, number], h: [40, 68] as [number, number], roof: 'stepped' as const };
  s.town(RW, XL + 40, 120, G, houses, { trees: [14, 22] });
  s.town(RW, 1420, XR - 40, G, houses, { trees: [14, 22] });

  // ---------------------------------------------------------------- Hoge Brug
  // A bowstring footbridge with one steel arch above the deck; only its eastern half shows.
  const deck = 268;
  const arch = (x: number) => 158 + 150 * ((x + 186) / 594) ** 2; // apex mid-river at x = -186
  const archPts: Pt[] = [];
  for (let x = -760; x <= 408; x += 24) archPts.push([x, Math.min(arch(x), deck + 10)]);
  archPts.push([408, deck + 10]);
  let hangers = '';
  for (let x = -700; x <= 300; x += 80) hangers += line([[x, arch(x) + 2], [x, deck]]);
  s.add('l', hangers);
  s.add('n', rect(-780, deck, 1236, 7)); // deck
  s.add('l', line([[-780, deck - 7], [456, deck - 7]]));
  const archLine = smooth(archPts);
  s.add('n', archLine + `L${408} ${deck + 15}` + smooth([...archPts].reverse().map(([x, y]) => [x, y + 6] as Pt)).replace(/^M/, 'L') + 'Z');
  // the lift tower and stairs on the east bank
  s.add('n', rect(440, deck - 14, 24, G - deck + 14));
  s.windows(windowGrid(R, 444, deck - 8, 2, 3, 6, 12, 4, 6, 0.7));
  s.add('n', poly([[456, deck + 7], [470, deck + 7], [472, G], [458, G]]));
  // Piers in the river
  s.add('n', rect(-200, deck + 7, 12, WATER - deck - 7), rect(-772, deck + 7, 12, WATER - deck - 7));

  // ---------------------------------------------------------------- the river
  s.add('n a-sand', rect(XL, G, XR - XL, WATER - G)); // quay wall
  s.add('l', line([[XL, G + 5], [XR, G + 5]]));
  s.add('wa', rect(XL, WATER, XR - XL, H - WATER));
  // the dome and the brick front reflected in the water
  s.add('refl', rect(480, WATER, 640, 26), `M${CX - 40} ${WATER}h80l-6 52h-68Z`);
  // a river boat passing upstream
  s.add('boat', poly([[1300, 362], [1306, 372], [1430, 372], [1444, 362]]), rect(1322, 350, 92, 12));
  s.windows(windowGrid(R, 1328, 353, 8, 1, 7, 5, 4, 0, 0.8));
  s.add('sh', shimmer(R, 0, 1600, 346, 398, 44), wingShimmer(RW, 346, 398, 44));
  return s.svg();
}
