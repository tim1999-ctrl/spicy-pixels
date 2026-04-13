'use client';

import NumberSlider from './NumberSlider';
import { PALETTE_NAMES, type PaletteName } from '@/lib/palettes';
import type { EffectName, AllEffectParams } from '@/lib/effects';

interface EffectRowProps {
  name: EffectName;
  active: boolean;
  params: AllEffectParams[EffectName];
  onToggle: () => void;
  onParamChange: <K extends EffectName>(name: K, patch: Partial<AllEffectParams[K]>) => void;
}

export default function EffectRow({ name, active, params, onToggle, onParamChange }: EffectRowProps) {
  const checkbox = active ? '[*]' : '[ ]';

  function patch<K extends EffectName>(p: Partial<AllEffectParams[K]>) {
    onParamChange(name as K, p as Partial<AllEffectParams[K]>);
  }

  return (
    <div className="border-b" style={{ borderColor: 'var(--border)' }}>
      <button
        className="flex items-center gap-2 w-full py-2 px-1 text-xs uppercase tracking-widest text-left transition-opacity hover:opacity-70"
        style={{
          fontFamily: 'var(--font-jetbrains), monospace',
          color: active ? 'var(--fg)' : 'var(--muted)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
        }}
        onClick={onToggle}
      >
        <span style={{ letterSpacing: 0 }}>{checkbox}</span>
        <span>{name}</span>
      </button>

      <div className={`effect-params px-1 pb-2 ${active ? 'expanded' : 'collapsed'}`}>
        {renderParams(name, params, patch)}
      </div>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function renderParams(name: EffectName, params: any, patch: (p: Record<string, unknown>) => void) {
  switch (name) {
    case 'PALETTE': {
      const p = params as AllEffectParams['PALETTE'];
      return (
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
            PALETTE
          </span>
          <div className="flex flex-wrap gap-1">
            {PALETTE_NAMES.map((pal: PaletteName) => (
              <button
                key={pal}
                className="text-[9px] px-1.5 py-0.5 uppercase tracking-wide transition-colors"
                style={{
                  fontFamily: 'var(--font-jetbrains), monospace',
                  background: p.palette === pal ? 'var(--fg)' : 'transparent',
                  color: p.palette === pal ? 'var(--bg)' : 'var(--muted)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  borderRadius: 0,
                }}
                onClick={() => patch({ palette: pal })}
              >
                {pal}
              </button>
            ))}
          </div>
        </div>
      );
    }
    case 'SENSITIVITY': {
      const p = params as AllEffectParams['SENSITIVITY'];
      return (
        <div className="flex flex-col gap-1">
          <NumberSlider label="MIN" min={0} max={100} value={p.min} onChange={(v) => patch({ min: v })} decimals={0} />
          <NumberSlider label="MAX" min={0} max={100} value={p.max} onChange={(v) => patch({ max: v })} decimals={0} />
        </div>
      );
    }
    case 'NOISE': {
      const p = params as AllEffectParams['NOISE'];
      return (
        <NumberSlider label="INTENSITY" min={0} max={100} value={p.intensity} onChange={(v) => patch({ intensity: v })} decimals={0} />
      );
    }
    case 'SCAN LINES': {
      const p = params as AllEffectParams['SCAN LINES'];
      return (
        <div className="flex flex-col gap-1">
          <NumberSlider label="SPACING" min={2} max={20} value={p.spacing} onChange={(v) => patch({ spacing: v })} decimals={0} />
          <NumberSlider label="OPACITY" min={0} max={100} value={p.opacity} onChange={(v) => patch({ opacity: v })} decimals={0} />
        </div>
      );
    }
    case 'EDGE GLOW': {
      const p = params as AllEffectParams['EDGE GLOW'];
      return (
        <div className="flex flex-col gap-2">
          <NumberSlider label="INTENSITY" min={0} max={100} value={p.intensity} onChange={(v) => patch({ intensity: v })} decimals={0} />
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)', minWidth: 80 }}>EDGE COLOR</span>
            <input
              type="color"
              value={p.color}
              onChange={(e) => patch({ color: e.target.value })}
              title="Edge glow color"
            />
            <span className="text-[10px] font-mono" style={{ color: 'var(--muted)' }}>{p.color}</span>
          </div>
        </div>
      );
    }
    case 'PIXELATE': {
      const p = params as AllEffectParams['PIXELATE'];
      return (
        <NumberSlider label="BLOCK SIZE" min={1} max={32} value={p.blockSize} onChange={(v) => patch({ blockSize: Math.round(v) })} decimals={0} />
      );
    }
    case 'BLUR': {
      const p = params as AllEffectParams['BLUR'];
      return (
        <NumberSlider label="RADIUS" min={0} max={20} value={p.radius} onChange={(v) => patch({ radius: v })} decimals={0} />
      );
    }
    case 'RETICLE': {
      const p = params as AllEffectParams['RETICLE'];
      return (
        <NumberSlider label="SIZE" min={20} max={200} value={p.size} onChange={(v) => patch({ size: v })} decimals={0} />
      );
    }
    case 'HUD OVERLAY':
      return (
        <p className="text-[10px]" style={{ color: 'var(--muted)' }}>
          Overlays THERMAL CAM HUD, REC indicator, coordinates, and battery level.
        </p>
      );
    case 'TEMP LABELS': {
      const p = params as AllEffectParams['TEMP LABELS'];
      return (
        <NumberSlider label="LABELS" min={1} max={5} value={p.count} onChange={(v) => patch({ count: Math.round(v) })} decimals={0} />
      );
    }
  }
}
