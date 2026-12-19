// The U.S. Capitol from the east: the cast-iron dome on its colonnaded drum,
// the lantern and the Statue of Freedom, the pedimented central portico and the
// Senate and House wings with their own porticos; lawn, walks and trees in front.
import { Sketch, rng, rect, poly, line, dome, circle, tree, windowGrid, smooth, ridgePoints, repeat, XL, XR, W, type Rng } from '../kit';

const G = 322; // ground line
const CX = 800;

/** Pedimented portico: steps, a row of columns, entablature and pediment. */
function portico(s: Sketch, cx: number, w: number, cols: number, top: number, floor: number, apex: number, stepsOut: number): void {
  const x0 = cx - w / 2;
  // steps down to the ground, widening as they go
  s.add('n glow', poly([[x0 - 4, floor], [x0 + w + 4, floor], [x0 + w + 4 + stepsOut, G], [x0 - 4 - stepsOut, G]]));
  let treads = '';
  for (let y = floor + 4; y < G; y += 4) {
    const t = (y - floor) / (G - floor);
    treads += line([[x0 - 4 - stepsOut * t, y], [x0 + w + 4 + stepsOut * t, y]]);
  }
  s.add('l', treads);
  // shade behind the columns
  s.add('wo', rect(x0 + 2, top + 10, w - 4, floor - top - 10));
  const step = (w - 10) / (cols - 1);
  let shafts = '';
  let caps = '';
  for (let i = 0; i < cols; i++) {
    const x = x0 + 5 + i * step;
    shafts += rect(x - 2.6, top + 13, 5.2, floor - top - 13);
    caps += rect(x - 4, top + 10, 8, 3);
  }
  s.add('n glow', shafts, caps);
  // entablature and pediment
  s.add('n glow', rect(x0 - 3, top, w + 6, 10), poly([[x0 - 6, top], [cx, apex], [x0 + w + 6, top]]), poly([[x0 + 6, top - 2], [cx, apex + 6], [x0 + w - 6, top - 2]]));
}

/** A block of the building: wall, cornice, balustrade, windows and pilasters. */
function block(s: Sketch, rand: Rng, x0: number, x1: number, top: number): void {
  s.add('n glow', rect(x0, top, x1 - x0, G - top), rect(x0 - 2, top - 4, x1 - x0 + 4, 4), rect(x0 + 2, top - 10, x1 - x0 - 4, 6));
  s.add('l', line([[x0, G - 24], [x1, G - 24]]), repeat(Math.floor((x1 - x0) / 6), x0 + 4, 6, (x) => line([[x, top - 9], [x, top - 5]])));
  const cols = Math.floor((x1 - x0 - 8) / 16);
  const gx = (x1 - x0 - 8 - cols * 7) / Math.max(1, cols - 1);
  s.windows(windowGrid(rand, x0 + 4, G - 18, cols, 1, 7, 9, gx, 0, 0.4));
  s.windows(windowGrid(rand, x0 + 4, top + 10, cols, 2, 7, 12, gx, 8, 0.45));
}

export function capitol(): string {
  const s = new Sketch();
  const R = rng(3611);
  const RW = rng(3612); // the wings use their own numbers so the composition stays the same

  // Far: the trees of Capitol Hill behind the building
  s.add('f', smooth(ridgePoints(RW, XL, XR, 286, 10, {}, 80), G));

  // Wings of the view: the Russell Senate Office Building and the Library of Congress
  s.add('n', rect(-860, 250, 520, 72), rect(-864, 244, 528, 6));
  s.add('l', repeat(30, -846, 17, (x) => line([[x, 256], [x, 300]])), line([[-860, 300], [-340, 300]]));
  s.windows(windowGrid(RW, -850, 306, 26, 1, 8, 10, 11.6, 0, 0.4));
  s.add('n', rect(1980, 260, 440, 62), rect(2120, 226, 160, 34), rect(2170, 194, 60, 32));
  s.add('n a-green', dome(2200, 194, 34, 34));
  s.add('a-gold', poly([[2196, 160], [2200, 146], [2204, 160]]));
  s.windows(windowGrid(RW, 1992, 272, 22, 2, 8, 12, 11.7, 12, 0.4));
  s.windows(windowGrid(RW, 2130, 236, 8, 1, 8, 14, 10, 0, 0.5, 'arch'));

  // --- The dome (drawn first so the central block sits in front of its base) ---
  // podium and the peristyle of 36 columns round the lower drum
  s.add('n glow', rect(720, 232, 160, 12), rect(730, 190, 140, 42));
  s.add('l', repeat(17, 734, 8.25, (x) => line([[x, 193], [x, 231]])));
  s.add('n glow', rect(726, 184, 148, 6), rect(730, 180, 140, 4));
  // attic drum with its windows
  s.add('n glow', rect(742, 164, 116, 16), rect(738, 161, 124, 4));
  s.windows(windowGrid(R, 748, 167, 13, 1, 4, 9, 4.33, 0, 0.5));
  // the cast-iron dome, its ribs and a ring of small windows
  const DB = 161; // base of the dome shell
  const DR = 52;
  const DH = 56;
  s.add('n glow', dome(CX, DB, DR, DH));
  const meridian = (phi: number, t0 = 0, t1 = 0.93): [number, number][] =>
    Array.from({ length: 7 }, (_, i) => {
      const th = (Math.PI / 2) * (t0 + ((t1 - t0) * i) / 6);
      return [CX + DR * Math.sin(phi) * Math.cos(th), DB - DH * Math.sin(th)] as [number, number];
    });
  s.add('l', [-1.05, -0.62, -0.22, 0.22, 0.62, 1.05].map((phi) => line(meridian(phi))).join(''), line(meridian(-1.3, 0.36, 0.36).concat(meridian(1.3, 0.36, 0.36))));
  let dots = '';
  for (const [phi, row] of [[-0.84, 0.16], [-0.42, 0.16], [0, 0.16], [0.42, 0.16], [0.84, 0.16], [-0.42, 0.56], [0, 0.56], [0.42, 0.56]] as const) {
    const [x, y] = meridian(phi, row, row)[0];
    dots += rect(x - 2 * Math.cos(phi), y - 7, 4 * Math.cos(phi), 7);
  }
  s.windows({ on: '', off: dots });
  // lantern with its ring of columns, the little cap and the Statue of Freedom
  s.add('n glow', rect(786, 104, 28, 4), rect(789, 91, 22, 13), rect(787, 88, 26, 3), dome(CX, 88, 11, 8));
  s.add('l', repeat(5, 792, 4, (x) => line([[x, 93], [x, 103]])));
  s.add('a-gold', circle(CX, 80, 2.6), poly([[796.8, 79], [797.8, 70], [798.8, 66], [799.2, 63], [800, 60], [800.8, 63], [801.2, 66], [802.2, 70], [803.2, 79]]));

  // --- The building ---
  block(s, R, 460, 604, 254); // Senate wing (north)
  block(s, R, 996, 1140, 254); // House wing (south)
  block(s, R, 604, 646, 262); // connecting corridors
  block(s, R, 954, 996, 262);
  block(s, R, 646, 954, 250); // the old central building
  portico(s, 532, 86, 8, 264, 296, 242, 6);
  portico(s, 1068, 86, 8, 264, 296, 242, 6);
  portico(s, CX, 150, 10, 256, 298, 226, 16);

  // --- Lawn, walks and trees in front ---
  s.add('m', rect(XL, G, XR - XL, 400 - G));
  s.add('n a-sand', poly([[700, G], [900, G], [1010, 400], [590, 400]]), poly([[XL, 352], [XR, 352], [XR, 362], [XL, 362]]));
  let posts = '';
  let lamps = '';
  for (const x of [648, 952]) {
    posts += line([[x, 348], [x, 318]]);
    lamps += circle(x, 316, 3.2);
  }
  s.add('l', posts);
  s.add('lamp', lamps);
  // old oaks and elms framing the view, larger as they come closer
  const trees: [number, number, number][] = [];
  for (let d = 380; d < 1950; d += 60 + d * 0.03) {
    const t = Math.min(1, (d - 380) / 1100);
    for (const side of [-1, 1]) trees.push([CX + side * d, G + 10 + t * 52, 22 + t * 22]);
  }
  for (const [x, base, r] of trees) {
    const g = x > 0 && x < W ? R : RW;
    s.tree(tree(g, x + g.range(-8, 8), base, r + g.range(-3, 3), r * 0.5));
  }
  return s.svg();
}
