import { PALETTES, hotColorCSS, type Palette, type PaletteName } from './palettes';

// ─── Types ───────────────────────────────────────────────────────────────────

export type EffectName =
  | 'PALETTE'
  | 'SENSITIVITY'
  | 'NOISE'
  | 'SCAN LINES'
  | 'EDGE GLOW'
  | 'PIXELATE'
  | 'BLUR'
  | 'RETICLE'
  | 'HUD OVERLAY'
  | 'TEMP LABELS';

export const EFFECT_NAMES: EffectName[] = [
  'PALETTE',
  'SENSITIVITY',
  'NOISE',
  'SCAN LINES',
  'EDGE GLOW',
  'PIXELATE',
  'BLUR',
  'RETICLE',
  'HUD OVERLAY',
  'TEMP LABELS',
];

export interface GlobalParams {
  canvasSize: number;   // 256–2048 (long edge)
  brightness: number;  // -100 to +100
  contrast: number;    // -100 to +100
  gain: number;        // 0–200 (%)
  gamma: number;       // 0.1–3.0
  invert: boolean;
}

export interface AllEffectParams {
  PALETTE: { palette: PaletteName };
  SENSITIVITY: { min: number; max: number };
  NOISE: { intensity: number };
  'SCAN LINES': { spacing: number; opacity: number };
  'EDGE GLOW': { intensity: number; color: string };
  PIXELATE: { blockSize: number };
  BLUR: { radius: number };
  RETICLE: { size: number };
  'HUD OVERLAY': Record<never, never>;
  'TEMP LABELS': { count: number };
}

export const DEFAULT_EFFECT_PARAMS: AllEffectParams = {
  PALETTE: { palette: 'CLASSIC THERMAL' },
  SENSITIVITY: { min: 0, max: 100 },
  NOISE: { intensity: 15 },
  'SCAN LINES': { spacing: 4, opacity: 30 },
  'EDGE GLOW': { intensity: 60, color: '#ff8800' },
  PIXELATE: { blockSize: 6 },
  BLUR: { radius: 2 },
  RETICLE: { size: 80 },
  'HUD OVERLAY': {},
  'TEMP LABELS': { count: 3 },
};

export const DEFAULT_GLOBAL_PARAMS: GlobalParams = {
  canvasSize: 800,
  brightness: 0,
  contrast: 0,
  gain: 100,
  gamma: 1.0,
  invert: false,
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function clamp(v: number, lo = 0, hi = 255): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lum(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

// ─── Global params ────────────────────────────────────────────────────────────

function applyGlobalParams(imgData: ImageData, p: GlobalParams): ImageData {
  const d = new Uint8ClampedArray(imgData.data);
  const gainFactor = p.gain / 100;
  const contrastFactor = (259 * (p.contrast + 255)) / (255 * (259 - p.contrast));
  // Build gamma LUT
  const gammaLUT = new Uint8Array(256);
  for (let i = 0; i < 256; i++) {
    gammaLUT[i] = clamp(Math.round(255 * Math.pow(i / 255, 1 / p.gamma)));
  }

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    // Gain
    r = clamp(r * gainFactor);
    g = clamp(g * gainFactor);
    b = clamp(b * gainFactor);

    // Brightness
    r = clamp(r + p.brightness * 2.55);
    g = clamp(g + p.brightness * 2.55);
    b = clamp(b + p.brightness * 2.55);

    // Contrast
    r = clamp(contrastFactor * (r - 128) + 128);
    g = clamp(contrastFactor * (g - 128) + 128);
    b = clamp(contrastFactor * (b - 128) + 128);

    // Gamma
    r = gammaLUT[r];
    g = gammaLUT[g];
    b = gammaLUT[b];

    // Invert
    if (p.invert) {
      r = 255 - r;
      g = 255 - g;
      b = 255 - b;
    }

    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  return new ImageData(d, imgData.width, imgData.height);
}

// ─── Effect: PALETTE ──────────────────────────────────────────────────────────

function applyPalette(imgData: ImageData, params: AllEffectParams['PALETTE']): ImageData {
  const palette = PALETTES[params.palette];
  const d = new Uint8ClampedArray(imgData.data);
  for (let i = 0; i < d.length; i += 4) {
    const l = clamp(Math.round(lum(d[i], d[i + 1], d[i + 2])));
    const [r, g, b] = palette[l];
    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  return new ImageData(d, imgData.width, imgData.height);
}

// ─── Effect: SENSITIVITY ──────────────────────────────────────────────────────

function applySensitivity(imgData: ImageData, params: AllEffectParams['SENSITIVITY']): ImageData {
  const { min, max } = params;
  const lo = Math.round((min / 100) * 255);
  const hi = Math.round((max / 100) * 255);
  const range = hi - lo;
  if (range <= 0) return imgData;

  const d = new Uint8ClampedArray(imgData.data);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = clamp(Math.round(((d[i] - lo) / range) * 255));
    d[i + 1] = clamp(Math.round(((d[i + 1] - lo) / range) * 255));
    d[i + 2] = clamp(Math.round(((d[i + 2] - lo) / range) * 255));
  }
  return new ImageData(d, imgData.width, imgData.height);
}

// ─── Effect: NOISE ────────────────────────────────────────────────────────────

function applyNoise(imgData: ImageData, params: AllEffectParams['NOISE']): ImageData {
  const intensity = params.intensity * 1.2;
  const d = new Uint8ClampedArray(imgData.data);
  for (let i = 0; i < d.length; i += 4) {
    // Box-Muller approximation: sum of 4 uniforms → approx Gaussian
    const n =
      ((Math.random() + Math.random() + Math.random() + Math.random()) / 4 - 0.5) *
      2 *
      intensity;
    d[i] = clamp(d[i] + n);
    d[i + 1] = clamp(d[i + 1] + n);
    d[i + 2] = clamp(d[i + 2] + n);
  }
  return new ImageData(d, imgData.width, imgData.height);
}

// ─── Effect: SCAN LINES ───────────────────────────────────────────────────────

function applyScanLines(imgData: ImageData, params: AllEffectParams['SCAN LINES']): ImageData {
  const { spacing, opacity } = params;
  const d = new Uint8ClampedArray(imgData.data);
  const factor = 1 - opacity / 100;
  const w = imgData.width;
  for (let y = 0; y < imgData.height; y++) {
    if (y % spacing === 0) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        d[i] = Math.round(d[i] * factor);
        d[i + 1] = Math.round(d[i + 1] * factor);
        d[i + 2] = Math.round(d[i + 2] * factor);
      }
    }
  }
  return new ImageData(d, imgData.width, imgData.height);
}

// ─── Effect: BLUR (separable box blur) ────────────────────────────────────────

function applyBlur(imgData: ImageData, params: AllEffectParams['BLUR']): ImageData {
  const r = Math.round(params.radius);
  if (r <= 0) return imgData;
  const { width, height } = imgData;
  const src = imgData.data;

  // Horizontal pass
  const tmp = new Uint8ClampedArray(src.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rv = 0, gv = 0, bv = 0, av = 0;
      const count = r * 2 + 1;
      for (let dx = -r; dx <= r; dx++) {
        const nx = clamp(x + dx, 0, width - 1);
        const idx = (y * width + nx) * 4;
        rv += src[idx];
        gv += src[idx + 1];
        bv += src[idx + 2];
        av += src[idx + 3];
      }
      const out = (y * width + x) * 4;
      tmp[out] = rv / count;
      tmp[out + 1] = gv / count;
      tmp[out + 2] = bv / count;
      tmp[out + 3] = av / count;
    }
  }

  // Vertical pass
  const result = new Uint8ClampedArray(src.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let rv = 0, gv = 0, bv = 0, av = 0;
      const count = r * 2 + 1;
      for (let dy = -r; dy <= r; dy++) {
        const ny = clamp(y + dy, 0, height - 1);
        const idx = (ny * width + x) * 4;
        rv += tmp[idx];
        gv += tmp[idx + 1];
        bv += tmp[idx + 2];
        av += tmp[idx + 3];
      }
      const out = (y * width + x) * 4;
      result[out] = rv / count;
      result[out + 1] = gv / count;
      result[out + 2] = bv / count;
      result[out + 3] = av / count;
    }
  }

  return new ImageData(result, width, height);
}

// ─── Effect: PIXELATE ─────────────────────────────────────────────────────────

function applyPixelate(imgData: ImageData, params: AllEffectParams['PIXELATE']): ImageData {
  const bs = Math.max(1, Math.round(params.blockSize));
  if (bs <= 1) return imgData;
  const { width, height } = imgData;
  const src = imgData.data;
  const result = new Uint8ClampedArray(src);

  for (let by = 0; by < height; by += bs) {
    for (let bx = 0; bx < width; bx += bs) {
      let rv = 0, gv = 0, bv = 0, count = 0;
      const endY = Math.min(by + bs, height);
      const endX = Math.min(bx + bs, width);
      for (let y = by; y < endY; y++) {
        for (let x = bx; x < endX; x++) {
          const i = (y * width + x) * 4;
          rv += src[i];
          gv += src[i + 1];
          bv += src[i + 2];
          count++;
        }
      }
      const avgR = rv / count;
      const avgG = gv / count;
      const avgB = bv / count;
      for (let y = by; y < endY; y++) {
        for (let x = bx; x < endX; x++) {
          const i = (y * width + x) * 4;
          result[i] = avgR;
          result[i + 1] = avgG;
          result[i + 2] = avgB;
        }
      }
    }
  }
  return new ImageData(result, width, height);
}

// ─── Effect: EDGE GLOW ────────────────────────────────────────────────────────

function applyEdgeGlow(imgData: ImageData, params: AllEffectParams['EDGE GLOW']): ImageData {
  const { intensity, color } = params;
  const { width, height } = imgData;
  const src = imgData.data;

  // Parse hex color
  const er = parseInt(color.slice(1, 3), 16);
  const eg = parseInt(color.slice(3, 5), 16);
  const eb = parseInt(color.slice(5, 7), 16);
  const factor = intensity / 100;

  // Sobel edge detection on luminance
  const edges = new Float32Array(width * height);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const px = (py: number, px: number) => {
        const i = (py * width + px) * 4;
        return lum(src[i], src[i + 1], src[i + 2]);
      };
      const gx =
        -px(y - 1, x - 1) + px(y - 1, x + 1) +
        -2 * px(y, x - 1) + 2 * px(y, x + 1) +
        -px(y + 1, x - 1) + px(y + 1, x + 1);
      const gy =
        -px(y - 1, x - 1) - 2 * px(y - 1, x) - px(y - 1, x + 1) +
        px(y + 1, x - 1) + 2 * px(y + 1, x) + px(y + 1, x + 1);
      edges[y * width + x] = Math.min(255, Math.sqrt(gx * gx + gy * gy));
    }
  }

  const result = new Uint8ClampedArray(src);
  for (let i = 0; i < width * height; i++) {
    const e = (edges[i] / 255) * factor;
    const base = i * 4;
    result[base] = clamp(src[base] + er * e);
    result[base + 1] = clamp(src[base + 1] + eg * e);
    result[base + 2] = clamp(src[base + 2] + eb * e);
  }
  return new ImageData(result, width, height);
}

// ─── Overlay: RETICLE ─────────────────────────────────────────────────────────

function drawReticle(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  params: AllEffectParams['RETICLE'],
  palette: Palette | null,
): void {
  const color = palette ? hotColorCSS(palette) : '#00ff88';
  const s = params.size;
  const cx = width / 2;
  const cy = height / 2;
  const gap = 8;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.85;

  // Crosshair lines with gap
  ctx.beginPath();
  ctx.moveTo(cx - s / 2, cy);
  ctx.lineTo(cx - gap, cy);
  ctx.moveTo(cx + gap, cy);
  ctx.lineTo(cx + s / 2, cy);
  ctx.moveTo(cx, cy - s / 2);
  ctx.lineTo(cx, cy - gap);
  ctx.moveTo(cx, cy + gap);
  ctx.lineTo(cx, cy + s / 2);
  ctx.stroke();

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 2, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();

  // Corner brackets
  const cs = s * 0.18; // corner size
  const off = s * 0.45; // offset from center
  const corners: Array<[number, number, number, number, number, number]> = [
    [cx - off, cy - off, 1, 0, 0, 1],
    [cx + off, cy - off, -1, 0, 0, 1],
    [cx - off, cy + off, 1, 0, 0, -1],
    [cx + off, cy + off, -1, 0, 0, -1],
  ];
  for (const [x, y, sx, sy, ex, ey] of corners) {
    ctx.beginPath();
    ctx.moveTo(x + sx * cs, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + ey * cs);
    ctx.stroke();
  }

  ctx.restore();
}

// ─── Overlay: HUD OVERLAY ────────────────────────────────────────────────────

function drawHUD(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  recVisible: boolean,
  palette: Palette | null,
): void {
  const color = palette ? hotColorCSS(palette) : '#00ff88';
  const pad = 10;
  const fontSize = Math.max(9, Math.round(width * 0.018));

  ctx.save();
  ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.88;

  // Top-left
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('THERMAL CAM v1.0', pad, pad);

  // Top-right: REC
  ctx.textAlign = 'right';
  if (recVisible) {
    ctx.fillText('REC \u25CF', width - pad, pad);
  }

  // Bottom-left: fake coords
  const lat = (37.4219 + (Math.random() - 0.5) * 0.001).toFixed(4);
  const lon = (-122.0841 + (Math.random() - 0.5) * 0.001).toFixed(4);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText(`${lat}N  ${Math.abs(parseFloat(lon)).toFixed(4)}W`, pad, height - pad);

  // Bottom-right: fake battery
  ctx.textAlign = 'right';
  ctx.fillText('BAT 87%', width - pad, height - pad);

  ctx.restore();
}

// ─── Overlay: TEMP LABELS ─────────────────────────────────────────────────────

function drawTempLabels(
  ctx: CanvasRenderingContext2D,
  imgData: ImageData,
  width: number,
  height: number,
  params: AllEffectParams['TEMP LABELS'],
  palette: Palette | null,
): void {
  const color = palette ? hotColorCSS(palette) : '#00ff88';
  const count = Math.min(params.count, 5);
  const fontSize = Math.max(9, Math.round(width * 0.018));
  const sampleStep = Math.max(1, Math.round(Math.sqrt((width * height) / 5000)));
  const minDist = width * 0.12;

  // Sample luminance
  type Point = { x: number; y: number; l: number };
  const samples: Point[] = [];
  const d = imgData.data;
  for (let y = 0; y < height; y += sampleStep) {
    for (let x = 0; x < width; x += sampleStep) {
      const i = (y * width + x) * 4;
      const l = lum(d[i], d[i + 1], d[i + 2]);
      samples.push({ x, y, l });
    }
  }
  samples.sort((a, b) => b.l - a.l);

  // Pick top N well-separated points
  const picked: Point[] = [];
  for (const s of samples) {
    if (picked.length >= count) break;
    const tooClose = picked.some(
      (p) => Math.hypot(p.x - s.x, p.y - s.y) < minDist,
    );
    if (!tooClose) picked.push(s);
  }

  ctx.save();
  ctx.font = `bold ${fontSize}px "JetBrains Mono", monospace`;
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.9;

  for (const p of picked) {
    const temp = (60 + p.l * 0.55).toFixed(1);
    const label = `+${temp}\u00B0C`;
    const lx = p.x + 8;
    const ly = p.y - 4;

    // Cross marker
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath();
    ctx.moveTo(p.x - 5, p.y);
    ctx.lineTo(p.x + 5, p.y);
    ctx.moveTo(p.x, p.y - 5);
    ctx.lineTo(p.x, p.y + 5);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(p.x - 5, p.y);
    ctx.lineTo(p.x + 5, p.y);
    ctx.moveTo(p.x, p.y - 5);
    ctx.lineTo(p.x, p.y + 5);
    ctx.stroke();
    ctx.globalAlpha = 0.9;

    // Text with shadow
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(label, lx + 1, ly + 1);
    ctx.fillStyle = color;
    ctx.fillText(label, lx, ly);
  }

  ctx.restore();
}

// ─── Pipeline ─────────────────────────────────────────────────────────────────

export function runPipeline(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  activeEffects: ReadonlySet<EffectName>,
  params: AllEffectParams,
  globalParams: GlobalParams,
  recVisible: boolean,
): void {
  // Draw source image
  ctx.drawImage(image, 0, 0, width, height);

  // Get pixel data
  let imgData = ctx.getImageData(0, 0, width, height);

  // Global adjustments
  imgData = applyGlobalParams(imgData, globalParams);

  // Image-space effects (order matters)
  if (activeEffects.has('BLUR')) {
    imgData = applyBlur(imgData, params.BLUR);
  }
  if (activeEffects.has('PIXELATE')) {
    imgData = applyPixelate(imgData, params.PIXELATE);
  }
  if (activeEffects.has('SENSITIVITY')) {
    imgData = applySensitivity(imgData, params.SENSITIVITY);
  }
  if (activeEffects.has('PALETTE')) {
    imgData = applyPalette(imgData, params.PALETTE);
  }
  if (activeEffects.has('NOISE')) {
    imgData = applyNoise(imgData, params.NOISE);
  }
  if (activeEffects.has('SCAN LINES')) {
    imgData = applyScanLines(imgData, params['SCAN LINES']);
  }
  if (activeEffects.has('EDGE GLOW')) {
    imgData = applyEdgeGlow(imgData, params['EDGE GLOW']);
  }

  // Blit processed image
  ctx.putImageData(imgData, 0, 0);

  // Resolve active palette for overlay colors
  const activePalette: Palette | null = activeEffects.has('PALETTE')
    ? PALETTES[params.PALETTE.palette]
    : null;

  // Canvas overlays
  if (activeEffects.has('TEMP LABELS')) {
    drawTempLabels(ctx, imgData, width, height, params['TEMP LABELS'], activePalette);
  }
  if (activeEffects.has('RETICLE')) {
    drawReticle(ctx, width, height, params.RETICLE, activePalette);
  }
  if (activeEffects.has('HUD OVERLAY')) {
    drawHUD(ctx, width, height, recVisible, activePalette);
  }
}
