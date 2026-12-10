import { Sketch, rng, rect, poly, windowGrid, palm, shimmer, line, circle, repeat, wingShimmer, XL, XR, WINGS } from './kit';

// Miami Beach: Brickell towers in the distance, pastel Art Deco hotels on
// Ocean Drive (neon at night), palms, a lifeguard stand, the Atlantic.
export function miami(): string {
  const s = new Sketch();
  const R = rng(7703);
  const RW = rng(7704); // the wings use their own numbers so the composition stays the same

  // Far: downtown and Brickell towers
  let towers = '';
  for (let x = 60; x < 1560; ) {
    const w = R.int(26, 52);
    const top = R.int(110, 250);
    towers += R.chance(0.3)
      ? poly([[x, 312], [x, top + 16], [x + w / 2, top], [x + w, top + 16], [x + w, 312]])
      : rect(x, top, w, 312 - top);
    x += w + R.int(6, 30);
  }
  for (const [a, b] of [[XL + 20, 40], [1580, XR - 20]]) {
    for (let x = a; x < b; ) {
      const w = RW.int(26, 52);
      const top = RW.int(130, 260);
      towers += RW.chance(0.3)
        ? poly([[x, 312], [x, top + 16], [x + w / 2, top], [x + w, top + 16], [x + w, 312]])
        : rect(x, top, w, 312 - top);
      x += w + RW.int(10, 40);
    }
  }
  s.add('f', towers);

  // Art Deco hotels: pastel by day, neon outlines at night
  const hotels: { x: number; w: number; h: number; cls: string; fin?: boolean; tiers?: boolean; round?: boolean }[] = [
    { x: 300, w: 116, h: 94, cls: 'deco-pink', fin: true },
    { x: 416, w: 132, h: 80, cls: 'deco-mint', round: true },
    { x: 548, w: 142, h: 110, cls: 'deco-yellow', tiers: true },
    { x: 690, w: 122, h: 86, cls: 'deco-sky' },
    { x: 812, w: 150, h: 100, cls: 'deco-pink', fin: true },
    { x: 962, w: 128, h: 82, cls: 'deco-mint' },
    { x: 1090, w: 118, h: 92, cls: 'deco-yellow', round: true },
  ];
  const base = 334;
  for (const h of hotels) {
    const top = base - h.h;
    const body = h.round
      ? `M${h.x} ${base}V${top}H${h.x + h.w - 22}A22 22 0 0 1 ${h.x + h.w} ${top + 22}V${base}Z`
      : rect(h.x, top, h.w, h.h);
    s.add(`n ${h.cls}`, body);
    if (h.fin) {
      const cx = h.x + h.w / 2;
      s.add(`n ${h.cls}`, rect(cx - 9, top - 26, 18, 26), rect(cx - 5, top - 40, 10, 14));
      s.add('neon2', line([[cx, top - 40], [cx, base - 10]]));
    }
    if (h.tiers) {
      const cx = h.x + h.w / 2;
      s.add(`n ${h.cls}`, rect(cx - 36, top - 10, 72, 10), rect(cx - 24, top - 20, 48, 10), rect(cx - 12, top - 30, 24, 10));
      s.add('l', line([[cx, top - 30], [cx, top - 48]]));
    }
    // Eyebrow ledges and windows
    s.add('l', line([[h.x, top + 14], [h.x + h.w, top + 14]]), line([[h.x, base - 30], [h.x + h.w, base - 30]]));
    s.add('neon1', line([[h.x + 4, top + 2], [h.x + h.w - (h.round ? 22 : 4), top + 2]]));
    s.windows(windowGrid(R, h.x + 10, top + 22, Math.floor((h.w - 14) / 16), Math.max(1, Math.floor((h.h - 54) / 18)), 9, 10, 7, 8, 0.6));
  }
  // Wings: more of Ocean Drive, simpler façades
  const colours = ['deco-sky', 'deco-yellow', 'deco-pink', 'deco-mint'];
  for (const [a, b] of [[XL + 60, -80], [1420, XR - 60]]) {
    for (let x = a, i = 0; x < b; i++) {
      const w = RW.int(96, 140);
      const h = RW.int(64, 96);
      const top = base - h;
      s.add(`n ${colours[i % colours.length]}`, rect(x, top, w, h));
      s.add('l', line([[x, top + 14], [x + w, top + 14]]));
      s.add('neon1', line([[x + 4, top + 2], [x + w - 4, top + 2]]));
      s.windows(windowGrid(RW, x + 10, top + 22, Math.floor((w - 14) / 16), Math.max(1, Math.floor((h - 54) / 18)), 9, 10, 7, 8, 0.6));
      x += w + RW.int(70, 150);
    }
  }

  // Porthole windows
  s.add('w', circle(358, 304, 5), circle(870, 308, 5), circle(904, 308, 5));

  // Beach and lifeguard stand
  s.add('n a-sand', rect(XL, 334, XR - XL, 22));
  s.add('l', line([[1004, 352], [1010, 322]]), line([[1046, 352], [1040, 322]]), line([[960, 352], [1004, 330]]));
  s.add('n deco-pink', rect(996, 292, 58, 30));
  s.add('n deco-sky', poly([[990, 292], [1025, 276], [1060, 292]]));
  s.add('n deco-yellow', rect(1004, 300, 14, 14), rect(1032, 300, 14, 14));

  // Palms
  for (const [px, ph, lean] of [[170, 118, -8], [262, 96, 6], [470, 128, -6], [640, 104, 8], [760, 136, -4], [1160, 112, 6], [1262, 126, -8], [1340, 98, 4]] as const) {
    s.palm(palm(R, px, 350, ph, lean));
  }
  for (const [a, b] of WINGS) {
    for (let px = a + 40; px < b - 20; px += RW.int(70, 190)) s.palm(palm(RW, px, 350, RW.range(92, 132), RW.range(-8, 8)));
  }

  // The Atlantic, with a line of surf
  s.add('wa', rect(XL, 356, XR - XL, 44));
  s.add('foam', repeat((XR - XL) / 100, XL, 100, (x) => `M${x} 358q25 -4 50 0t50 0`));
  s.add('sh', shimmer(R, 0, 1600, 362, 398, 44), wingShimmer(RW, 362, 398, 44));
  return s.svg();
}
