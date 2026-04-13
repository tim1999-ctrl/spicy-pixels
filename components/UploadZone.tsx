'use client';

import { useRef, useState } from 'react';

interface UploadZoneProps {
  onImage: (img: HTMLImageElement, filename: string, warned: boolean) => void;
}

const MAX_LONG_EDGE = 2048;
const ACCEPTED = ['image/png', 'image/jpeg'];

export default function UploadZone({ onImage }: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function loadFile(file: File) {
    if (!ACCEPTED.includes(file.type)) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const longEdge = Math.max(img.naturalWidth, img.naturalHeight);
      const warned = longEdge > MAX_LONG_EDGE;
      if (warned) {
        const scale = MAX_LONG_EDGE / longEdge;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.naturalWidth * scale);
        canvas.height = Math.round(img.naturalHeight * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const scaledImg = new Image();
        scaledImg.onload = () => onImage(scaledImg, file.name, true);
        scaledImg.src = canvas.toDataURL();
      } else {
        onImage(img, file.name, false);
      }
    };
    img.src = url;
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) loadFile(file);
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) loadFile(file);
    e.target.value = '';
  }

  return (
    <div
      className="flex flex-col items-center justify-center gap-8 w-full h-full cursor-pointer select-none"
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      style={{
        outline: dragging ? '2px dashed var(--fg)' : '2px dashed transparent',
        outlineOffset: -8,
        transition: 'outline-color 0.15s',
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg"
        className="hidden"
        onChange={handleChange}
      />
      <div className="flex flex-col items-center gap-4 text-center">
        <h1
          className="text-6xl leading-none"
          style={{ fontFamily: 'var(--font-rubik-burned), var(--font-jetbrains), monospace', color: 'var(--fg)' }}
        >
          Spicy Pixels
        </h1>
        <p
          className="text-xs tracking-widest uppercase"
          style={{ color: 'var(--muted)' }}
        >
          Upload an image&nbsp;&nbsp;→&nbsp;&nbsp;Adjust thermal effect&nbsp;&nbsp;→&nbsp;&nbsp;Export
        </p>
      </div>

      <button
        className="px-6 py-3 text-sm uppercase tracking-widest font-bold transition-colors rounded-sm"
        style={{
          background: 'var(--fg)',
          color: 'var(--bg)',
          fontFamily: 'var(--font-jetbrains), monospace',
          border: 'none',
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = 'var(--bg)';
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--fg)';
          (e.currentTarget as HTMLButtonElement).style.outline = '1px solid var(--fg)';
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLButtonElement).style.background = 'var(--fg)';
          (e.currentTarget as HTMLButtonElement).style.color = 'var(--bg)';
          (e.currentTarget as HTMLButtonElement).style.outline = 'none';
        }}
        onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
      >
        Get started ↵
      </button>

      <p
        className="text-xs"
        style={{ color: 'var(--muted)' }}
      >
        {dragging ? 'Drop to upload' : 'or drag & drop a PNG / JPG'}
      </p>
    </div>
  );
}
