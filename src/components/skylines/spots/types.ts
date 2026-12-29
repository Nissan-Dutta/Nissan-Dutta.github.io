/** One famous spot of a place, drawn with the skyline kit in the shared 1600 × 400 composition. */
export interface SpotDef {
  /** Stable id, unique within its place (used in URLs and the payload). */
  id: string;
  /** Name shown in the caption, as people know the spot. */
  name: string;
  /** Inner SVG markup (paths only). */
  draw: () => string;
}
