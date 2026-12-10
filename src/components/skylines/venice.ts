import { Sketch, rng, rect, smooth, poly, gable, cap, onion, dome, archHole, pointedArch, windowGrid, shimmer, line, repeat, circle, houseRow, ridgePoints, wingShimmer, W, XL, XR } from './kit';

// Venice from the lagoon: Santa Maria della Salute on the left, the Campanile
// di San Marco, the Basilica's domes and the Doge's Palace, a gondola in front.
export function venice(): string {
  const s = new Sketch();
  const R = rng(3307);
  const RW = rng(3308); // the wings use their own numbers so the composition stays the same

  // Far: Giudecca and distant rooftops
  s.add('f', smooth([[0, 300], [180, 296], [360, 300], [520, 306]], 328));
  let far = '';
  for (let x = 1290; x < 1600; ) {
    const w = R.int(24, 40);
    far += gable(x, 326, w, R.int(30, 52), R.int(8, 14));
    x += w;
  }
  // Wings: Giudecca's low skyline to the west, more of Castello to the east
  far += houseRow(RW, XL + 120, -180, 326, { w: [22, 38], h: [24, 44], roofH: [8, 12], gap: [0, 14] }).d;
  far += houseRow(RW, W, XR, 326, { w: [24, 40], h: [30, 52], roofH: [8, 14], gap: [0, 8] }).d;
  far += rect(-640, 230, 16, 96) + cap(-632, 230, 18, 26); // a distant campanile on Giudecca
  s.add('f', smooth(ridgePoints(RW, XL, 0, 302, 4, { to: 300 }), 328), far);
  // San Giorgio Maggiore on its island: dome and campanile
  s.add('m', rect(1880, 274, 150, 52), poly([[1918, 274], [1955, 252], [1992, 274]]));
  s.add('m', rect(1932, 236, 46, 16), dome(1955, 236, 30, 34), rect(1950, 194, 10, 10), dome(1955, 194, 6, 8));
  s.add('m', rect(2070, 196, 22, 130), cap(2081, 196, 26, 34), rect(1860, 320, 300, 6));

  // Santa Maria della Salute
  s.add('n', rect(318, 262, 176, 64)); // octagonal base
  s.add('n', poly([[372, 262], [406, 236], [440, 262]])); // pediment
  s.add('n', rect(360, 214, 92, 48), dome(406, 214, 46, 50), rect(398, 152, 16, 14), dome(406, 152, 9, 10));
  s.add('n', rect(470, 228, 38, 34), dome(489, 228, 19, 22), rect(486, 196, 6, 10));
  s.add('n', rect(512, 198, 12, 64), cap(518, 198, 14, 22), rect(296, 210, 12, 52), cap(302, 210, 14, 22));
  let volutes = '';
  for (const vx of [360, 452]) volutes += `M${vx} 262a14 14 0 0 1 ${vx < 400 ? -14 : 14} -14`;
  s.add('l', volutes);
  s.windows(windowGrid(R, 372, 224, 6, 1, 8, 16, 6, 0, 0.6, 'arch'));
  s.add('wo', archHole(392, 326, 28, 42));
  s.windows(windowGrid(R, 330, 280, 3, 1, 9, 18, 10, 0, 0.5, 'arch'));
  s.windows(windowGrid(R, 440, 280, 3, 1, 9, 18, 10, 0, 0.5, 'arch'));

  // Campanile di San Marco
  s.add('n a-brick', rect(782, 160, 36, 166));
  s.add('n', rect(780, 128, 40, 32), rect(784, 106, 32, 22));
  s.add('n a-green', cap(800, 106, 34, 58));
  s.add('a-gold', poly([[797, 48], [800, 38], [803, 48], [800, 52]]));
  s.add('wo', repeat(3, 784, 12, (x) => archHole(x, 154, 8, 20)));
  s.add('l', repeat(5, 788, 6, (x) => line([[x, 168], [x, 322]])));

  // Basilica di San Marco: arched portals and five domes with lanterns
  s.add('n', rect(842, 262, 168, 64));
  s.add(
    'n',
    onion(872, 262, 16, 30),
    onion(926, 258, 24, 42),
    onion(982, 262, 16, 30),
    onion(900, 252, 12, 22),
    onion(954, 252, 12, 22),
  );
  s.add('l', line([[926, 216], [926, 204]]), line([[872, 232], [872, 224]]), line([[982, 232], [982, 224]]));
  s.add('wo', repeat(5, 850, 32, (x, i) => archHole(x, 326, i === 2 ? 30 : 22, i === 2 ? 46 : 38)));
  s.windows(windowGrid(R, 860, 270, 5, 1, 12, 10, 20, 0, 0.6, 'arch'));

  // Doge's Palace: two arcades below, patterned wall and windows above
  s.add('n', rect(1010, 300, 280, 26), rect(1010, 276, 280, 24));
  s.add('n a-pink', rect(1010, 232, 280, 44));
  s.add('wo', repeat(10, 1016, 27.6, (x) => archHole(x, 326, 18, 24)));
  s.add('wo', repeat(20, 1014, 13.8, (x) => pointedArch(x, 298, 8, 18)));
  s.windows(windowGrid(R, 1034, 242, 6, 1, 16, 24, 26, 0, 0.6, 'arch'));
  s.add('n', repeat(28, 1012, 10, (x) => cap(x + 3, 232, 6, 8)));

  // Quay
  s.add('m', rect(XL, 326, XR - XL, 6));

  // Lagoon
  s.add('wa', rect(XL, 332, XR - XL, 68));
  s.add('refl', rect(786, 334, 28, 10), rect(788, 348, 24, 7), rect(790, 360, 20, 5), rect(793, 370, 14, 3));

  // Mooring poles
  let poles = '';
  for (const px of [574, 590, 606]) poles += rect(px, 300, 6, 82);
  for (const px of [-880, -864, -460, -444, -428, 1720, 1736, 1752, 2360, 2376]) poles += rect(px, 304, 6, 74);
  s.add('n a-brick', poles);
  s.add('l', line([[574, 312], [580, 312]]), line([[590, 316], [596, 316]]), line([[606, 312], [612, 312]]));

  // Gondola with gondolier
  s.add('boat', 'M640 366Q700 382 800 380Q860 378 884 352L878 350Q850 368 790 370Q700 370 646 360Z');
  s.add('boat', 'M876 352l14 -14l4 2l-6 4l4 1l-5 3l4 1l-6 3z');
  s.add('boat', 'M660 362l-4 -12l3 -1z');
  s.add('l', line([[700, 366], [700, 341]]), line([[700, 347], [716, 357]]));
  s.add('l', line([[694, 330], [738, 384]]));
  s.add('boat', circle(700, 335, 5));

  s.add('sh', shimmer(R, 0, 1600, 338, 398, 60), wingShimmer(RW, 338, 398, 60));
  return s.svg();
}
