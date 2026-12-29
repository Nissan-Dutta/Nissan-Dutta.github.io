// The Lincoln Memorial seen down the Reflecting Pool: the Doric temple with its
// twelve front columns, frieze and recessed attic, the statue glowing inside,
// the terrace stairs, elms on both sides and the temple mirrored in the water.
import { Sketch, rng, rect, poly, line, circle, tree, shimmer, ridgePoints, smooth, XL, XR } from '../kit';

const BASE = 318; // foot of the grassy mound the memorial stands on
const S = 250; // top of the stylobate
const CX = 800;
const COLS = 12;
const COL_X0 = 588;
const COL_STEP = (1012 - 588) / (COLS - 1);
const WATER = 332; // far edge of the pool

export function lincoln(): string {
  const s = new Sketch();
  const R = rng(3601);
  const RW = rng(3602); // the wings use their own numbers so the composition stays the same

  // Far: the tree line of the Potomac shore behind the memorial
  s.add('f', smooth(ridgePoints(RW, XL, XR, 292, 8, {}, 90), BASE + 4));
  // The grassy mound and the terrace wall
  s.add('m', poly([[300, BASE + 2], [456, 298], [1144, 298], [1300, BASE + 2]]));

  // Terrace with the double flight of stairs and the two flanking blocks
  s.add('n glow', rect(456, 262, 688, 36));
  s.add('l', line([[456, 268], [1144, 268]]));
  s.add('n glow', poly([[652, 262], [948, 262], [960, 290], [640, 290]]), rect(632, 290, 336, 6), poly([[632, 296], [968, 296], [984, BASE], [616, BASE]]));
  let steps = '';
  for (let y = 266; y < 290; y += 4) steps += line([[652 - (y - 262) * 0.43, y], [948 + (y - 262) * 0.43, y]]);
  for (let y = 300; y < BASE; y += 4) steps += line([[632 - (y - 296) * 0.73, y], [968 + (y - 296) * 0.73, y]]);
  s.add('l', steps);
  s.add('n glow', rect(586, 282, 34, BASE - 282), rect(980, 282, 34, BASE - 282));
  // braziers (tripods) on the flanking blocks
  s.add('l', line([[597, 282], [593, 268]]), line([[609, 282], [613, 268]]), line([[991, 282], [987, 268]]), line([[1003, 282], [1007, 268]]));
  s.add('n glow', 'M589 268h22l-4 -6h-14z', 'M983 268h22l-4 -6h-14z');

  // Stylobate: three broad steps under the colonnade
  s.add('n glow', rect(560, 258, 480, 4), rect(564, 254, 472, 4), rect(568, S, 464, 4));

  // Shade behind the colonnade, the lit chamber in the middle bay and Lincoln seated inside
  s.add('wo', rect(578, 141, 444, S - 141));
  const mid = COL_X0 + COL_STEP * 5.5;
  s.windows({ on: rect(mid - 10, 156, 20, S - 156), off: '' });
  s.add('n glow', rect(mid - 7, 238, 14, 12), poly([[mid - 6, 238], [mid - 6, 226], [mid - 3, 221], [mid + 3, 221], [mid + 6, 226], [mid + 6, 238]]), circle(mid, 217, 3));

  // Twelve tapered Doric columns, lightly fluted
  let shafts = '';
  let flutes = '';
  let caps = '';
  for (let i = 0; i < COLS; i++) {
    const x = COL_X0 + i * COL_STEP;
    shafts += poly([[x - 9, S], [x - 7.5, 152], [x + 7.5, 152], [x + 9, S]]);
    flutes += line([[x - 3, S - 2], [x - 2.5, 154]]) + line([[x + 3, S - 2], [x + 2.5, 154]]);
    caps += poly([[x - 8, 152], [x - 11, 146], [x + 11, 146], [x + 8, 152]]) + rect(x - 12, 141, 24, 5);
  }
  s.add('n glow', shafts);
  s.add('l', flutes);
  s.add('n glow', caps);

  // Entablature: architrave, frieze with a wreath over each column, projecting cornice
  s.add('n glow', rect(574, 130, 452, 11), rect(574, 116, 452, 14), rect(566, 108, 468, 8));
  let wreaths = '';
  for (let i = 0; i < COLS; i++) wreaths += circle(COL_X0 + i * COL_STEP, 123, 3.6);
  s.add('l', wreaths);

  // The attic, set back, with festoons and a coping
  s.add('n glow', rect(604, 72, 392, 36), rect(598, 66, 404, 6));
  let swags = '';
  for (let x = 614; x < 980; x += 30.5) swags += `M${x.toFixed(1)} 86q15.2 12 30.5 0`;
  s.add('l', swags, line([[604, 100], [996, 100]]));

  // Lawns, the stone coping of the pool and the water, narrowing into the distance
  s.add('m', rect(XL, BASE, XR - XL, 400 - BASE));
  s.add('n a-sand', poly([[548, WATER - 2], [1052, WATER - 2], [1460, 400], [140, 400]]));
  s.add('wa', poly([[558, WATER], [1042, WATER], [1424, 400], [176, 400]]));

  // The memorial mirrored in the pool, squeezed by the low angle
  const k = 0.24;
  const m = (y: number) => WATER + (WATER - y) * k;
  s.add(
    'refl',
    poly([
      [616, m(BASE)], [632, m(296)], [640, m(290)], [652, m(262)], [560, m(262)], [560, m(S)], [566, m(116)], [598, m(108)], [598, m(66)],
      [1002, m(66)], [1002, m(108)], [1034, m(116)], [1040, m(S)], [1040, m(262)], [948, m(262)], [960, m(290)], [968, m(296)], [984, m(BASE)],
    ]),
  );
  s.add('sh', shimmer(R, 360, 1240, WATER + 6, 398, 30));

  // Elms along both sides of the pool: a deep mass of crowns behind, a row of
  // trees in front of it, all growing larger as they come closer
  const along = (x: number) => Math.min(1, Math.abs(x - CX) / 1900 - 0.13); // 0 by the memorial, 1 far out in the wings
  const rowBase = (x: number) => BASE + 8 + along(x) * 78;
  for (const side of [-1, 1] as const) {
    const g = side < 0 ? R : RW;
    const top: [number, number][] = [];
    for (let i = 0, d = 252; d < 1960; i++, d += 22 + d * 0.025) {
      const x = CX + side * d;
      top.push([x, 296 - along(x) * 120 - (i % 2 ? g.range(6, 16) * (1 + along(x)) : g.range(0, 4))]);
    }
    const last = top[top.length - 1][0];
    s.add('tr', `${smooth(top)}L${last} ${rowBase(last) - 10}L${CX + side * 252} ${rowBase(CX + side * 252) - 10}Z`);
  }
  const front: [number, number][] = [];
  for (let d = 262; d < 1980; d += 34 + d * 0.06) front.push([CX - d, CX + d]);
  for (const pair of front) {
    for (const x of pair) {
      const g = x < CX ? R : RW;
      const t = along(x);
      s.tree(tree(g, x + g.range(-5, 5), rowBase(x), 15 + t * 34 + g.range(-2, 2), 9 + t * 16));
    }
  }
  return s.svg();
}
