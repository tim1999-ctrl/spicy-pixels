'use client';

interface SliderProps {
  label: string;
  min: number;
  max: number;
  value: number;
  step?: number;
  onChange: (value: number) => void;
  displayValue?: (v: number) => string;
}

export default function Slider({
  label,
  min,
  max,
  value,
  step = 1,
  onChange,
  displayValue,
}: SliderProps) {
  const pct = Math.round(((value - min) / (max - min)) * 10);
  const filled = '='.repeat(pct);
  const empty = ' '.repeat(10 - pct);
  const track = `[${filled}${empty}]`;
  const display = displayValue ? displayValue(value) : String(Math.round(value));

  return (
    <div className="flex flex-col gap-1 py-1">
      <div className="flex items-center justify-between gap-2">
        <span
          className="text-[10px] uppercase tracking-widest"
          style={{ color: 'var(--muted)', minWidth: 80 }}
        >
          {label}
        </span>
        <span
          className="text-[10px] font-mono"
          style={{ color: 'var(--muted)', minWidth: 28, textAlign: 'right' }}
        >
          {display}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <span
          className="text-[10px] font-mono select-none"
          style={{ color: 'var(--muted)', whiteSpace: 'pre', letterSpacing: 0 }}
        >
          {track}
        </span>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute opacity-0 w-0 h-0"
          aria-label={label}
        />
      </div>
      {/* Clickable visual track */}
      <div
        className="relative h-2 cursor-pointer"
        style={{ background: 'transparent' }}
        role="none"
      >
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="w-full"
          aria-label={label}
          style={{ position: 'absolute', top: 0, left: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer', zIndex: 1 }}
        />
        {/* Visual track */}
        <div
          className="absolute top-1/2 left-0 right-0 h-px"
          style={{ background: 'var(--border)', transform: 'translateY(-50%)' }}
        />
        <div
          className="absolute top-1/2 left-0 h-px"
          style={{
            background: 'var(--fg)',
            width: `${((value - min) / (max - min)) * 100}%`,
            transform: 'translateY(-50%)',
          }}
        />
        {/* Handle */}
        <div
          className="absolute top-1/2"
          style={{
            left: `calc(${((value - min) / (max - min)) * 100}% - 4px)`,
            transform: 'translateY(-50%)',
            width: 8,
            height: 12,
            background: 'var(--fg)',
          }}
        />
      </div>
    </div>
  );
}
