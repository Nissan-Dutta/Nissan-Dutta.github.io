// Piazza San Marco looking east: the Basilica's five portals, ogee crests and domes,
// the bronze horses on its loggia, the Torre dell'Orologio on the left, the brick
// Campanile on the right, and the arcades of the Procuratie along both sides.
import { Sketch, rng, rect, poly, line, circle, cap, dome, archHole, windowGrid, repeat, XL, XR, type Rng } from '../kit';

const GROUND = 322;
const r1 = (v: number) => Math.round(v * 10) / 10;

// Basilica façade: five bays, the central one widest
const BAS_X = 615;
const BAS_W = 350;
const BAS_CX = BAS_X + BAS_W / 2; // 790
const BAY_W = [56, 64, 84, 64, 56];
const PIER = (BAS_W - BAY_W.reduce((a, b) => a + b, 0)) / (BAY_W.length + 1);
const BAY_X = BAY_W.map((_, i) => BAS_X + PIER * (i + 1) + BAY_W.slice(0, i).reduce((a, b) => a + b, 0));
const PORTAL_H = [58, 62, 70, 62, 58];
const CREST_TOP = [190, 184, 160, 184, 190];
const LOGGIA = 244; // the terrace with the horses, between the two registers
const SPRING = 214; // where the upper crests start to curve

/** Ogee (onion-shaped) crest over a bay, from the springing line up to a sharp point. */
function ogee(x: number, w: number, top: number): string {
  const h = SPRING - top;
  const cx = x + w / 2;
  return `M${r1(x)} ${SPRING}C${r1(x)} ${r1(SPRING - h * 0.85)} ${r1(cx)} ${r1(top + h * 0.5)} ${r1(cx)} ${top}C${r1(cx)} ${r1(
    top + h * 0.5,
  )} ${r1(x + w)} ${r1(SPRING - h * 0.85)} ${r1(x + w)} ${SPRING}Z`;
}

/** Open round arch outline (no base line), for portal archivolts. */
const archLine = (x: number, base: number, w: number, h: number) =>
  `M${r1(x)} ${base}V${r1(base - h + w / 2)}A${r1(w / 2)} ${r1(w / 2)} 0 0 1 ${r1(x + w)} ${r1(base - h + w / 2)}V${base}`;

/** San Marco dome: a bulb slightly wider than its drum, with a rounded crown. */
const bulb = (cx: number, base: number, r: number, h: number) =>
  `M${r1(cx - r * 0.86)} ${base}C${r1(cx - r * 1.12)} ${r1(base - h * 0.45)} ${r1(cx - r * 0.78)} ${r1(base - h)} ${r1(cx)} ${r1(
    base - h,
  )}C${r1(cx + r * 0.78)} ${r1(base - h)} ${r1(cx + r * 1.12)} ${r1(base - h * 0.45)} ${r1(cx + r * 0.86)} ${base}Z`;

/** One of the four bronze horses, facing right (dir 1) or left (-1), standing on y. */
function horse(x: number, y: number, dir: 1 | -1): string {
  const pts: [number, number][] = [[-6, 0], [-6, -6], [-4, -8], [3, -8], [5, -12], [7, -13], [8, -11], [6, -9], [6, -6], [7, -3], [5, -3], [4, -5], [3, 0], [1.5, 0], [1.5, -4], [-3.5, -4], [-3.5, 0]];
  return poly(pts.map(([dx, dy]) => [x + dx * dir, y + dy]));
}

/** Procuratie Vecchie: a long arcade with two arcaded storeys above and a crenellated top. */
function procuratieVecchie(s: Sketch, R: Rng, x0: number, x1: number, fine: boolean): void {
  const TOP = 222;
  s.add('n', rect(x0, TOP, x1 - x0, GROUND - TOP));
  s.add('n', repeat(Math.floor((x1 - x0) / (fine ? 12 : 24)), x0 + 3, fine ? 12 : 24, (x) => cap(x + 3, TOP, 6, 7)));
  s.add('l', line([[x0, 284], [x1, 284]]), line([[x0, 256], [x1, 256]]), line([[x0, 228], [x1, 228]]));
  const bays = Math.floor((x1 - x0) / 24);
  s.windows(windowGrid(R, x0 + 4, 292, bays, 1, 16, 30, 8, 0, 0.5, 'arch'));
  const step = fine ? 12 : 24;
  const n = Math.floor((x1 - x0) / step);
  s.windows(windowGrid(R, x0 + (fine ? 2 : 8), 262, n, 1, 8, 18, step - 8, 0, 0.45, fine ? 'arch' : 'rect'));
  s.windows(windowGrid(R, x0 + (fine ? 2 : 8), 235, n, 1, 8, 16, step - 8, 0, 0.45, fine ? 'arch' : 'rect'));
}

/** Procuratie Nuove: taller, with arched first-floor windows and a balustrade with obelisks. */
function procuratieNuove(s: Sketch, R: Rng, x0: number, x1: number): void {
  const TOP = 212;
  const bays = Math.floor((x1 - x0) / 26);
  s.add('n', rect(x0, TOP, x1 - x0, GROUND - TOP), rect(x0, TOP - 6, x1 - x0, 6));
  s.add('n', repeat(Math.floor(bays / 2), x0 + 13, 52, (x) => cap(x, TOP - 6, 6, 12)));
  s.add('l', line([[x0, 286], [x1, 286]]), line([[x0, 252], [x1, 252]]), line([[x0, 218], [x1, 218]]));
  s.windows(windowGrid(R, x0 + 4, 290, bays, 1, 18, 32, 8, 0, 0.5, 'arch'));
  s.windows(windowGrid(R, x0 + 8, 260, bays, 1, 10, 20, 16, 0, 0.45, 'arch'));
  s.windows(windowGrid(R, x0 + 8, 228, bays, 1, 10, 14, 16, 0, 0.45));
}

export function sanmarco(): string {
  const s = new Sketch();
  const R = rng(3311);
  const RW = rng(3312); // the wings use their own numbers so the composition stays the same

  // The two Procuratie frame the square; the Doge's Palace corner peeks in behind the Campanile
  s.add('m', rect(955, 246, 112, 76), repeat(9, 958, 12, (x) => cap(x + 4, 246, 7, 7)));
  procuratieNuove(s, R, 1060, 1600);
  procuratieNuove(s, RW, 1600, XR);
  procuratieVecchie(s, RW, XL, 0, false);
  procuratieVecchie(s, R, 0, 500, true);

  // Domes behind the façade: the north and south domes, the central one, then the west dome in front
  const domes: [number, number, number, number][] = [
    [BAS_CX - 118, 200, 30, 40],
    [BAS_CX + 118, 200, 30, 40],
    [BAS_CX, 180, 42, 54],
    [BAS_CX, 194, 36, 46],
  ];
  for (const [cx, base, r, h] of domes) {
    const top = base - h;
    s.add('n', rect(cx - r * 0.86, base, r * 1.72, SPRING - base + 2), bulb(cx, base, r, h));
    s.add('n', rect(cx - 3.5, top - 8, 7, 9), bulb(cx, top - 8, 5, 8));
    s.add('l', line([[cx, top - 16], [cx, top - 25]]), line([[cx - 3, top - 21], [cx + 3, top - 21]]));
  }

  // Upper register: ogee crests with mosaic lunettes, pinnacles between them
  s.add('n', rect(BAS_X, SPRING, BAS_W, LOGGIA - SPRING), ...BAY_X.map((x, i) => ogee(x, BAY_W[i], CREST_TOP[i])));
  const piers = [BAS_X, ...BAY_X.slice(0, 4).map((x, i) => x + BAY_W[i] + PIER / 2), BAS_X + BAS_W];
  s.add(
    'n',
    ...piers.map((px, i) => {
      const big = i === 0 || i === 5;
      const top = big ? 186 : 196;
      return rect(px - (big ? 4 : 3), top, big ? 8 : 6, SPRING - top + 2) + cap(px, top, big ? 10 : 8, big ? 18 : 14);
    }),
  );
  // Small statues on the crest points; St Mark stands on the central one
  s.add('n', ...BAY_X.map((x, i) => poly([[x + BAY_W[i] / 2 - 2.5, CREST_TOP[i] + 1], [x + BAY_W[i] / 2 - 2, CREST_TOP[i] - 8], [x + BAY_W[i] / 2, CREST_TOP[i] - 11], [x + BAY_W[i] / 2 + 2, CREST_TOP[i] - 8], [x + BAY_W[i] / 2 + 2.5, CREST_TOP[i] + 1]])));
  s.add('l', ...BAY_X.map((x, i) => (i === 2 ? '' : archLine(x + 5, LOGGIA, BAY_W[i] - 10, BAY_W[i] - 14))));
  s.add('a-gold', ...BAY_X.map((x, i) => (i === 2 ? '' : archHole(x + 9, LOGGIA - 3, BAY_W[i] - 18, BAY_W[i] - 22))));
  // The great west window, and the winged lion on its blue starry field above it
  const cx = BAS_CX;
  s.add('wo', archHole(cx - 30, LOGGIA, 60, 56));
  s.add('l', line([[cx, LOGGIA], [cx, 188]]), line([[cx - 15, LOGGIA], [cx - 15, 210]]), line([[cx + 15, LOGGIA], [cx + 15, 210]]), line([[cx - 30, 214], [cx + 30, 214]]));
  s.add('n deco-sky', circle(cx, 179, 7));
  s.add('a-gold', poly([[cx - 4.5, 183], [cx - 3.5, 179.5], [cx - 1, 178.5], [cx + 1, 175.5], [cx + 4, 176.5], [cx + 3, 179.5], [cx + 4.5, 183]]));

  // Lower register: five deep portals with golden mosaic lunettes
  s.add('n', rect(BAS_X, LOGGIA + 6, BAS_W, GROUND - LOGGIA - 6), rect(BAS_X - 4, LOGGIA, BAS_W + 8, 6));
  let lunettes = '';
  let doors = '';
  let archivolts = '';
  BAY_X.forEach((x, i) => {
    const w = BAY_W[i];
    const r = w / 2;
    const spring = GROUND - PORTAL_H[i] + r;
    archivolts += archLine(x, GROUND, w, PORTAL_H[i]) + archLine(x + 5, GROUND, w - 10, PORTAL_H[i] - 5);
    lunettes += dome(x + r, spring, r - 9, r - 9);
    doors += rect(x + 10, spring + 2, w - 20, GROUND - spring - 2);
  });
  s.add('a-gold', lunettes);
  s.add('wo', doors);
  s.add('l', archivolts, line([[BAS_X - 4, LOGGIA + 2.5], [BAS_X + BAS_W + 4, LOGGIA + 2.5]]));
  // The four horses of St Mark on the loggia
  s.add('a-gold', horse(cx - 27, LOGGIA, 1), horse(cx - 9, LOGGIA, 1), horse(cx + 9, LOGGIA, -1), horse(cx + 27, LOGGIA, -1));

  // Torre dell'Orologio: archway, blue-and-gold clock, lion, and the two Moors with their bell
  const TX = 562;
  s.add('n', rect(500, 226, 32, 96), rect(592, 226, 23, 96), rect(TX - 30, 182, 60, 140), rect(TX - 32, 178, 64, 5));
  s.windows(windowGrid(R, 506, 238, 2, 2, 7, 16, 6, 14, 0.5, 'arch'));
  s.windows(windowGrid(R, 597, 238, 1, 2, 9, 16, 0, 14, 0.5, 'arch'));
  s.add('wo', archHole(TX - 14, GROUND, 28, 46));
  s.add('a-gold', circle(TX, 254, 17), archHole(TX - 7, 230, 14, 18));
  s.add('n deco-sky', circle(TX, 254, 12), rect(TX - 20, 190, 40, 18));
  s.add('l', line([[TX, 254], [TX + 7, 249]]), line([[TX, 254], [TX - 2, 245]]));
  s.add('a-gold', poly([[TX - 9, 204], [TX - 7, 197], [TX - 2, 196], [TX, 193], [TX + 5, 194], [TX + 4, 198], [TX + 9, 204]]));
  s.add('n', rect(TX - 4, 168, 8, 10));
  let moors = dome(TX, 168, 9, 11);
  for (const mx of [TX - 18, TX + 18]) {
    moors += poly([[mx - 4, 178], [mx - 5, 165], [mx - 3, 159], [mx + 3, 159], [mx + 5, 165], [mx + 4, 178]]) + circle(mx, 155, 3.5);
  }
  s.add('boat', moors);
  s.add('l', line([[TX - 15, 161], [TX - 9, 150]]), line([[TX + 15, 161], [TX + 9, 150]]));

  // Campanile di San Marco: brick shaft, white belfry, attic and green spire with the golden angel
  const CC = 1008;
  s.add('n a-brick', rect(CC - 21, 168, 42, GROUND - 168));
  s.add('l', repeat(4, CC - 13, 8.7, (x) => line([[x, 174], [x, 286]])));
  s.add('n', rect(CC - 25, 164, 50, 4), rect(CC - 24, 134, 48, 30), rect(CC - 25, 130, 50, 4), rect(CC - 22, 106, 44, 24));
  s.add('wo', repeat(4, CC - 20.5, 11, (x) => archHole(x, 160, 8, 22)));
  s.add('l', rect(CC - 14, 111, 28, 14));
  s.add('n a-green', cap(CC, 106, 44, 46));
  s.add('a-gold', poly([[CC - 2, 60], [CC, 50], [CC + 2, 60], [CC, 63]]));
  // Sansovino's Loggetta at its foot
  s.add('n', rect(CC - 36, 290, 72, 32), rect(CC - 38, 284, 76, 6));
  s.windows(windowGrid(R, CC - 28, 296, 3, 1, 14, 26, 7, 0, 0.6, 'arch'));

  // The paved square: travertine bands running towards the Basilica
  s.add('n a-sand', rect(XL, GROUND, XR - XL, 400 - GROUND));
  let paving = '';
  for (const y of [331, 346, 368, 396]) paving += line([[XL, y], [XR, y]]);
  const VP_Y = 300; // vanishing point above the portals
  for (let k = -5.5; k <= 5.5; k++) {
    const x = BAS_CX + k * 72;
    paving += line([[x, GROUND], [BAS_CX + ((x - BAS_CX) * (400 - VP_Y)) / (GROUND - VP_Y), 400]]);
  }
  s.add('l', paving);

  // Three flagpoles in front of the Basilica, and lamps along the arcades
  let poles = '';
  let flags = '';
  let bases = '';
  for (const fx of [BAS_CX - 100, BAS_CX, BAS_CX + 100]) {
    poles += line([[fx, 344], [fx, 134]]);
    flags += `M${fx} 136Q${fx + 7} 133 ${fx + 14} 137L${fx + 14} 146Q${fx + 7} 142 ${fx} 145Z`;
    bases += poly([[fx - 6, 352], [fx - 4, 342], [fx + 4, 342], [fx + 6, 352]]);
  }
  s.add('l', poles);
  s.add('n a-bridge', flags);
  s.add('n', bases);
  let lamps = '';
  let globes = '';
  for (const lx of [-900, -620, -340, -60, 120, 300, 470, 1180, 1360, 1540, 1820, 2100, 2380, 2620]) {
    lamps += line([[lx, 340], [lx, 296]]);
    globes += circle(lx, 292, 4);
  }
  s.add('l', lamps);
  s.add('lamp', globes);
  return s.svg();
}
