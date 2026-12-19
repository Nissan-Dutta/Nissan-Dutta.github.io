// Getreidegasse, Salzburg's old shopping lane: tall, flat-fronted burgher houses
// in soft colours with wrought-iron guild signs, and the yellow façade of
// Mozart's birthplace (the Hagenauer house, No. 9) in the middle.
import { Sketch, type Rng, type Pt, rng, rect, poly, line, circle, archHole, windowGrid, ridgePoints, heightAt, XL, XR } from '../kit';

const GROUND = 322;
const SHOP = 46; // height of the shop storey
const STOREY = 30;
const MOZART_X = 730; // Mozart's birthplace spans MOZART_X .. MOZART_X + MOZART_W
const MOZART_W = 140;
const COLOURS = ['n', 'n deco-pink', 'n deco-mint', 'n deco-sky', 'n a-sand'];

/** Gilded guild signs hanging from (x, y): the trades' emblems in silhouette, drawn in units scaled by k. */
const EMBLEMS: ((x: number, y: number, k: number) => string)[] = [
  // key
  (x, y, k) => circle(x, y + 6 * k, 5 * k) + rect(x - 1.5 * k, y + 10 * k, 3 * k, 18 * k) + rect(x + 1.5 * k, y + 22 * k, 5 * k, 3 * k) + rect(x + 1.5 * k, y + 26 * k, 4 * k, 2.5 * k),
  // boot
  (x, y, k) => pts(x, y, k, [[-4, 2], [4, 2], [4, 18], [12, 21], [12, 26], [-5, 26], [-5, 18]]),
  // bell
  (x, y, k) => curve(x, y, k, [-9, 22], [[-6, 18, -6, 10], [-6, 2, 0, 2], [6, 2, 6, 10], [6, 18, 9, 22]]) + circle(x, y + 24 * k, 2.5 * k),
  // goblet
  (x, y, k) => pts(x, y, k, [[-8, 2], [8, 2], [6, 12], [1.5, 15], [1.5, 22], [6, 25], [-6, 25], [-1.5, 22], [-1.5, 15], [-6, 12]]),
  // star
  (x, y, k) => pts(x, y, k, Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 ? 4.5 : 11;
    return [Math.cos(a) * r, 13 + Math.sin(a) * r] as Pt;
  })),
  // crown
  (x, y, k) => pts(x, y, k, [[-10, 22], [-11, 6], [-5, 13], [0, 3], [5, 13], [11, 6], [10, 22]]),
  // shield-shaped board
  (x, y, k) => curve(x, y, k, [-10, 2], [[-10, 2, 10, 2], [10, 2, 10, 14], [10, 24, 0, 28], [-10, 24, -10, 14]]),
];

/** Polygon from offsets around (x, y), scaled by k. */
const pts = (x: number, y: number, k: number, p: Pt[]) => poly(p.map(([dx, dy]) => [x + dx * k, y + dy * k] as Pt));

/** Closed chain of quadratic curves from offsets around (x, y): each segment is [cx, cy, ex, ey]. */
function curve(x: number, y: number, k: number, start: Pt, segs: [number, number, number, number][]): string {
  const r = (v: number) => Math.round(v * 10) / 10;
  const X = (v: number) => r(x + v * k);
  const Y = (v: number) => r(y + v * k);
  return `M${X(start[0])} ${Y(start[1])}` + segs.map(([cx, cy, ex, ey]) => `Q${X(cx)} ${Y(cy)} ${X(ex)} ${Y(ey)}`).join('') + 'Z';
}

/** A wrought-iron bracket sticking out from a façade at (x, y), with its scrollwork and a gilded sign. */
function guildSign(R: Rng, x: number, y: number, dir: number): { iron: string; gold: string } {
  const L = R.int(34, 46);
  const end = x + L * dir;
  const at = (t: number) => x + L * t * dir;
  const iron =
    line([[x, y], [end, y]]) +
    `M${x} ${y + 16}Q${at(0.15)} ${y + 2} ${at(0.6)} ${y}` + // brace
    `M${x} ${y - 10}Q${at(0.4)} ${y - 14} ${at(0.7)} ${y}` + // upper scroll
    circle(at(0.35), y + 6, 3.5) +
    circle(at(0.62), y - 6, 2.6) +
    line([[end - 4 * dir, y], [end - 4 * dir, y + 5]]);
  const emblem = EMBLEMS[R.int(0, EMBLEMS.length - 1)];
  return { iron, gold: emblem(end - 4 * dir, y + 4, 1.3) };
}

interface House {
  x: number;
  w: number;
  h: number;
  cls: string;
}

/** Lay houses edge to edge from x0 to x1, never repeating a colour next door. */
function lane(R: Rng, x0: number, x1: number, h: [number, number]): House[] {
  const out: House[] = [];
  let prev = '';
  for (let x = x0; x < x1 - 40; ) {
    const w = Math.min(R.int(66, 116), x1 - x);
    let cls = COLOURS[R.int(0, COLOURS.length - 1)];
    if (cls === prev) cls = COLOURS[(COLOURS.indexOf(cls) + 1) % COLOURS.length];
    out.push({ x, w, h: R.int(h[0], h[1]), cls });
    prev = cls;
    x += w;
  }
  return out;
}

/** Draw a row of houses: chimneys, fronts with cornices, windows, shopfronts and some guild signs. */
function drawHouses(s: Sketch, R: Rng, houses: House[], signs: number): void {
  let chimneys = '';
  for (const { x, w, h } of houses) if (R.chance(0.6)) chimneys += rect(x + R.range(10, w - 22), GROUND - h - R.int(10, 16), 10, 16);
  s.add('n', chimneys);
  for (const { x, w, h, cls } of houses) s.add(cls, rect(x, GROUND - h, w, h));
  let cornices = '';
  for (const { x, w, h } of houses) {
    cornices += rect(x - 1, GROUND - h - 2, w + 2, 6) + rect(x, GROUND - SHOP - 4, w, 4);
    // now and then a small attic gable over the middle of the parapet
    if (R.chance(0.3)) {
      const aw = Math.round(w * 0.36);
      const ax = Math.round(x + (w - aw) / 2);
      cornices += `M${ax} ${GROUND - h - 2}V${GROUND - h - 12}Q${ax + aw / 2} ${GROUND - h - 24} ${ax + aw} ${GROUND - h - 12}V${GROUND - h - 2}Z`;
    }
  }
  s.add('n', cornices);
  for (const { x, w, h } of houses) {
    const cols = w > 100 ? 4 : w > 78 ? 3 : 2;
    const rows = Math.floor((h - SHOP - 16) / STOREY);
    const ww = 11;
    const gap = (w - 24 - cols * ww) / Math.max(1, cols - 1);
    s.windows(windowGrid(R, x + 12, GROUND - SHOP - 10 - rows * STOREY + 12, cols, rows, ww, 16, gap, STOREY - 16, 0.5, R.chance(0.3) ? 'arch' : 'rect'));
    // the shop storey: an arched doorway and a wide shop window
    const door = R.chance(0.5) ? x + 10 : x + w - 30;
    const shopX = door === x + 10 ? x + 34 : x + 10;
    s.windows({ on: archHole(door, GROUND, 20, 34) + (R.chance(0.8) ? rect(shopX, GROUND - 34, w - 44, 22) : ''), off: '' });
  }
  let iron = '';
  let gold = '';
  houses.forEach(({ x, w }, i) => {
    if (i % signs !== 0) return;
    const dir = i % 2 ? -1 : 1;
    const g = guildSign(R, dir > 0 ? x + 4 : x + w - 4, GROUND - SHOP - R.int(14, 30), dir);
    iron += g.iron;
    gold += g.gold;
  });
  s.add('l', iron);
  s.add('a-gold', gold);
}

export function getreidegasse(): string {
  const s = new Sketch();
  const R = rng(3221);
  const RW = rng(3222); // the wings use their own numbers so the composition stays the same

  // Behind the roofs: the wooded crest of the Mönchsberg, one canopy of scalloped crowns
  const crest = ridgePoints(RW, XL, XR, 146, 10, { from: 152, to: 146 }, 170);
  let x = XL;
  let y = heightAt(crest, x);
  let canopy = `M${XL} ${GROUND}L${XL} ${Math.round(y)}`;
  while (x < XR) {
    const w = Math.min(RW.int(26, 44), XR - x);
    x += w;
    y = heightAt(crest, x) + RW.range(-4, 6);
    canopy += `A${Math.round(w * 0.56)} ${RW.int(10, 16)} 0 0 1 ${Math.round(x)} ${Math.round(y)}`;
  }
  s.add('tr', canopy + `L${XR} ${GROUND}Z`);

  // The houses on both sides of Mozart's birthplace, and on along the lane in the wings
  const left = lane(R, 40, MOZART_X, [150, 196]);
  const right = lane(R, MOZART_X + MOZART_W, 1560, [150, 196]);
  const wingL = lane(RW, XL, 40, [140, 196]);
  const wingR = lane(RW, 1560, XR, [140, 196]);
  drawHouses(s, RW, wingL, 3);
  drawHouses(s, RW, wingR, 3);
  drawHouses(s, R, left, 2);
  drawHouses(s, R, right, 2);

  // Mozart's birthplace: the tall yellow Hagenauer house, four windows wide, six storeys
  const MX = MOZART_X;
  const top = 108;
  s.add('n', rect(MX + 18, top - 14, 12, 16), rect(MX + 108, top - 12, 12, 14)); // chimneys
  s.add('n deco-yellow', rect(MX, top, MOZART_W, GROUND - top));
  s.add('n', rect(MX - 2, top - 3, MOZART_W + 4, 7), rect(MX, GROUND - SHOP - 4, MOZART_W, 5));
  const cols = 4;
  const ww = 14;
  const wh = 19;
  const gap = (MOZART_W - 32 - cols * ww) / (cols - 1);
  const rows = 5;
  const y0 = GROUND - SHOP - 10 - rows * STOREY + 8;
  let frames = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) frames += rect(MX + 16 + c * (ww + gap) - 3, y0 + r * STOREY - 3, ww + 6, wh + 6);
  s.add('n', frames);
  s.windows(windowGrid(R, MX + 16, y0, cols, rows, ww, wh, gap, STOREY - wh, 0.6));
  s.add('l', line([[MX, y0 + 2 * STOREY - 6], [MX + MOZART_W, y0 + 2 * STOREY - 6]])); // band where the lettering runs
  // its ground floor: a round-arched portal and two shop windows
  s.add('n', rect(MX + 12, GROUND - 42, 116, 42));
  s.windows({ on: archHole(MX + 54, GROUND, 32, 40) + rect(MX + 18, GROUND - 32, 28, 24) + rect(MX + 94, GROUND - 32, 28, 24), off: '' });
  // a guild sign on Mozart's house too
  const g = guildSign(R, MX + MOZART_W - 4, GROUND - SHOP - 20, -1);
  s.add('l', g.iron);
  s.add('a-gold', g.gold);

  // The lane: cobbles between the two pavements, a gutter down the middle
  s.add('m', rect(XL, GROUND, XR - XL, 400 - GROUND));
  s.add('n a-sand', rect(XL, GROUND, XR - XL, 8), rect(XL, 388, XR - XL, 14)); // pavements on both sides
  s.add('l', line([[XL, 358], [XR, 358]]));
  return s.svg();
}
