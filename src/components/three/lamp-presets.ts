/**
 * Parameters of the procedural woven lamp, per pendant product. Pure data (no three.js import)
 * so pages can check `getLampPreset(slug)` without pulling the 3D chunk.
 *
 * `profile` = lathe silhouette from the bottom opening (t = 0) to the top (t = 1), as
 * [radius, t] pairs; the curve is interpolated smoothly between points.
 */
export type LampPreset = {
  profile: Array<[radius: number, t: number]>;
  height: number;
  ribs: number;
  helix: number;
  turns: number;
  rings: number[];
  strand: number;
  scale?: number;
  /** Centres (0..1) of tight horizontal woven bands. */
  bands?: number[];
  /** Height of each band, as a fraction of the lamp height. */
  bandWidth?: number;
  /** Number of wrapped rows per band. */
  bandRows?: number;
};

/** Hero "lampe tressée": an oval lantern, like the photo in the hero. */
export const heroLantern: LampPreset = {
  profile: [
    [0.5, 0],
    [0.76, 0.1],
    [0.9, 0.34],
    [0.9, 0.62],
    [0.74, 0.86],
    [0.42, 1],
  ],
  height: 2.2,
  ribs: 36,
  helix: 26,
  turns: 0.62,
  rings: [0.015, 0.985],
  strand: 0.0115,
  bands: [0.2, 0.47, 0.74],
  bandWidth: 0.045,
  bandRows: 4,
};

export const lampPresets: Record<string, LampPreset> = {
  "suspension-nacre": {
    profile: [
      [0.3, 0],
      [0.8, 0.14],
      [1.0, 0.45],
      [0.88, 0.78],
      [0.45, 0.96],
      [0.14, 1],
    ],
    height: 1.7,
    ribs: 30,
    helix: 20,
    turns: 0.6,
    rings: [0.02, 0.98],
    strand: 0.013,
    bands: [0.3, 0.55, 0.8],
    bandWidth: 0.035,
    bandRows: 3,
  },
  "suspension-dome": {
    profile: [
      [1.05, 0],
      [1.02, 0.2],
      [0.86, 0.55],
      [0.5, 0.86],
      [0.12, 1],
    ],
    height: 1.05,
    ribs: 34,
    helix: 24,
    turns: 0.5,
    rings: [0.02, 0.45],
    strand: 0.013,
  },
  "suspension-cloche": {
    profile: [
      [0.98, 0],
      [0.86, 0.12],
      [0.62, 0.4],
      [0.5, 0.72],
      [0.32, 0.94],
      [0.1, 1],
    ],
    height: 1.4,
    ribs: 28,
    helix: 18,
    turns: 0.55,
    rings: [0.02, 0.2, 0.7],
    strand: 0.013,
  },
  "suspension-panier": {
    profile: [
      [0.82, 0],
      [0.84, 0.3],
      [0.8, 0.72],
      [0.62, 0.94],
      [0.12, 1],
    ],
    height: 1.15,
    ribs: 26,
    helix: 26,
    turns: 0.9,
    rings: [0.02, 0.35, 0.7],
    strand: 0.015,
  },
  "suspension-geante-raphia": {
    profile: [
      [0.55, 0],
      [1.12, 0.22],
      [1.25, 0.52],
      [1.02, 0.84],
      [0.2, 1],
    ],
    height: 1.9,
    ribs: 40,
    helix: 30,
    turns: 0.7,
    rings: [0.02, 0.5],
    strand: 0.016,
    scale: 0.82,
  },
};

export function getLampPreset(slug: string): LampPreset | undefined {
  return lampPresets[slug];
}
