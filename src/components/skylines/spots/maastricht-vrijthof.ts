// The Vrijthof seen from the café terraces on its east side: the pale Gothic choir of
// Sint-Janskerk with its red tower behind (left), and the Romanesque east choir of
// St. Servatius (apse with dwarf gallery, red gable, two choir towers) with the
// westwork towers rising behind (right). The Spaans Gouvernement and the Hoofdwacht frame them.
import { Sketch, rng, rect, poly, line, cap, gable, archHole, pointedArch, circle, repeat, windowGrid, frontWindows, tree, houseRow, H, W, XL, XR, type Rng } from '../kit';

const G = 322; // where the buildings stand; the square runs from here to the bottom

/** Square tower of St. Servatius' choir: five storeys marked by bands, round-arched openings, tent roof. */
function choirTower(s: Sketch, R: Rng, cx: number): void {
  const w = 22;
  const top = 214;
  s.add('n', rect(cx - w / 2, top, w, G - top));
  let bands = '';
  for (let i = 1; i < 5; i++) {
    const y = G - (i * (G - top)) / 5;
    bands += line([[cx - w / 2, y], [cx + w / 2, y]]);
  }
  s.add('l', bands);
  // paired openings on the upper three storeys, a single slit below
  for (let i = 2; i < 5; i++) {
    const base = G - (i * (G - top)) / 5 - 5;
    s.windows(windowGrid(R, cx - 7, base - 12, 2, 1, 5, 12, 4, 0, 0.35, 'arch'));
  }
  s.add('wo', archHole(cx - 2, G - 34, 4, 14));
  s.add('n', cap(cx, top, w + 4, 32));
  s.add('a-gold', circle(cx, top - 33, 1.8));
}

/** One tower of the westwork: stone stage, wooden belfry with four gables, octagonal spire. */
function westworkTower(s: Sketch, R: Rng, cx: number, body: number): void {
  const w = 32;
  const stone = body - 34;
  s.add('n', rect(cx - w / 2, stone, w, G - stone));
  s.windows(windowGrid(R, cx - 10, stone + 6, 2, 1, 8, 18, 4, 0, 0.3, 'arch'));
  // belfry: square wooden stage, a gable on each face, the spire rising between them
  const bw = 26;
  const belfry = stone - 12;
  s.add('n', cap(cx, belfry + 6, 18, 48));
  s.add('n', rect(cx - bw / 2, belfry, bw, 12));
  s.add('n', poly([[cx - bw / 2, belfry], [cx - bw / 2 + 3, belfry - 4], [cx - bw / 2 + 3, belfry]]), poly([[cx + bw / 2, belfry], [cx + bw / 2 - 3, belfry - 4], [cx + bw / 2 - 3, belfry]]));
  s.add('n', cap(cx, belfry, bw - 6, 14));
  s.add('wo', archHole(cx - 2.5, belfry - 2, 5, 7));
  s.add('a-gold', circle(cx, belfry + 6 - 49, 2));
  s.add('l', line([[cx, belfry - 43], [cx, belfry - 54]]), line([[cx - 3, belfry - 50.5], [cx + 3, belfry - 50.5]]));
}

/** Café terrace parasol over a round table with two chairs (stands on `base`). */
function parasol(x: number, base: number, w: number): { canopy: string; frame: string } {
  const top = base - w * 0.8;
  const canopy = poly([[x - w / 2, top + 12], [x - w / 2 + 8, top + 3], [x, top], [x + w / 2 - 8, top + 3], [x + w / 2, top + 12]]) + rect(x - w / 2, top + 12, w, 5);
  const ty = base - 16;
  let frame = line([[x, top], [x, base]]) + line([[x - 13, ty], [x + 13, ty]]) + line([[x - 4, base], [x + 4, base]]);
  for (const side of [-1, 1]) {
    const c = x + side * 24; // chair: back post, seat, front leg
    frame += line([[c + side * 6, base - 28], [c + side * 6, base], [c + side * 6, base - 13], [c - side * 6, base - 13], [c - side * 6, base]]);
  }
  return { canopy, frame };
}

export function vrijthof(): string {
  const s = new Sketch();
  const R = rng(3101);
  const RW = rng(3102); // the wings use their own numbers so the composition stays the same

  // Mid: rooftops of the old town behind the square
  let roofs = '';
  for (let x = XL; x < XR; ) {
    const w = RW.int(28, 44);
    roofs += gable(x, G, w, RW.int(40, 64), RW.int(12, 20));
    x += w + RW.int(4, 14);
  }
  s.add('m', roofs);

  // ---------------------------------------------------------------- St. Servatius
  const SX = 880; // axis of the choir
  // Westwork behind: a closed block between two towers, saddle roof in the middle
  const WWB = 214;
  s.add('n', rect(SX - 76, WWB, 152, G - WWB));
  s.add('n', poly([[SX - 60, WWB], [SX - 50, WWB - 20], [SX + 50, WWB - 20], [SX + 60, WWB]]));
  westworkTower(s, R, SX - 60, WWB);
  westworkTower(s, R, SX + 60, WWB);
  // Transept and nave: the raised Gothic transept seen from the east, its roof running north–south
  s.add('n', rect(SX - 94, 240, 188, G - 240));
  s.add('n', poly([[SX - 98, 240], [SX - 78, 214], [SX + 78, 214], [SX + 98, 240]]));
  s.add('n', gable(SX - 40, 214, 80, 0, 26)); // nave roof end above the crossing
  s.add('wo', pointedArch(SX - 84, 300, 14, 44), pointedArch(SX + 70, 300, 14, 44));
  s.add('l', line([[SX - 77, 256], [SX - 77, 300]]), line([[SX + 77, 256], [SX + 77, 300]]));
  // Low Gothic chapels along the south side, towards Sint-Janskerk
  s.add('n', rect(SX - 150, 272, 56, G - 272), poly([[SX - 152, 272], [SX - 146, 262], [SX - 96, 262], [SX - 94, 272]]));
  s.windows(windowGrid(R, SX - 142, 282, 2, 1, 12, 26, 16, 0, 0.5, 'arch'));
  // Choir bay with the pointed red sandstone gable above the apse
  s.add('n', rect(SX - 32, 238, 64, G - 238));
  s.add('n a-brick', poly([[SX - 32, 244], [SX, 194], [SX + 32, 244]]));
  s.add('wo', archHole(SX - 5, 232, 10, 16));
  // Apse: two zones of blind arches, then the dwarf gallery under the eaves
  const AW = 60;
  const ax = SX - AW / 2;
  s.add('n', rect(ax, 262, AW, G - 262));
  s.add('n', poly([[ax - 2, 262], [SX - 18, 246], [SX + 18, 246], [ax + AW + 2, 262]])); // half-cone roof
  s.add('l', repeat(5, ax + 3, 11.5, (x) => archHole(x, 318, 8.5, 22)), line([[ax, 292], [ax + AW, 292]]), line([[ax, 278], [ax + AW, 278]]));
  s.windows(windowGrid(R, ax + 7, 280, 3, 1, 6, 10, 15, 0, 0.6, 'arch'));
  s.add('wo', repeat(9, ax + 3, 6.2, (x) => archHole(x, 276, 4, 11)));
  // the two slender choir towers flanking the apse
  choirTower(s, R, SX - 42);
  choirTower(s, R, SX + 42);
  // Remains of the Koningskapel north of the choir: a low wall with a blind Gothic window
  s.add('n', rect(SX + 53, 286, 46, G - 286));
  s.add('l', pointedArch(SX + 66, 316, 20, 26));

  // ---------------------------------------------------------------- Sint-Janskerk
  const JX = 700;
  // Red tower (79 m) behind the church: square shaft to the first gallery, belfry stage,
  // slender octagonal lantern, crown of pinnacles and spire.
  s.add('n a-brick', rect(JX - 18, 178, 36, G - 178));
  s.add('n a-brick', poly([[JX - 22, G], [JX - 22, 232], [JX - 18, 226], [JX - 18, G]]), poly([[JX + 22, G], [JX + 22, 232], [JX + 18, 226], [JX + 18, G]]));
  s.add('wo', pointedArch(JX - 4, 222, 8, 22));
  s.add('n', rect(JX - 22, 174, 44, 5)); // first gallery
  s.add('n', cap(JX - 20, 174, 5, 9), cap(JX + 20, 174, 5, 9));
  s.add('n a-brick', rect(JX - 15, 138, 30, 36));
  s.add('wo', pointedArch(JX - 10, 170, 7, 26), pointedArch(JX + 3, 170, 7, 26));
  s.add('n', rect(JX - 17, 134, 34, 4)); // second gallery
  s.add('n a-brick', rect(JX - 11, 104, 22, 30)); // octagonal lantern
  s.add('l', line([[JX - 5, 104], [JX - 5, 134]]), line([[JX + 5, 104], [JX + 5, 134]]));
  s.add('wo', pointedArch(JX - 2, 128, 4, 18));
  s.add('n', cap(JX - 15, 134, 5, 16), cap(JX + 15, 134, 5, 16)); // corner pinnacles
  s.add('n', rect(JX - 12, 100, 24, 4), cap(JX - 11, 100, 4, 8), cap(JX + 11, 100, 4, 8));
  s.add('n', cap(JX, 100, 18, 38));
  s.add('l', line([[JX, 62], [JX, 54]]));
  // Nave behind the choir
  s.add('n a-sand', gable(JX - 32, G, 64, 62, 38));
  // Polygonal choir facing the square: three faces, tall pointed windows, buttresses
  s.add('n a-sand', rect(JX - 22, 262, 44, G - 262), poly([[JX - 23, 262], [JX, 228], [JX + 23, 262]]));
  s.add('l', line([[JX - 13, 262], [JX - 13, G]]), line([[JX + 13, 262], [JX + 13, G]]));
  s.windows(windowGrid(R, JX - 6, 268, 1, 1, 12, 40, 0, 0, 0.6, 'arch'));
  s.add('wo', pointedArch(JX - 20, 310, 5, 38), pointedArch(JX + 15, 310, 5, 38));
  s.add('n a-sand', poly([[JX - 15, G], [JX - 15, 280], [JX - 11, 274], [JX - 11, G]]), poly([[JX + 15, G], [JX + 15, 280], [JX + 11, 274], [JX + 11, G]]));

  // ---------------------------------------------------------------- around the square
  // Spaans Gouvernement on the south side: the red front with its ground-floor arcade
  s.add('n a-brick', rect(500, 248, 132, G - 248));
  s.add('n', poly([[496, 248], [512, 226], [620, 226], [636, 248]]));
  s.add('wo', repeat(5, 508, 25, (x) => archHole(x, G, 16, 30)));
  s.windows(windowGrid(R, 510, 256, 5, 1, 9, 16, 16, 0, 0.5));
  s.add('n', rect(632, 270, 36, G - 270), poly([[630, 270], [650, 258], [670, 270]])); // low house beside St Jan
  s.windows(windowGrid(R, 640, 280, 2, 2, 7, 10, 6, 8, 0.5));

  // Hoofdwacht (main guard, 18th c.) with its columned porch, north of the basilica
  s.add('n', rect(990, 258, 128, G - 258), poly([[986, 258], [1000, 240], [1104, 240], [1122, 258]]));
  s.windows(windowGrid(R, 998, 266, 6, 1, 10, 14, 10, 0, 0.5));
  s.add('n', rect(1018, 284, 72, 6), poly([[1016, 284], [1054, 268], [1092, 284]]));
  s.add('l', repeat(4, 1024, 20, (x) => line([[x, 290], [x, G]])));

  // Houses on both sides of the square, with trees in front
  const left = houseRow(R, 90, 496, G, { w: [36, 52], h: [62, 86], roof: 'stepped' });
  const right = houseRow(R, 1122, 1530, G, { w: [36, 52], h: [58, 84] });
  s.add('n', left.d, right.d);
  s.windows(frontWindows(R, [...left.fronts, ...right.fronts], G, 0.5));
  for (const [tx, r] of [[330, 30], [392, 34], [452, 28], [1150, 30], [1210, 34], [1268, 30], [1330, 26]] as const) s.tree(tree(R, tx, G, r, 18));

  // Wings: the old town continues, houses between trees
  const town = { w: [34, 50] as [number, number], h: [52, 82] as [number, number], roof: 'stepped' as const };
  s.town(RW, XL + 30, 70, G, town, { trees: [16, 24] });
  s.town(RW, 1560, XR - 30, G, town, { trees: [16, 24] });

  // ---------------------------------------------------------------- the square
  s.add('n a-sand', rect(XL, G, XR - XL, H - G));
  // kerb, and a few long paving joints running towards the churches
  let paving = line([[XL, G + 8], [XR, G + 8]]);
  for (const x of [380, 640, 960, 1220]) paving += line([[800 + (x - 800) * 0.35, G + 8], [x, 400]]);
  s.add('l', paving);

  // Lanterns on the square
  let posts = '';
  let lamps = '';
  for (const lx of [560, 1060, -420, 2140]) {
    posts += line([[lx, G + 20], [lx, G - 30]]) + line([[lx - 4, G - 28], [lx + 4, G - 28]]);
    lamps += circle(lx, G - 33, 3.4);
  }
  s.add('l', posts).add('lamp', lamps);

  // Café terraces in the foreground, kept clear of the churches
  let frames = '';
  const canopies: string[] = ['', ''];
  let k = 0;
  for (const [x0, x1] of [[90, 500], [1110, 1520], [XL + 80, -60], [1660, XR - 80]] as const) {
    const rand = x0 >= 0 && x0 < W ? R : RW;
    for (let x = x0 + 30; x < x1; x += rand.int(100, 130)) {
      const p = parasol(x, rand.int(388, 396), rand.int(68, 80));
      frames += p.frame;
      canopies[k++ % 3 === 1 ? 1 : 0] += p.canopy;
    }
  }
  s.add('l', frames).add('n a-roof', canopies[0]).add('n', canopies[1]);
  return s.svg();
}
