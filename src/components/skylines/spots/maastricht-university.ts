// Maastricht University's main building at Minderbroedersberg 4-6: the former Franciscan
// church (1699-1703, sober neoclassical front of 1825 with the all-seeing eye in its pediment)
// that now holds the Aula, with the friary wing beside it, at the top of the cobbled lane.
import { Sketch, rng, rect, poly, line, gable, circle, repeat, windowGrid, frontWindows, tree, houseRow, H, XL, XR, type Rng } from '../kit';

const G = 322; // where the buildings stand; the lane runs from here to the bottom
const CX = 800; // axis of the church front

/** Window with a shallow segmental head ("getoogd"), as on the old church. */
const segWindow = (x: number, base: number, w: number, h: number, rise = w * 0.22) =>
  `M${x} ${base}V${base - h + rise}Q${x + w / 2} ${base - h - rise} ${x + w} ${base - h + rise}V${base}Z`;

/** Rows of windows with hardstone surrounds on a brick front. */
function stoneFramedWindows(s: Sketch, R: Rng, x: number, y: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number): void {
  let frames = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) frames += rect(x + c * (w + gx) - 2.5, y + r * (h + gy) - 2.5, w + 5, h + 6);
  s.add('n a-sand', frames);
  s.windows(windowGrid(R, x, y, cols, rows, w, h, gx, gy, 0.5));
}

/** A parked bicycle: two wheels, frame and handlebar. */
function bike(x: number, base: number): string {
  const r = 7;
  const y = base - r;
  return (
    circle(x, y, r) +
    circle(x + 24, y, r) +
    line([[x, y], [x + 9, y - 9], [x + 21, y - 9], [x + 24, y]]) +
    line([[x + 9, y - 9], [x + 12, y], [x, y]]) +
    line([[x + 12, y], [x + 21, y - 9]]) +
    line([[x + 8, y - 12], [x + 11, y - 12]]) +
    line([[x + 21, y - 9], [x + 20, y - 14], [x + 24, y - 15]])
  );
}

export function university(): string {
  const s = new Sketch();
  const R = rng(3105);
  const RW = rng(3106); // the wings use their own numbers so the composition stays the same

  // Mid: rooftops of the old town behind
  let roofs = '';
  for (let x = XL; x < XR; ) {
    const w = RW.int(30, 46);
    roofs += gable(x, G, w, RW.int(60, 96), RW.int(14, 22));
    x += w + RW.int(4, 16);
  }
  s.add('m', roofs);

  // ---------------------------------------------------------------- the former church
  const FW = 224; // width of the front
  const fx = CX - FW / 2;
  const CORNICE = 180;
  // the church's own steep roof shows behind the low pediment
  s.add('n', gable(fx + 6, CORNICE, FW - 12, 0, 70));
  s.add('n a-brick', rect(fx, CORNICE, FW, G - CORNICE));
  // plinth, four flat pilasters and the entablature in hardstone
  s.add('n a-sand', rect(fx - 4, 304, FW + 8, 18));
  const pil = 14;
  s.add('n a-sand', repeat(4, fx, (FW - pil) / 3, (x) => rect(x, CORNICE + 14, pil, 304 - CORNICE - 14)));
  s.add('n a-sand', rect(fx - 6, CORNICE, FW + 12, 14), rect(fx - 10, CORNICE - 5, FW + 20, 5));
  // pediment with the all-seeing eye in a rayed triangle
  s.add('n a-sand', poly([[fx - 10, CORNICE - 5], [CX, CORNICE - 52], [fx + FW + 10, CORNICE - 5]]));
  s.add('l', poly([[CX - 13, CORNICE - 12], [CX, CORNICE - 34], [CX + 13, CORNICE - 12]]));
  let rays = '';
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (1.12 + (i / 6) * 0.76);
    rays += line([[CX + Math.cos(a) * 18, CORNICE - 19 + Math.sin(a) * 18], [CX + Math.cos(a) * 25, CORNICE - 19 + Math.sin(a) * 25]]);
  }
  s.add('l', rays, `M${CX - 5} ${CORNICE - 19}Q${CX} ${CORNICE - 24} ${CX + 5} ${CORNICE - 19}Q${CX} ${CORNICE - 14} ${CX - 5} ${CORNICE - 19}Z`);
  // centre bay: the entrance in a stone surround, a large segmental window above
  s.add('n a-sand', rect(CX - 25, 252, 50, 52), rect(CX - 29, 246, 58, 7));
  s.add('wo', segWindow(CX - 16, 304, 32, 48, 5));
  s.add('n a-sand', segWindow(CX - 22, 236, 44, 46, 7));
  s.windows(windowGrid(R, CX - 17, 196, 1, 1, 34, 38, 0, 0, 1));
  s.add('l', line([[CX, 196], [CX, 234]]), line([[CX - 17, 214], [CX + 17, 214]]));
  // side bays: tall segmental windows and small upper ones
  for (const bx of [fx + 37, fx + FW - 37 - 28]) {
    s.add('n a-sand', segWindow(bx - 3, 296, 34, 72, 7));
    s.windows({ on: '', off: segWindow(bx, 293, 28, 66, 6) });
    s.add('l', line([[bx + 14, 229], [bx + 14, 293]]), line([[bx, 258], [bx + 28, 258]]));
    s.windows(windowGrid(R, bx + 4, 198, 1, 1, 20, 14, 0, 0, 0.5));
  }

  // ---------------------------------------------------------------- the friary wing (right)
  const wx = fx + FW + 2;
  const ww = 330;
  s.add('n', poly([[wx - 2, 222], [wx + 16, 196], [wx + ww - 16, 196], [wx + ww + 2, 222]]));
  s.add('n', repeat(4, wx + 44, 76, (x) => rect(x, 200, 18, 14) + poly([[x - 2, 200], [x + 9, 192], [x + 20, 200]]))); // dormers
  s.windows(windowGrid(R, wx + 49, 203, 4, 1, 8, 9, 68, 0, 0.4));
  s.add('n a-brick', rect(wx, 222, ww, G - 222));
  s.add('n a-sand', rect(wx, 310, ww, 12));
  stoneFramedWindows(s, R, wx + 20, 234, 7, 3, 16, 18, 29, 10);

  // ---------------------------------------------------------------- houses on the left
  // Minderbroedersberg 8: a 17th-century corner house in the Mosan Renaissance manner,
  // brick with marl bands, cross windows and a steep roof.
  const hx = fx - 122;
  s.add('n', poly([[hx - 3, 222], [hx + 22, 180], [hx + 100, 180], [hx + 123, 222]]));
  s.add('n', rect(hx + 46, 188, 26, 18), poly([[hx + 44, 188], [hx + 59, 178], [hx + 74, 188]]));
  s.windows(windowGrid(R, hx + 52, 192, 1, 1, 14, 12, 0, 0, 0.5));
  s.add('n a-brick', rect(hx, 222, 120, G - 222));
  s.add('n a-sand', rect(hx, 246, 120, 5), rect(hx, 284, 120, 5), rect(hx, 312, 120, 10));
  stoneFramedWindows(s, R, hx + 16, 254, 3, 1, 18, 26, 19, 0);
  stoneFramedWindows(s, R, hx + 16, 230, 3, 1, 18, 12, 19, 0);
  let crosses = '';
  for (let c = 0; c < 3; c++) {
    const x = hx + 16 + c * 37;
    crosses += line([[x + 9, 254], [x + 9, 280]]) + line([[x, 263], [x + 18, 263]]);
  }
  s.add('l', crosses);
  const left = houseRow(R, 210, hx - 4, G, { w: [38, 52], h: [70, 100], roof: 'stepped' });
  const right = houseRow(R, wx + ww + 6, 1460, G, { w: [38, 52], h: [66, 96] });
  s.add('n', left.d, right.d);
  s.windows(frontWindows(R, [...left.fronts, ...right.fronts], G, 0.5));
  for (const [tx, r] of [[196, 30], [1274, 26], [1480, 32]] as const) s.tree(tree(R, tx, G, r, 18));

  // Wings: the old town continues
  const town = { w: [34, 50] as [number, number], h: [56, 88] as [number, number], roof: 'stepped' as const };
  s.town(RW, XL + 30, 150, G, town, { trees: [16, 24] });
  s.town(RW, 1530, XR - 30, G, town, { trees: [16, 24] });

  // Wall lanterns on the outer pilasters
  s.add('l', line([[fx + 7, 262], [fx - 3, 262]]), line([[fx + FW - 7, 262], [fx + FW + 3, 262]]));
  s.add('lamp', circle(fx - 4, 266, 3.4), circle(fx + FW + 4, 266, 3.4));

  // ---------------------------------------------------------------- the cobbled lane
  s.add('n a-sand', rect(XL, G, XR - XL, H - G)); // pavements
  s.add('m', poly([[fx + 8, G + 6], [fx + FW - 8, G + 6], [CX + 330, H], [CX - 330, H]])); // the cobbled lane
  let cobbles = line([[XL, G + 6], [XR, G + 6]]) + line([[fx + 8, G + 6], [CX - 330, H]]) + line([[fx + FW - 8, G + 6], [CX + 330, H]]);
  // rows of setts: short staggered joints, larger towards the viewer
  for (let row = 0; row < 6; row++) {
    const y = 336 + row * 11 + row * row;
    const t = (y - G - 6) / (H - G - 6);
    const half = 104 + t * 226 - 10;
    const step = 16 + t * 14;
    for (let x = CX - half + (row % 2) * step * 0.5; x < CX + half; x += step) cobbles += line([[x, y], [x + 3 + t * 4, y]]);
  }
  s.add('l', cobbles);
  // students' bicycles parked along the walls
  let bikes = '';
  for (const bx of [252, 290, 328, 1086, 1124, 1162, 1200, -540, -500, 2010, 2048, 2086]) bikes += bike(bx, G + 4);
  s.add('l', bikes);
  // a few more on the pavement in front
  s.add('l', bike(470, 388), bike(506, 390), bike(1102, 392));
  return s.svg();
}
