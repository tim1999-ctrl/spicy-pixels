'use client';

import EffectRow from './EffectRow';
import { EFFECT_NAMES, type EffectName, type AllEffectParams } from '@/lib/effects';

interface LeftSidebarProps {
  hasImage: boolean;
  activeEffects: ReadonlySet<EffectName>;
  effectParams: AllEffectParams;
  onToggleEffect: (name: EffectName) => void;
  onParamChange: <K extends EffectName>(name: K, patch: Partial<AllEffectParams[K]>) => void;
  onAbout: () => void;
  onChangelog: () => void;
}

export default function LeftSidebar({
  hasImage,
  activeEffects,
  effectParams,
  onToggleEffect,
  onParamChange,
  onAbout,
  onChangelog,
}: LeftSidebarProps) {
  return (
    <aside
      className="flex flex-col h-full overflow-hidden"
      style={{
        width: 260,
        minWidth: 260,
        borderRight: '1px solid var(--border)',
        fontFamily: 'var(--font-jetbrains), monospace',
      }}
    >
      {/* Logo */}
      <div
        className="px-4 py-4 text-xs uppercase tracking-widest font-bold border-b"
        style={{ borderColor: 'var(--border)' }}
      >
        <span style={{ fontFamily: 'var(--font-rubik-burned), var(--font-jetbrains), monospace' }}>
          [*] SPICYPIXELS.APP
        </span>
      </div>

      {/* Effects header */}
      <div
        className="px-4 py-2 text-[10px] uppercase tracking-widest border-b"
        style={{ color: 'var(--muted)', borderColor: 'var(--border)' }}
      >
        /EFFECTS
      </div>

      {/* Effect list */}
      <div className="flex-1 overflow-y-auto px-3">
        {EFFECT_NAMES.map((name) => (
          <div
            key={name}
            style={{ opacity: hasImage ? 1 : 0.4, pointerEvents: hasImage ? 'auto' : 'none' }}
          >
            <EffectRow
              name={name}
              active={activeEffects.has(name)}
              params={effectParams[name]}
              onToggle={() => onToggleEffect(name)}
              onParamChange={onParamChange}
            />
          </div>
        ))}
      </div>

      {/* Bottom links */}
      <div
        className="border-t px-3 py-3 flex flex-col gap-0.5"
        style={{ borderColor: 'var(--border)' }}
      >
        {[
          { label: 'ABOUT', action: onAbout },
          { label: 'CHANGELOG', action: onChangelog },
        ].map(({ label, action }) => (
          <button
            key={label}
            className="flex items-center gap-2 text-[10px] uppercase tracking-widest py-1 text-left hover:opacity-60 transition-opacity"
            style={{ color: 'var(--muted)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
            onClick={action}
          >
            <span style={{ letterSpacing: 0 }}>[ ]</span>
            <span>{label}</span>
          </button>
        ))}
        <a
          href="https://instagram.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[10px] uppercase tracking-widest py-1 hover:opacity-60 transition-opacity"
          style={{ color: 'var(--muted)', textDecoration: 'none' }}
        >
          <span style={{ letterSpacing: 0 }}>[↗]</span>
          <span>FOLLOW ON INSTAGRAM</span>
        </a>
      </div>
    </aside>
  );
}
