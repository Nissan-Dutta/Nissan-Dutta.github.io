import { Sketch, rng, rect, smooth, poly, windowGrid, shimmer, line, quadAt, ridgePoints, wingShimmer, W, XL, XR, type Pt } from './kit';

// The Golden Gate: Marin Headlands on the left, the bridge's two towers and
// cables in international orange, the city's hills and the Transamerica Pyramid.
export function sanfrancisco(): string {
  const s = new Sketch();
  const R = rng(8807);
  const RW = rng(8808); // the wings use their own numbers so the composition stays the same

  // Far: Marin Headlands and the city's hills
  s.add('f', smooth([[0, 214], [110, 196], [240, 206], [360, 236], [480, 276], [600, 316], [660, 330]], 342));
  s.add('f', smooth([[1150, 330], [1230, 302], [1340, 284], [1460, 278], [1600, 288]], 342));
  // Wings: the Marin Headlands rising to the west (the bridge lands on them), the city to the east
  s.add('f', smooth(ridgePoints(RW, XL, 0, 196, 16, { to: 214 }), 342), smooth(ridgePoints(RW, W, XR, 280, 14, { from: 288 }), 342));
  s.add('m', smooth([[XL, 236], [-900, 228], [-700, 242], [-520, 262], [-380, 290], [-280, 314], [-200, 336], [-150, 342]], 342));
  let city = '';
  for (let x = 1240; x < 1600; ) {
    const w = R.int(16, 30);
    city += rect(x, R.int(236, 276), w, 80);
    x += w + R.int(2, 8);
  }
  for (let x = 1610; x < XR; ) {
    const w = RW.int(16, 30);
    city += rect(x, RW.int(240, 286), w, 80);
    x += w + RW.int(2, 10);
  }
  s.add('m', city);
  s.add('m', poly([[1404, 290], [1418, 182], [1432, 290]])); // Transamerica Pyramid
  s.windows(windowGrid(R, 1250, 252, 18, 2, 4, 5, 13, 8, 0.4));
  s.windows(windowGrid(RW, 1620, 262, 54, 2, 4, 5, 15, 8, 0.35));

  // The bay
  s.add('wa', rect(XL, 342, XR - XL, 58));

  // Main cables and suspenders
  const deckY = 312;
  const spans: [Pt, Pt, Pt][] = [
    [[40, 300], [380, 302], [560, 92]],
    [[560, 92], [830, 508], [1100, 92]],
    [[1100, 92], [1300, 302], [1640, 300]],
  ];
  let cables = '';
  let hangers = '';
  for (const [p0, p1, p2] of spans) {
    cables += `M${p0[0]} ${p0[1]}Q${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`;
    for (let t = 0.02; t < 1; t += 0.028) {
      const [x, y] = quadAt(p0, p1, p2, t);
      if (y < deckY - 4) hangers += line([[x, y], [x, deckY]]);
    }
  }
  s.add('hanger', hangers);
  s.add('cable', cables);

  // Deck and truss, from the headland on the left to the shore on the right
  const deck0 = -320;
  const deck1 = 1900;
  s.add('n a-bridge', rect(deck0, deckY, deck1 - deck0, 12));
  let truss = '';
  for (let x = deck0; x < deck1; x += 16) truss += `M${x} 324L${x + 8} 332L${x + 16} 324`;
  s.add('l', truss, line([[deck0, 332], [deck1, 332]]));
  // Anchorages where the main cables come down, and the piers of the approach spans
  s.add('n a-bridge', rect(24, 290, 34, 34), rect(1622, 290, 34, 34));
  s.add('n', rect(-200, 324, 18, 18), rect(1760, 324, 18, 24));
  // The deck runs into the shore on the city side: a low headland in the hills' colour hides its end
  // (no separate abutment block, which read as a stray white box).
  s.add('m', smooth([[1850, 342], [1880, 322], [1905, 306], [1960, 298], [2080, 296], [2200, 302], [2280, 342]], 342));

  // Towers: two legs with portal struts and a stepped top
  for (const cx of [560, 1100]) {
    const legs = rect(cx - 30, 92, 13, 250) + rect(cx + 17, 92, 13, 250);
    const struts = [112, 156, 208, 262].map((y) => rect(cx - 17, y, 34, y < 200 ? 10 : 12)).join('');
    const top = rect(cx - 32, 84, 64, 10) + rect(cx - 26, 76, 52, 8);
    s.add('n a-bridge', legs, struts, top);
    s.add('beacon', `M${cx - 2} 72h4v4h-4z`);
  }

  // A sailboat on the bay
  s.add('n', 'M820 372l54 0l-8 8l-40 0z', 'M848 370l0 -46l22 44z', 'M843 370l0 -34l-17 32z');
  s.add('sh', shimmer(R, 0, 1600, 346, 398, 56), wingShimmer(RW, 346, 398, 56));
  return s.svg();
}
