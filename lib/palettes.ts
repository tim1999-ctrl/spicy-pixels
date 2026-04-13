export type RGB = readonly [number, number, number];
export type Palette = RGB[];

export type PaletteName =
  | 'CLASSIC THERMAL'
  | 'IRON'
  | 'RAINBOW'
  | 'ARCTIC'
  | 'LAVA'
  | 'WHITE HOT'
  | 'BLACK HOT'
  | 'NIGHT VISION'
  | 'INFERNO'
  | 'VIRIDIS'
  | 'PLASMA'
  | 'PREDATOR'
  | 'ICE';

export const PALETTE_NAMES: PaletteName[] = [
  'CLASSIC THERMAL',
  'IRON',
  'RAINBOW',
  'ARCTIC',
  'LAVA',
  'WHITE HOT',
  'BLACK HOT',
  'NIGHT VISION',
  'INFERNO',
  'VIRIDIS',
  'PLASMA',
  'PREDATOR',
  'ICE',
];

function lerp(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ] as const;
}

type Stop = readonly [number, RGB];

function buildPalette(stops: readonly Stop[]): Palette {
  const palette: Palette = new Array(256);
  for (let i = 0; i < 256; i++) {
    const t = i / 255;
    let lower: Stop = stops[0];
    let upper: Stop = stops[stops.length - 1];
    for (let j = 0; j < stops.length - 1; j++) {
      if (t >= stops[j][0] && t <= stops[j + 1][0]) {
        lower = stops[j];
        upper = stops[j + 1];
        break;
      }
    }
    const range = upper[0] - lower[0];
    const localT = range === 0 ? 0 : (t - lower[0]) / range;
    // Smoothstep for less banding between stops
    const smooth = localT * localT * (3 - 2 * localT);
    palette[i] = lerp(lower[1], upper[1], smooth);
  }
  return palette;
}

// ─── Palettes ─────────────────────────────────────────────────────────────────

// CLASSIC THERMAL: realistic FLIR-style — deep blue → purple → crimson → red → orange → yellow → white
const CLASSIC_THERMAL = buildPalette([
  [0,    [0,   0,   80]],
  [0.12, [10,  0,   130]],
  [0.25, [70,  0,   160]],
  [0.38, [140, 0,   100]],
  [0.5,  [200, 10,  10]],
  [0.62, [240, 60,  0]],
  [0.74, [255, 140, 0]],
  [0.86, [255, 220, 20]],
  [0.94, [255, 248, 140]],
  [1.0,  [255, 255, 255]],
] as const);

// IRON: black → purple → red → orange → yellow → white
const IRON = buildPalette([
  [0,    [0,   0,   0]],
  [0.2,  [50,  0,   80]],
  [0.4,  [160, 0,   30]],
  [0.6,  [220, 60,  0]],
  [0.8,  [240, 180, 0]],
  [0.95, [255, 240, 80]],
  [1.0,  [255, 255, 255]],
] as const);

// RAINBOW: full visible spectrum
const RAINBOW = buildPalette([
  [0,    [0,   0,   140]],
  [0.15, [0,   60,  220]],
  [0.3,  [0,   180, 255]],
  [0.45, [0,   240, 100]],
  [0.6,  [100, 255, 0]],
  [0.75, [255, 220, 0]],
  [0.9,  [255, 80,  0]],
  [1.0,  [255, 0,   0]],
] as const);

// ARCTIC: deep navy → blue → cyan → white
const ARCTIC = buildPalette([
  [0,    [0,   0,   60]],
  [0.3,  [0,   40,  160]],
  [0.55, [0,   140, 220]],
  [0.75, [40,  210, 240]],
  [0.9,  [160, 240, 255]],
  [1.0,  [255, 255, 255]],
] as const);

// LAVA: black → red → orange → yellow → white
const LAVA = buildPalette([
  [0,    [0,   0,   0]],
  [0.3,  [120, 0,   0]],
  [0.55, [220, 30,  0]],
  [0.75, [255, 140, 0]],
  [0.92, [255, 230, 60]],
  [1.0,  [255, 255, 255]],
] as const);

// WHITE HOT
const WHITE_HOT = buildPalette([
  [0,   [0,   0,   0]],
  [1.0, [255, 255, 255]],
] as const);

// BLACK HOT
const BLACK_HOT = buildPalette([
  [0,   [255, 255, 255]],
  [1.0, [0,   0,   0]],
] as const);

// NIGHT VISION: black → dark green → bright green
const NIGHT_VISION = buildPalette([
  [0,    [0,  0,   0]],
  [0.4,  [0,  60,  10]],
  [0.7,  [0,  160, 30]],
  [0.9,  [0,  230, 60]],
  [1.0,  [60, 255, 100]],
] as const);

// INFERNO: matplotlib-inspired black → deep purple → orange → yellow
const INFERNO = buildPalette([
  [0,    [0,   0,   4]],
  [0.2,  [40,  11,  84]],
  [0.4,  [101, 21,  110]],
  [0.6,  [180, 54,  60]],
  [0.78, [237, 121, 20]],
  [0.92, [252, 206, 37]],
  [1.0,  [252, 255, 164]],
] as const);

// VIRIDIS: matplotlib-inspired purple → teal → green → yellow
const VIRIDIS = buildPalette([
  [0,    [68,  1,   84]],
  [0.25, [59,  82,  139]],
  [0.5,  [33,  145, 140]],
  [0.75, [94,  201, 98]],
  [1.0,  [253, 231, 37]],
] as const);

// PLASMA: matplotlib-inspired blue → pink → yellow
const PLASMA = buildPalette([
  [0,    [13,  8,   135]],
  [0.25, [126, 3,   168]],
  [0.5,  [204, 71,  120]],
  [0.75, [248, 149, 64]],
  [1.0,  [240, 249, 33]],
] as const);

// PREDATOR: movie-style heat vision — dark → green → yellow → hot orange/red
const PREDATOR = buildPalette([
  [0,    [0,   5,   0]],
  [0.25, [0,   70,  10]],
  [0.5,  [0,   190, 20]],
  [0.68, [80,  230, 0]],
  [0.82, [220, 255, 0]],
  [0.93, [255, 120, 0]],
  [1.0,  [255, 20,  0]],
] as const);

// ICE: deep navy → blue → cyan → white
const ICE = buildPalette([
  [0,    [0,   0,   50]],
  [0.25, [0,   20,  110]],
  [0.5,  [0,   90,  200]],
  [0.7,  [0,   200, 240]],
  [0.88, [140, 235, 255]],
  [1.0,  [255, 255, 255]],
] as const);

// ─── Exports ──────────────────────────────────────────────────────────────────

export const PALETTES: Record<PaletteName, Palette> = {
  'CLASSIC THERMAL': CLASSIC_THERMAL,
  IRON,
  RAINBOW,
  ARCTIC,
  LAVA,
  'WHITE HOT': WHITE_HOT,
  'BLACK HOT': BLACK_HOT,
  'NIGHT VISION': NIGHT_VISION,
  INFERNO,
  VIRIDIS,
  PLASMA,
  PREDATOR,
  ICE,
};

/** Returns the RGB color at index 230 — a vivid "hot" color for overlays */
export function getHotColor(palette: Palette): RGB {
  return palette[230];
}

export function hotColorCSS(palette: Palette): string {
  const [r, g, b] = getHotColor(palette);
  return `rgb(${r},${g},${b})`;
}
