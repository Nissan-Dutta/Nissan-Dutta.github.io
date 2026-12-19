// Shared Salzburg pieces for the spot drawings: Hohensalzburg fortress and an
// ellipse helper, drawn at any size so they can sit in the distance.
import { Sketch, type Rng, poly, onion, windowGrid, type Pt } from '../kit';

/** Closed ellipse path (for fountain basins seen in perspective). */
export function ellipse(cx: number, cy: number, rx: number, ry: number): string {
  const r = (v: number) => Math.round(v * 10) / 10;
  return `M${r(cx - rx)} ${r(cy)}A${r(rx)} ${r(ry)} 0 1 0 ${r(cx + rx)} ${r(cy)}A${r(rx)} ${r(ry)} 0 1 0 ${r(cx - rx)} ${r(cy)}Z`;
}

/**
 * Hohensalzburg as in the city drawing, scaled by `k`. `cx` is the centre of
 * the outer wall and `base` the foot of the wall on the hilltop.
 */
export function fortress(s: Sketch, R: Rng, cx: number, base: number, k: number): void {
  // Coordinates below are the city drawing's (wall 742..1104 at y 252).
  const X = (x: number) => cx + (x - 923) * k;
  const Y = (y: number) => base + (y - 252) * k;
  const P = (pts: Pt[]) => poly(pts.map(([x, y]) => [X(x), Y(y)] as Pt));
  const box = (x: number, y: number, w: number, h: number) => P([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

  s.add('n', P([[742, 252], [760, 214], [1090, 214], [1104, 252]])); // outer wall
  s.add('n', box(790, 186, 96, 32), box(1000, 190, 80, 28)); // bastions
  s.add('n', box(872, 150, 132, 66), P([[872, 150], [938, 128], [1004, 150]])); // Hoher Stock
  s.add('n', box(842, 128, 26, 90), P([[840, 128], [855, 94], [870, 128]])); // keep with pointed roof
  s.add('n', box(1012, 140, 22, 52), onion(X(1023), Y(140), 12 * k, 26 * k)); // tower with cupola
  let crenels = '';
  for (let x = 790; x < 886; x += 12) crenels += box(x, 180, 7, 6);
  for (let x = 1000; x < 1080; x += 12) crenels += box(x, 184, 7, 6);
  s.add('n', crenels);
  s.windows(windowGrid(R, X(884), Y(164), 8, 2, 7 * k, 9 * k, 8 * k, 12 * k, 0.55));
  s.windows(windowGrid(R, X(800), Y(196), 6, 1, 6 * k, 8 * k, 9 * k, 0, 0.5));
  s.windows(windowGrid(R, X(1010), Y(198), 5, 1, 6 * k, 8 * k, 9 * k, 0, 0.5));
}
