'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import { runPipeline, type EffectName, type AllEffectParams, type GlobalParams } from '@/lib/effects';
import { exportCanvas } from '@/lib/export';

interface CanvasProps {
  image: HTMLImageElement;
  filename: string;
  activeEffects: ReadonlySet<EffectName>;
  effectParams: AllEffectParams;
  globalParams: GlobalParams;
  onNewImage: () => void;
  onReset: () => void;
}

export default function Canvas({
  image,
  filename,
  activeEffects,
  effectParams,
  globalParams,
  onNewImage,
  onReset,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const [recVisible, setRecVisible] = useState(true);

  // REC blink
  useEffect(() => {
    if (!activeEffects.has('HUD OVERLAY')) return;
    const id = setInterval(() => setRecVisible((v) => !v), 500);
    return () => clearInterval(id);
  }, [activeEffects]);

  // Calculate display size (fit within container)
  const getSize = useCallback(() => {
    const size = globalParams.canvasSize;
    const aspect = image.naturalWidth / image.naturalHeight;
    if (aspect >= 1) {
      return { w: size, h: Math.round(size / aspect) };
    }
    return { w: Math.round(size * aspect), h: size };
  }, [image, globalParams.canvasSize]);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const { w, h } = getSize();
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    runPipeline(ctx, image, w, h, activeEffects, effectParams, globalParams, recVisible);
  }, [image, activeEffects, effectParams, globalParams, recVisible, getSize]);

  useEffect(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      render();
      rafRef.current = null;
    });
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [render]);

  const { w, h } = getSize();
  const dims = `${image.naturalWidth} × ${image.naturalHeight}`;

  function btnStyle(hover = false) {
    return {
      fontFamily: 'var(--font-jetbrains), monospace',
      fontSize: 11,
      textTransform: 'uppercase' as const,
      letterSpacing: '0.1em',
      padding: '6px 14px',
      border: '1px solid var(--fg)',
      cursor: 'pointer',
      background: hover ? 'var(--fg)' : 'transparent',
      color: hover ? 'var(--bg)' : 'var(--fg)',
      borderRadius: 0,
      transition: 'background 0.12s, color 0.12s',
    };
  }

  return (
    <div className="flex flex-col items-center gap-3 h-full overflow-hidden py-4">
      {/* File info */}
      <div className="flex items-center gap-4 text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
        <span>{filename}</span>
        <span style={{ color: 'var(--border)' }}>|</span>
        <span>{dims}</span>
        <span style={{ color: 'var(--border)' }}>|</span>
        <span>{w} × {h} output</span>
      </div>

      {/* Canvas */}
      <div
        className="flex-1 flex items-center justify-center overflow-hidden"
        style={{ maxWidth: '100%' }}
      >
        <canvas
          ref={canvasRef}
          style={{
            maxWidth: '100%',
            maxHeight: '100%',
            display: 'block',
            imageRendering: effectParams.PIXELATE.blockSize > 2 && activeEffects.has('PIXELATE')
              ? 'pixelated'
              : 'auto',
          }}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {(['png', 'jpg'] as const).map((fmt) => (
          <button
            key={fmt}
            style={btnStyle()}
            onMouseEnter={(e) => Object.assign((e.currentTarget as HTMLElement).style, btnStyle(true))}
            onMouseLeave={(e) => Object.assign((e.currentTarget as HTMLElement).style, btnStyle(false))}
            onClick={() => {
              const c = canvasRef.current;
              if (c) exportCanvas(c, fmt, filename.replace(/\.[^.]+$/, ''));
            }}
          >
            [ EXPORT {fmt.toUpperCase()} ]
          </button>
        ))}
        <button
          style={btnStyle()}
          onMouseEnter={(e) => Object.assign((e.currentTarget as HTMLElement).style, btnStyle(true))}
          onMouseLeave={(e) => Object.assign((e.currentTarget as HTMLElement).style, btnStyle(false))}
          onClick={onReset}
        >
          [ RESET ]
        </button>
        <button
          style={btnStyle()}
          onMouseEnter={(e) => Object.assign((e.currentTarget as HTMLElement).style, btnStyle(true))}
          onMouseLeave={(e) => Object.assign((e.currentTarget as HTMLElement).style, btnStyle(false))}
          onClick={onNewImage}
        >
          [ NEW IMAGE ]
        </button>
      </div>
    </div>
  );
}
