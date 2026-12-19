// Castle Hill (Colline du Château) over Old Nice: the wooded hill with its waterfall and
// the Tour Bellanda on the sea cliff, the ochre and terracotta old town with the
// glazed-tile dome and bell tower of Sainte-Réparate, the Ponchettes on the quay, the port beyond.
import { Sketch, rng, rect, poly, line, circle, smooth, cap, dome, archHole, windowGrid, tree, cypress, palm, shimmer, heightAt, ridgePoints, wingShimmer, W, XL, XR, type Rng, type Pt } from '../kit';

const GROUND = 322; // the quay and the old town
const SEA = 336;
const r1 = (v: number) => Math.round(v * 10) / 10;

// Profile of Castle Hill: a gentle slope down into the old town, a steep cliff to the sea
const HILL: Pt[] = [[440, 322], [540, 304], [640, 268], [720, 222], [790, 180], [850, 150], [915, 136], [985, 138], [1045, 154], [1095, 182], [1135, 222], [1170, 266], [1200, 304], [1224, 322]];
const FALL_X = 882; // the waterfall, just below the summit

const TONES = ['n a-sand', 'n a-roof', 'n deco-yellow', 'n a-pink', 'n a-sand', 'n'];

/** Mediterranean stone pine: a leaning trunk under a wide, flat-topped crown. */
function pine(R: Rng, cx: number, base: number, w: number, h: number): { crown: string; trunk: string } {
  const lean = R.range(-6, 6);
  const top = cx + lean;
  const pts: Pt[] = [
    [top - w / 2, base - h * R.range(0.7, 0.78)],
    [top - w * 0.3, base - h * R.range(0.92, 0.98)],
    [top + w * 0.05, base - h],
    [top + w * 0.34, base - h * R.range(0.9, 0.96)],
    [top + w / 2, base - h * R.range(0.7, 0.76)],
  ];
  const crown = `${smooth(pts)}Q${r1(top)} ${r1(base - h * 0.6)} ${r1(pts[0][0])} ${r1(pts[0][1])}Z`;
  const trunk = line([[cx, base], [top, base - h * 0.68]]) + line([[cx + lean * 0.5, base - h * 0.4], [top + w * 0.2, base - h * 0.72]]);
  return { crown, trunk };
}

/**
 * Tall, narrow houses of the old town with low terracotta roofs, drawn in place.
 * `sparse` gives fewer windows (the wings), `skip` leaves a gap for another building.
 */
function oldTown(s: Sketch, R: Rng, x0: number, x1: number, h: [number, number], sparse = false, skip?: [number, number]): void {
  // Walls change colour house by house; roofs and windows are gathered and drawn on top in one go
  let roofs = '';
  const lights = { on: '', off: '' };
  for (let x = x0; x < x1; ) {
    const w = R.int(26, 44);
    if (skip && x + w > skip[0] && x < skip[1]) {
      x = skip[1];
      continue;
    }
    const hh = R.int(h[0], h[1]);
    const top = GROUND - hh;
    s.add(TONES[R.int(0, TONES.length - 1)], rect(x, top, w, hh));
    roofs += poly([[x - 2, top], [x + w / 2, top - 7], [x + w + 2, top]]);
    const cols = w > 36 && !sparse ? 3 : 2;
    const gx = (w - 10 - cols * 6) / Math.max(1, cols - 1);
    const gy = sparse ? 14 : 7;
    const g = windowGrid(R, x + 5, top + 8, cols, Math.max(1, Math.floor((hh - 16) / (8 + gy))), 6, 8, gx, gy, 0.45);
    lights.on += g.on;
    lights.off += g.off;
    x += w;
  }
  s.add('n a-roof', roofs);
  s.windows(lights);
}

/** A pointu, Nice's small pointed fishing boat, with a short mast. */
function pointu(s: Sketch, x: number, y: number, k: number): void {
  const P = (dx: number, dy: number) => `${r1(x + dx * k)} ${r1(y + dy * k)}`;
  s.add('boat', `M${P(0, -9)}Q${P(4, 3)} ${P(22, 3)}Q${P(40, 3)} ${P(44, -9)}L${P(40, -5)}L${P(4, -5)}Z`);
  s.add('l', line([[x + 18 * k, y - 6 * k], [x + 20 * k, y - 26 * k]]));
}

export function castlehill(): string {
  const s = new Sketch();
  const R = rng(3411);
  const RW = rng(3412); // the wings use their own numbers so the composition stays the same

  // Far: the foothills of the Alps and Mont Alban
  s.add('f', smooth(ridgePoints(RW, XL, XR, 232, 16, {}, 160), GROUND + 2));

  // Mont Boron rising east of the port (right wing)
  const boron: Pt[] = [[1700, 322], [1860, 290], [2020, 252], [2200, 224], [2380, 216], [2560, 232], [XR, 246]];
  s.add('m', smooth(boron, 330));
  for (let tx = 1900; tx < XR - 20; tx += RW.int(70, 100)) s.tree(pine(RW, tx, heightAt(boron, tx) + 12, RW.range(34, 48), RW.range(30, 40)));
  for (const vx of [2060, 2300, 2520]) s.add('n a-sand', rect(vx, heightAt(boron, vx) + 4, 34, 22), poly([[vx - 2, heightAt(boron, vx) + 4], [vx + 17, heightAt(boron, vx) - 4], [vx + 36, heightAt(boron, vx) + 4]]));

  // Castle Hill, wooded all over (drawn in the tree colour)
  s.add('tr', smooth(HILL, 330));
  // Limestone cliff on the seaward face
  const cliffTop: Pt[] = [1096, 1110, 1135, 1150, 1170, 1186, 1200, 1214, 1226].map((x) => [x, heightAt(HILL, x)]);
  s.add('n a-sand', poly([...cliffTop, [1080, 322], [1090, 300], [1072, 276], [1086, 250], [1078, 226], [1090, 204]]));
  s.add('l', line([[1092, 232], [1124, 228]]), line([[1084, 262], [1150, 258]]), line([[1094, 292], [1186, 296]]));

  // Pines and round trees over the hill, leaving room for the waterfall
  // Woods over the hill: crowns tight along the skyline, then scattered down the slopes
  for (let tx = 570; tx < 1190; tx += R.int(24, 32)) {
    if (Math.abs(tx - FALL_X) < 20) continue;
    const base = heightAt(HILL, tx) + 12;
    if (R.chance(0.55)) s.tree(pine(R, tx, base, R.range(40, 54), R.range(32, 44)));
    else s.tree(tree(R, tx, base, R.range(14, 19)));
  }
  for (let tx = 690; tx < 1090; tx += R.int(34, 46)) {
    if (Math.abs(tx - FALL_X) < 26) continue;
    s.tree(tree(R, tx, heightAt(HILL, tx) + 46, R.range(15, 20)));
  }
  for (let tx = 800; tx < 1060; tx += R.int(40, 54)) {
    if (Math.abs(tx - FALL_X) < 26) continue;
    s.tree(tree(R, tx, heightAt(HILL, tx) + 82, R.range(15, 20)));
  }
  s.add('tr', cypress(748, heightAt(HILL, 748) + 30, 10, 46), cypress(766, heightAt(HILL, 766) + 30, 10, 52), cypress(784, heightAt(HILL, 784) + 28, 10, 44));
  // Viewing terrace railing on the summit
  s.add('l', line([[930, 134], [990, 134]]), line([[930, 134], [930, 140]]), line([[960, 134], [960, 138]]), line([[990, 134], [990, 140]]));

  // The waterfall pouring off the summit into a cloud of spray
  s.add('n a-sand', rect(FALL_X - 15, 144, 30, 7));
  s.add('sn', poly([[FALL_X - 10, 151], [FALL_X + 9, 151], [FALL_X + 11, 172], [FALL_X + 15, 208], [FALL_X - 16, 208], [FALL_X - 13, 174]]));
  s.add('sn', circle(FALL_X - 12, 210, 6), circle(FALL_X, 212, 7.5), circle(FALL_X + 12, 209, 5.5));
  s.add('foam', `M${FALL_X - 6} 156V204M${FALL_X} 154V206M${FALL_X + 6} 158V202`);

  // Tour Bellanda, the round tower on the cliff
  const BX = 1120;
  s.add('n', rect(BX - 20, 222, 40, 52), repeat5(BX - 20, 216));
  s.add('l', line([[BX - 20, 228], [BX + 20, 228]]), line([[BX - 13, 230], [BX - 13, 274]]), line([[BX + 13, 230], [BX + 13, 274]]));
  s.windows(windowGrid(R, BX - 11, 238, 2, 2, 7, 11, 8, 8, 0.5, 'arch'));

  // Old town in front of the hill, leaving a gap for the cathedral
  oldTown(s, RW, XL, 300, [52, 92], true);
  oldTown(s, R, 300, 900, [48, 84], false, [656, 776]);

  // Cathedral of Sainte-Réparate: drum and glazed-tile dome, and its Baroque bell tower
  const DC = 690;
  s.add('n a-sand', rect(656, 250, 120, GROUND - 250), poly([[652, 250], [716, 236], [780, 250]]));
  s.add('n', rect(DC - 22, 212, 44, 30));
  s.add('wo', archHole(DC - 15, 236, 7, 16), archHole(DC - 3.5, 236, 7, 16), archHole(DC + 8, 236, 7, 16));
  const DR = 25;
  const DH = 30;
  s.add('n deco-yellow', dome(DC, 212, DR, DH));
  // Coloured tile gores along the meridians of the dome
  let gores = '';
  for (const [u0, u1] of [[-1, -0.62], [-0.3, 0.06], [0.42, 0.78]]) {
    const meridian = (u: number): Pt[] => [0, 0.3, 0.55, 0.78, 0.92, 1].map((t) => [DC + u * DR * Math.cos((t * Math.PI) / 2), 212 - DH * Math.sin((t * Math.PI) / 2)]);
    gores += poly([...meridian(u0), ...meridian(u1).reverse()]);
  }
  s.add('n deco-mint', gores);
  s.add('n', rect(DC - 4, 174, 8, 9), dome(DC, 174, 5, 6));
  s.add('l', line([[DC, 168], [DC, 160]]), line([[DC - 3, 163], [DC + 3, 163]]));
  const TC = 756;
  s.add('n deco-yellow', rect(TC - 13, 194, 26, GROUND - 194), rect(TC - 15, 190, 30, 5), rect(TC - 15, 222, 30, 4));
  s.add('wo', archHole(TC - 8, 216, 7, 18), archHole(TC + 1, 216, 7, 18));
  s.add('n', circle(TC, 240, 5.5), rect(TC - 9, 176, 18, 14));
  s.add('l', line([[TC, 240], [TC + 3, 237]]), line([[TC, 240], [TC, 236]]));
  s.add('n deco-mint', dome(TC, 176, 10, 13));
  s.add('n', rect(TC - 1.5, 158, 3, 6), cap(TC, 158, 6, 6));
  // Houses in front of the cathedral's nave
  oldTown(s, R, 640, 800, [30, 52]);

  // Les Ponchettes: the long, low terraced buildings along the quay
  s.add('n deco-yellow', rect(300, 298, 760, 24));
  s.add('l', line([[300, 294], [1060, 294]]), ...Array.from({ length: 39 }, (_, i) => line([[300 + i * 20, 294], [300 + i * 20, 298]])));
  s.windows(windowGrid(R, 306, 304, 37, 1, 10, 18, 10, 0, 0.55, 'arch'));

  // The port beyond the cliff: the lighthouse jetty and the ochre houses round the harbour
  s.add('m', rect(1240, 326, 120, 6));
  s.add('n', rect(1316, 284, 10, 42), cap(1321, 284, 12, 8));
  s.add('beacon', circle(1321, 280, 2.5));
  oldTown(s, RW, 1420, 1900, [46, 80], true);
  let masts = '';
  for (let mx = 1440; mx < 1880; mx += RW.int(18, 34)) masts += line([[mx, 330], [mx + 1, 330 - RW.int(40, 70)]]);
  s.add('l', masts);

  // Quay, pebble beach, sea
  s.add('m', rect(XL, GROUND, XR - XL, 8));
  s.add('wa', rect(XL, SEA - 2, XR - XL, 400 - SEA + 2));
  s.add('n a-sand', smooth([[XL, 338], [-500, 340], [0, 338], [500, 341], [1000, 339], [1100, 334]], 330));
  s.add('n a-sand', poly([[1080, 330], [1226, 322], [1250, 330], [1236, 338], [1190, 342], [1130, 340]]));
  for (const px of [-960, -700, -440, -180, 60, 240]) s.palm(palm(RW, px, GROUND + 4, RW.range(56, 70), RW.range(-5, 5)));

  pointu(s, 560, 364, 1.2);
  pointu(s, 1400, 354, 0.9);
  pointu(s, 1980, 348, 0.8);
  s.add('sh', shimmer(R, 0, W, 344, 398, 52), wingShimmer(RW, 344, 398, 52));
  return s.svg();
}

/** Crenellations along the top of the Tour Bellanda. */
function repeat5(x: number, y: number): string {
  let d = '';
  for (let i = 0; i < 5; i++) d += rect(x + i * 8.75, y, 5, 7);
  return d;
}
