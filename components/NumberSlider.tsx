'use client';

import { useState, useEffect, useRef } from 'react';

interface NumberSliderProps {
  label: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (value: number) => void;
  /** Override decimal places shown. Defaults to auto-detected from step. */
  decimals?: number;
}

function autoDecimals(step: number): number {
  if (step >= 1) return 0;
  return String(step).split('.')[1]?.length ?? 2;
}

export default function NumberSlider({
  label,
  min,
  max,
  step = 1,
  value,
  onChange,
  decimals,
}: NumberSliderProps) {
  const dp = decimals ?? autoDecimals(step);
  const fmt = (v: number) => v.toFixed(dp);

  const [inputStr, setInputStr] = useState(fmt(value));
  const [focused, setFocused] = useState(false);
  const [flash, setFlash] = useState(false);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync input when slider moves (only when not focused)
  useEffect(() => {
    if (!focused) setInputStr(fmt(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, focused]);

  function commit(raw: string) {
    const num = parseFloat(raw);
    if (isNaN(num)) {
      setInputStr(fmt(value));
      return;
    }
    const clamped = Math.min(max, Math.max(min, num));
    if (Math.abs(clamped - num) > 1e-9) {
      // Out of range — flash red
      setFlash(true);
      if (flashTimer.current) clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => setFlash(false), 600);
    }
    onChange(clamped);
    setInputStr(fmt(clamped));
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const str = e.target.value;
    setInputStr(str);
    const num = parseFloat(str);
    if (!isNaN(num)) {
      onChange(Math.min(max, Math.max(min, num)));
    }
  }

  function handleBlur() {
    setFocused(false);
    commit(inputStr);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      (e.currentTarget as HTMLInputElement).blur();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(max, parseFloat(inputStr || String(value)) + step);
      onChange(next);
      setInputStr(fmt(next));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(min, parseFloat(inputStr || String(value)) - step);
      onChange(next);
      setInputStr(fmt(next));
    }
  }

  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="flex flex-col gap-1 py-1">
      {/* Label row */}
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[10px] uppercase tracking-widest select-none"
          style={{ color: 'var(--muted)' }}
        >
          {label}
        </span>
        {/* Editable number input */}
        <input
          type="number"
          value={inputStr}
          min={min}
          max={max}
          step={step}
          onChange={handleChange}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          style={{
            width: 52,
            textAlign: 'right',
            background: 'transparent',
            border: 'none',
            borderBottom: flash ? '1px solid #e55' : '1px solid var(--fg)',
            color: flash ? '#e55' : 'var(--fg)',
            fontFamily: 'var(--font-jetbrains), monospace',
            fontSize: 10,
            padding: '1px 2px',
            outline: 'none',
            // hide spinners
            MozAppearance: 'textfield',
            appearance: 'textfield',
            transition: 'border-color 0.15s, color 0.15s',
          }}
          aria-label={label}
        />
      </div>

      {/* Slider track */}
      <div className="relative h-4" style={{ cursor: 'pointer' }}>
        {/* Background track */}
        <div
          className="absolute top-1/2 left-0 right-0 h-px"
          style={{ background: 'var(--border)', transform: 'translateY(-50%)', pointerEvents: 'none' }}
        />
        {/* Filled portion */}
        <div
          className="absolute top-1/2 left-0 h-px"
          style={{
            background: 'var(--fg)',
            width: `${pct}%`,
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
          }}
        />
        {/* Handle */}
        <div
          className="absolute top-1/2"
          style={{
            left: `calc(${pct}% - 4px)`,
            transform: 'translateY(-50%)',
            width: 8,
            height: 12,
            background: 'var(--fg)',
            pointerEvents: 'none',
          }}
        />
        {/* Invisible range input on top for interaction */}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
          aria-label={label}
          style={{ margin: 0 }}
        />
      </div>
    </div>
  );
}
