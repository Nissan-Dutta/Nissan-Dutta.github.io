// The Mirabell Gardens: the Baroque parterre with its flower beds, the round
// fountain ringed by four marble statue groups, Mirabell Palace on the right,
// and the old town's domes under Hohensalzburg fortress in the distance.
import { Sketch, rng, rect, poly, line, smooth, gable, spire, cap, dome, onion, circle, cypress, windowGrid, tree, peaks, ridgePoints, heightAt, W, XL, XR, type Pt } from '../kit';
import { fortress, ellipse } from './salzburg-parts';

const GROUND = 322; // foot of the garden's trees and the palace
const TOWN = 306; // the old town beyond the garden stands a little higher up the view

// The parterre is drawn in perspective towards a vanishing point on the axis.
const VP_Y = 300;
const depth = (y: number) => (y - VP_Y) / (400 - VP_Y); // 0 at the vanishing point, 1 at the bottom edge
const gx = (u: number, y: number) => 800 + u * depth(y); // screen x of lateral position u at row y

/** A marble statue group (one figure lifting another) on a pedestal; `base` is the foot of the pedestal. */
function statueGroup(cx: number, base: number, k: number, flip: number): { stone: string } {
  const top = base - 22 * k; // top of the pedestal
  const P = (pts: Pt[]) => poly(pts.map(([x, y]) => [cx + x * k * flip, top + y * k] as Pt));
  const stone =
    P([[-17, 22], [-17, 18], [-14, 18], [-14, 4], [-17, 4], [-17, 0], [17, 0], [17, 4], [14, 4], [14, 18], [17, 18], [17, 22]]) +
    // the standing figure, legs apart, lifting the other overhead
    P([[-10, 0], [-7, -14], [-8, -24], [-10, -31], [-6, -35], [6, -35], [10, -31], [8, -24], [7, -14], [10, 0], [3, 0], [0, -13], [-3, 0]]) +
    circle(cx, top - 39.5 * k, 4.2 * k) +
    P([[-9, -32], [-13, -50], [-9, -51], [-5, -34]]) +
    P([[9, -32], [12, -52], [8, -53], [5, -34]]) +
    // the lifted figure, lying across the raised hands, legs kicking
    P([[-21, -50], [-6, -55], [10, -58], [19, -56], [21, -52], [8, -50], [-6, -48], [-20, -46]]) +
    P([[18, -56], [27, -62], [29, -59], [20, -52]]) +
    circle(cx - 25 * k * flip, top - 49 * k, 4 * k);
  return { stone };
}

/** A clipped conical yew standing on the parterre, sized by its depth. */
const topiary = (x: number, y: number) => cypress(x, y, 30 * depth(y), 78 * depth(y));

export function mirabell(): string {
  const s = new Sketch();
  const R = rng(3201);
  const RW = rng(3202); // the wings use their own numbers so the composition stays the same

  // Far: the Alps, with snow on the high peaks
  const alps = peaks(R, 0, W, 132, 214, 330, { from: 200, to: 190 });
  const alpsL = peaks(RW, XL, 0, 132, 214, 330, { to: 200 });
  const alpsR = peaks(RW, W, XR, 132, 214, 330, { from: 190 });
  s.add('f', alps.range, alpsL.range, alpsR.range);
  s.add('sn', alps.snow, alpsL.snow, alpsR.snow);

  // Mid: the Mönchsberg on the left, the Festungsberg rising to the fortress, the Kapuzinerberg on the right
  const moench: Pt[] = [[-40, 262], [80, 254], [210, 258], [330, 270], [440, 292], [520, 312]];
  const festung: Pt[] = [[470, 314], [560, 292], [630, 262], [680, 238], [720, 226], [800, 222], [880, 222], [924, 230], [975, 250], [1050, 272], [1140, 300], [1220, 316]];
  const kapuziner: Pt[] = [[1180, 312], [1300, 268], [1420, 248], [1540, 252], [1640, 262]];
  const hillL = ridgePoints(RW, XL, -40, 262, 16, { to: 262 });
  const hillR = ridgePoints(RW, 1640, XR, 258, 18, { from: 262 });
  s.add('m', smooth(hillL, 330), smooth(moench, 330), smooth(festung, 330), smooth(kapuziner, 330), smooth(hillR, 330));
  for (const tx of [40, 110, 180, 250, 320, 390]) s.tree(tree(R, tx, heightAt(moench, tx) + 8, R.range(10, 14)));
  for (const tx of [590, 640, 1000, 1060, 1110]) s.tree(tree(R, tx, heightAt(festung, tx) + 8, R.range(10, 13)));
  for (const [a, b, pts] of [[XL + 40, -60, hillL], [1660, XR - 40, hillR]] as const) {
    for (let tx = a; tx < b; tx += RW.int(130, 210)) s.tree(tree(RW, tx, heightAt(pts, tx) + 8, RW.range(10, 15)));
  }

  // Hohensalzburg on its hill, at a distance
  fortress(s, R, 800, 232, 0.62);
  // woods on the slopes below the walls
  for (const tx of [672, 712, 760, 840, 888, 928]) s.tree(tree(R, tx, heightAt(festung, tx) + 22, R.range(9, 12)));

  // The old town beyond the garden: roofs, the cathedral, the Franciscan spire, the Kollegienkirche
  let roofs = '';
  const townFronts: [number, number, number][] = [];
  for (let x = 380; x < 1150; ) {
    const w = R.int(16, 32);
    const h = R.int(16, 34);
    // Salzburg houses often hide their roofs behind a straight parapet
    roofs += R.chance(0.45) ? rect(x, TOWN - h, w, h) : gable(x, TOWN, w, h, R.int(6, 11));
    townFronts.push([x, w, h]);
    x += w + R.int(0, 2);
  }
  s.add('n', roofs);
  for (const [x, w, h] of townFronts) if (h > 22) s.windows(windowGrid(R, x + 4, TOWN - h + 5, w > 24 ? 3 : 2, 1, 3, 4, (w - 8 - (w > 24 ? 9 : 6)) / (w > 24 ? 2 : 1), 0, 0.5));
  const k = 0.55; // the cathedral drawn like the city view's, smaller
  const cx = (x: number) => 560 + (x - 548) * k;
  const cy = (y: number) => TOWN + (y - 338) * k;
  s.add('n', rect(cx(600), cy(250), 180 * k, 88 * k));
  s.add('n', rect(cx(668), cy(210), 54 * k, 40 * k), dome(cx(695), cy(210), 30 * k, 34 * k), rect(cx(690), cy(178), 10 * k, 14 * k), onion(cx(695), cy(178), 7 * k, 16 * k));
  s.add('n', rect(cx(548), cy(196), 30 * k, 142 * k), rect(cx(622), cy(196), 30 * k, 142 * k), rect(cx(578), cy(236), 44 * k, 102 * k));
  s.add('n', cap(cx(600), cy(236), 44 * k, 20 * k));
  s.add('n a-green', onion(cx(563), cy(196), 17 * k, 34 * k), onion(cx(637), cy(196), 17 * k, 34 * k), dome(cx(695), cy(210), 30 * k, 34 * k));
  s.windows(windowGrid(R, cx(555), cy(210), 2, 4, 6 * k, 12 * k, 4 * k, 16 * k, 0.5, 'arch'));
  s.windows(windowGrid(R, cx(629), cy(210), 2, 4, 6 * k, 12 * k, 4 * k, 16 * k, 0.5, 'arch'));
  s.windows(windowGrid(R, cx(676), cy(220), 4, 1, 6 * k, 14 * k, 7 * k, 0, 0.6, 'arch'));
  s.add('n', spire(738, TOWN, 13, 66, 38)); // Franciscan church
  s.add('n', rect(410, 262, 56, 44), rect(424, 246, 28, 16), dome(438, 246, 15, 18), rect(435, 222, 6, 7), onion(438, 222, 4, 9)); // Kollegienkirche
  s.add('n', rect(398, 250, 12, 56), rect(466, 250, 12, 56), onion(404, 250, 7, 16), onion(472, 250, 7, 16));

  // Wings: the new town around the gardens
  const houses = { w: [30, 46] as [number, number], h: [40, 62] as [number, number], roofH: [10, 16] as [number, number] };
  s.town(RW, XL + 20, -30, GROUND, houses, { trees: [12, 17] });
  s.town(RW, 1640, XR - 20, GROUND, houses, { trees: [12, 17] });

  // The garden's trees, leaving the view to the fortress open down the middle
  for (let tx = 20; tx < 560; tx += R.int(46, 60)) s.tree(tree(R, tx, GROUND, R.range(20, 28)));
  for (const tx of [1050, 1090]) s.tree(tree(R, tx, GROUND, R.range(18, 22)));
  s.add('tr', rect(380, 310, 700, 12)); // clipped hedge along the far side of the parterre

  // Mirabell Palace: a long four-storey façade, a central block and its clock tower
  const PX = 1110;
  const PW = 440;
  s.add('n a-roof', poly([[PX - 6, 236], [PX + 16, 212], [PX + PW - 16, 212], [PX + PW + 6, 236]]));
  s.add('n', rect(PX, 236, PW, GROUND - 236));
  s.add('n', rect(1270, 222, 120, GROUND - 222), poly([[1264, 222], [1330, 204], [1396, 222]])); // central block with pediment
  s.add('n', rect(1312, 170, 36, 36), rect(1318, 152, 24, 18), onion(1330, 152, 11, 20)); // tower
  s.add('l', circle(1330, 186, 7), line([[1330, 186], [1330, 181], [1333, 186]]));
  s.add('l', line([[PX, 256], [PX + PW, 256]]), line([[PX, 300], [PX + PW, 300]]));
  s.windows(windowGrid(R, PX + 10, 242, 10, 4, 8, 11, 7, 10, 0.5));
  s.windows(windowGrid(R, 1400, 242, 9, 4, 8, 11, 7, 10, 0.5));
  s.windows(windowGrid(R, 1282, 232, 5, 3, 9, 13, 11, 10, 0.6));
  s.windows(windowGrid(R, 1298, 296, 3, 1, 12, 26, 20, 0, 0.7, 'arch'));

  // Ground: lawn, the gravel parterre in perspective, and its flower beds
  s.add('tr', rect(XL, GROUND, XR - XL, 400 - GROUND));
  const EDGE = 2600; // half-width of the parterre
  s.add('n a-sand', poly([[gx(-EDGE, 324), 324], [gx(EDGE, 324), 324], [gx(EDGE, 400), 400], [gx(-EDGE, 400), 400]]));
  const rows: [number, number][] = [[326, 333], [337, 350], [355, 377], [382, 400]];
  const cols: [number, number][] = [[110, 630], [700, 1220], [1290, 1810], [1880, 2400]];
  let beds = '';
  let pattern = '';
  let flowers = '';
  rows.forEach(([y0, y1], ri) => {
    for (const [a, b] of cols) {
      if (a === 110 && (ri === 1 || ri === 2)) continue; // the fountain's place
      for (const sign of [-1, 1]) {
        const [u0, u1] = sign < 0 ? [-b, -a] : [a, b];
        beds += poly([[gx(u0, y0), y0], [gx(u1, y0), y0], [gx(u1, y1), y1], [gx(u0, y1), y1]]);
        // a lozenge of flowers in the middle of each bed, dots along its edges
        const um = (u0 + u1) / 2;
        const ym = (y0 + y1) / 2;
        const du = (u1 - u0) * 0.3;
        const dy = (y1 - y0) * 0.3;
        pattern += poly([[gx(um - du, ym), ym], [gx(um, ym - dy), ym - dy], [gx(um + du, ym), ym], [gx(um, ym + dy), ym + dy]]);
        // bands of yellow flowers along the near and far edges of the bed
        const e0 = y0 + (y1 - y0) * 0.12;
        const e1 = y1 - (y1 - y0) * 0.12;
        const band = (ya: number, yb: number) => poly([[gx(u0 + 30, ya), ya], [gx(u1 - 30, ya), ya], [gx(u1 - 30, yb), yb], [gx(u0 + 30, yb), yb]]);
        flowers += band(e0, e0 + (y1 - y0) * 0.1) + band(e1 - (y1 - y0) * 0.1, e1);
      }
    }
  });
  s.add('tr', beds);
  s.add('a-pink', pattern);
  s.add('a-gold', flowers);

  // Conical yews along both edges of the parterre
  let yews = '';
  for (const y of [332, 346, 366, 392]) for (const sign of [-1, 1]) yews += topiary(gx(sign * (EDGE - 60), y), y);
  s.add('tr', yews);

  // The Great Fountain: the back two statue groups, the basin and its jet, then the front two
  const FX = 800;
  const FY = 352;
  s.add('n', statueGroup(gx(-300, 340), 340, 0.85, 1).stone, statueGroup(gx(300, 340), 340, 0.85, -1).stone);
  const RX = 106;
  const RY = 16;
  const wall = `M${FX - RX} ${FY}L${FX - RX} ${FY + 6}A${RX} ${RY} 0 0 0 ${FX + RX} ${FY + 6}L${FX + RX} ${FY}A${RX} ${RY} 0 0 1 ${FX - RX} ${FY}Z`;
  s.add('n', wall, ellipse(FX, FY, RX, RY));
  s.add('wa', ellipse(FX, FY, 96, 12));
  s.add('n', rect(FX - 7, FY - 12, 14, 12), ellipse(FX, FY - 13, 16, 3.5));
  s.add('foam', line([[FX, FY - 14], [FX, FY - 82]]), line([[FX - 2, FY - 16], [FX - 3, FY - 66]]), line([[FX + 2, FY - 16], [FX + 3, FY - 66]]));
  s.add(
    'foam',
    `M${FX} ${FY - 80}Q${FX - 22} ${FY - 92} ${FX - 34} ${FY - 4}`,
    `M${FX} ${FY - 80}Q${FX + 22} ${FY - 92} ${FX + 34} ${FY - 4}`,
    `M${FX} ${FY - 60}Q${FX - 30} ${FY - 66} ${FX - 52} ${FY - 2}`,
    `M${FX} ${FY - 60}Q${FX + 30} ${FY - 66} ${FX + 52} ${FY - 2}`,
  );
  s.add('sh', line([[FX - 70, FY + 2], [FX - 46, FY + 2]]), line([[FX + 28, FY - 4], [FX + 58, FY - 4]]), line([[FX - 20, FY + 7], [FX + 8, FY + 7]]));
  s.add('n', statueGroup(gx(-310, 376), 376, 1.2, -1).stone, statueGroup(gx(310, 376), 376, 1.2, 1).stone);
  return s.svg();
}
