import { Sketch, rng, rect, smooth, poly, dome, windowGrid, tree, shimmer, line, repeat, circle, cap, ridgePoints, W, XL, XR, WINGS, type Pt } from './kit';

// The National Mall: the Lincoln Memorial on the left, the Washington Monument
// reflected in the pool, and the Capitol dome on the right.
export function washington(): string {
  const s = new Sketch();
  const R = rng(6607);
  const RW = rng(6608); // the wings use their own numbers so the composition stays the same

  // Far: the low, even roofline of the city behind the tree line
  const far: Pt[] = [[0, 340]];
  for (let x = 0; x < 1600; ) {
    const w = R.int(28, 84);
    const y = R.int(274, 298);
    far.push([x, y], [Math.min(1600, x + w), y]);
    x += w;
  }
  far.push([1600, 340]);
  s.add('f', poly(far));
  for (const [a, b] of WINGS) {
    const wing: Pt[] = [[a, 340]];
    for (let x = a; x < b; ) {
      const w = RW.int(28, 84);
      const y = RW.int(274, 298);
      wing.push([x, y], [Math.min(b, x + w), y]);
      x += w;
    }
    wing.push([b, 340]);
    s.add('f', poly(wing));
  }
  s.add('m', smooth([[0, 312], [120, 300], [240, 306], [360, 296], [500, 304], [640, 298], [800, 306], [940, 298], [1100, 306], [1260, 298], [1420, 304], [1600, 300]], 340));
  s.add('m', smooth(ridgePoints(RW, XL, 0, 302, 6, { to: 312 }, 120), 340), smooth(ridgePoints(RW, W, XR, 302, 6, { from: 300 }, 120), 340));

  // Lincoln Memorial
  s.add('n', rect(214, 326, 268, 14), rect(226, 314, 244, 12)); // steps
  s.add('n', rect(240, 262, 216, 52)); // colonnade wall
  s.add('l', repeat(15, 246, 14.4, (x) => line([[x, 266], [x, 312]])));
  s.add('n', rect(234, 244, 228, 18), rect(264, 230, 168, 14));

  // Washington Monument (floodlit at night)
  s.add('n glow', poly([[743, 340], [751, 78], [769, 78], [777, 340]]));
  s.add('n glow', cap(760, 78, 18, 26));
  s.add('beacon', circle(756, 84, 1.8), circle(764, 84, 1.8));

  // The Capitol
  s.add('n', rect(868, 288, 150, 52), rect(1102, 288, 150, 52)); // wings
  s.add('n', rect(1000, 270, 120, 70)); // centre block
  s.add('n', poly([[1028, 270], [1060, 252], [1092, 270]])); // pediment
  s.add('l', repeat(10, 1006, 12, (x) => line([[x, 274], [x, 336]])));
  s.add('l', repeat(12, 874, 12, (x) => line([[x, 296], [x, 336]])), repeat(12, 1108, 12, (x) => line([[x, 296], [x, 336]])));
  s.add('n glow', rect(1010, 222, 100, 48)); // lower drum (peristyle)
  s.add('l', repeat(12, 1014, 8.4, (x) => line([[x, 226], [x, 268]])));
  s.add('n glow', rect(1020, 204, 80, 18)); // upper drum
  s.add('n glow', dome(1060, 204, 44, 50)); // dome
  s.add('l', 'M1036 196Q1040 170 1052 158M1084 196Q1080 170 1068 158M1060 204V154');
  s.add('n glow', rect(1052, 130, 16, 24), dome(1060, 130, 9, 10)); // lantern
  s.add('n', poly([[1057, 120], [1060, 104], [1063, 120]])); // Statue of Freedom
  s.windows(windowGrid(R, 876, 300, 12, 2, 5, 8, 7, 10, 0.4));
  s.windows(windowGrid(R, 1110, 300, 12, 2, 5, 8, 7, 10, 0.4));

  // Elms along the Mall
  for (const tx of [120, 170, 520, 570, 620, 680, 840, 900, 1300, 1360, 1420, 1480]) s.tree(tree(R, tx, 344, R.range(15, 21)));
  for (const [a, b] of WINGS) {
    for (let tx = a + 40; tx < b - 20; tx += RW.chance(0.3) ? RW.int(130, 240) : RW.int(52, 70)) s.tree(tree(RW, tx, 344, RW.range(15, 21)));
  }

  // Ground and the Reflecting Pool, with the Monument's reflection
  s.add('m', rect(XL, 340, XR - XL, 60));
  s.add('wa', rect(120, 356, 1360, 32));
  s.add('refl', poly([[745, 356], [751, 388], [769, 388], [775, 356]]));
  s.add('sh', shimmer(R, 130, 1470, 360, 386, 34));
  return s.svg();
}
