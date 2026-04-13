'use client';

import { useEffect, useRef } from 'react';
import { PALETTES } from '@/lib/palettes';

function smoothNoise(x: number, y: number, scale: number): number {
  const ix = Math.floor(x / scale);
  const iy = Math.floor(y / scale);
  const fx = x / scale - ix;
  const fy = y / scale - iy;

  const rand = (gx: number, gy: number): number => {
    const n = Math.sin(gx * 127.1 + gy * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };

  const v00 = rand(ix, iy);
  const v10 = rand(ix + 1, iy);
  const v01 = rand(ix, iy + 1);
  const v11 = rand(ix + 1, iy + 1);

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  return (
    v00 * (1 - ux) * (1 - uy) +
    v10 * ux * (1 - uy) +
    v01 * (1 - ux) * uy +
    v11 * ux * uy
  );
}

function fbm(x: number, y: number): number {
  return (
    smoothNoise(x, y, 40) * 0.5 +
    smoothNoise(x, y, 20) * 0.25 +
    smoothNoise(x, y, 10) * 0.125 +
    smoothNoise(x, y, 5) * 0.0625
  );
}

function gaussian(dx: number, dy: number, sx: number, sy: number): number {
  return Math.exp(-((dx * dx) / (2 * sx * sx) + (dy * dy) / (2 * sy * sy)));
}

export default function DemoThermal({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 640;
    const H = 480;
    canvas.width = W;
    canvas.height = H;

    const palette = PALETTES['IRON'];
    const imgData = ctx.createImageData(W, H);
    const d = imgData.data;

    // Body geometry (normalized)
    const cx = W * 0.5;
    const cy = H * 0.5;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        // Base temperature: cold background
        let temp = 0.04;

        // Add ambient room noise
        temp += fbm(x + 100, y + 200) * 0.06;

        // Torso — large warm oval
        const torsoContrib = gaussian(x - cx, y - (cy + 60), 75, 90) * 0.72;
        temp = Math.max(temp, torsoContrib);

        // Shoulders
        temp = Math.max(temp, gaussian(x - (cx - 80), y - (cy - 10), 30, 25) * 0.60);
        temp = Math.max(temp, gaussian(x - (cx + 80), y - (cy - 10), 30, 25) * 0.60);

        // Arms
        temp = Math.max(temp, gaussian(x - (cx - 95), y - cy, 18, 70) * 0.50);
        temp = Math.max(temp, gaussian(x - (cx + 95), y - cy, 18, 70) * 0.50);

        // Neck
        temp = Math.max(temp, gaussian(x - cx, y - (cy - 55), 18, 22) * 0.75);

        // Head — hottest region
        const headDist = gaussian(x - cx, y - (cy - 115), 48, 54);
        temp = Math.max(temp, headDist * 0.88);

        // Face hotspots: forehead, cheeks
        temp = Math.max(temp, gaussian(x - cx, y - (cy - 135), 22, 14) * 0.96);
        temp = Math.max(temp, gaussian(x - (cx - 22), y - (cy - 110), 14, 12) * 0.92);
        temp = Math.max(temp, gaussian(x - (cx + 22), y - (cy - 110), 14, 12) * 0.92);

        // Hands
        temp = Math.max(temp, gaussian(x - (cx - 102), y - (cy + 85), 14, 14) * 0.68);
        temp = Math.max(temp, gaussian(x - (cx + 102), y - (cy + 85), 14, 14) * 0.68);

        // Thermal micro-variation on body surface
        if (temp > 0.1) {
          temp += fbm(x * 1.5, y * 1.5) * 0.08 * (temp / 0.9);
        }

        // Clamp and convert to 0-255
        const lumVal = Math.min(255, Math.max(0, Math.round(temp * 255)));
        const [pr, pg, pb] = palette[lumVal];
        const idx = (y * W + x) * 4;
        d[idx] = pr;
        d[idx + 1] = pg;
        d[idx + 2] = pb;
        d[idx + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);

    // HUD overlay
    const fontSize = 11;
    ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
    const hotColor = `rgb(${palette[230][0]},${palette[230][1]},${palette[230][2]})`;
    ctx.fillStyle = hotColor;
    ctx.globalAlpha = 0.8;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('THERMAL CAM v1.0', 10, 10);
    ctx.textAlign = 'right';
    ctx.fillText('REC \u25CF', W - 10, 10);
    ctx.textBaseline = 'bottom';
    ctx.fillText('BAT 87%', W - 10, H - 10);
    ctx.textAlign = 'left';
    ctx.fillText('37.4219N  122.0841W', 10, H - 10);

    // Simple reticle
    ctx.strokeStyle = hotColor;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.7;
    const rcx = cx, rcy = cy - 110;
    const rs = 30, gap = 6;
    ctx.beginPath();
    ctx.moveTo(rcx - rs, rcy); ctx.lineTo(rcx - gap, rcy);
    ctx.moveTo(rcx + gap, rcy); ctx.lineTo(rcx + rs, rcy);
    ctx.moveTo(rcx, rcy - rs); ctx.lineTo(rcx, rcy - gap);
    ctx.moveTo(rcx, rcy + gap); ctx.lineTo(rcx, rcy + rs);
    ctx.stroke();
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
    />
  );
}
