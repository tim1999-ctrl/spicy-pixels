'use client';

import DemoThermal from './DemoThermal';
import NumberSlider from './NumberSlider';
import type { GlobalParams } from '@/lib/effects';

interface RightPanelProps {
  hasImage: boolean;
  globalParams: GlobalParams;
  onGlobalChange: (patch: Partial<GlobalParams>) => void;
}

export default function RightPanel({ hasImage, globalParams, onGlobalChange }: RightPanelProps) {
  if (!hasImage) {
    return (
      <div
        className="flex-1 h-full overflow-hidden"
        style={{ minWidth: 0, borderLeft: '1px solid var(--border)' }}
      >
        <DemoThermal className="w-full h-full" />
      </div>
    );
  }

  return (
    <aside
      className="h-full overflow-y-auto"
      style={{
        width: 260,
        minWidth: 260,
        borderLeft: '1px solid var(--border)',
        fontFamily: 'var(--font-jetbrains), monospace',
      }}
    >
      <div
        className="px-4 py-2 text-[10px] uppercase tracking-widest border-b"
        style={{ color: 'var(--muted)', borderColor: 'var(--border)' }}
      >
        /SETTINGS
      </div>

      <div className="px-3 py-3 flex flex-col gap-2">
        <NumberSlider
          label="CANVAS SIZE"
          min={256}
          max={2048}
          step={64}
          value={globalParams.canvasSize}
          onChange={(v) => onGlobalChange({ canvasSize: v })}
          decimals={0}
        />
        <NumberSlider
          label="BRIGHTNESS"
          min={-100}
          max={100}
          step={1}
          value={globalParams.brightness}
          onChange={(v) => onGlobalChange({ brightness: v })}
          decimals={0}
        />
        <NumberSlider
          label="CONTRAST"
          min={-100}
          max={100}
          step={1}
          value={globalParams.contrast}
          onChange={(v) => onGlobalChange({ contrast: v })}
          decimals={0}
        />
        <NumberSlider
          label="GAIN"
          min={0}
          max={200}
          step={1}
          value={globalParams.gain}
          onChange={(v) => onGlobalChange({ gain: v })}
          decimals={0}
        />
        <NumberSlider
          label="GAMMA"
          min={0.1}
          max={3.0}
          step={0.05}
          value={globalParams.gamma}
          onChange={(v) => onGlobalChange({ gamma: v })}
          decimals={2}
        />

        <div className="flex items-center justify-between py-2 border-t" style={{ borderColor: 'var(--border)' }}>
          <span className="text-[10px] uppercase tracking-widest" style={{ color: 'var(--muted)' }}>
            INVERT
          </span>
          <button
            className="text-xs uppercase tracking-widest transition-opacity hover:opacity-70"
            style={{
              fontFamily: 'inherit',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--fg)',
              letterSpacing: 0,
            }}
            onClick={() => onGlobalChange({ invert: !globalParams.invert })}
          >
            {globalParams.invert ? '[*]' : '[ ]'}
          </button>
        </div>
      </div>
    </aside>
  );
}
