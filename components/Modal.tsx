'use client';

import { useEffect } from 'react';

interface ModalProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}

export default function Modal({ title, children, onClose }: ModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ background: 'rgba(26,26,26,0.7)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg p-8"
        style={{
          background: 'var(--bg)',
          border: '1px solid var(--fg)',
          fontFamily: 'var(--font-jetbrains), monospace',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <span className="text-xs uppercase tracking-widest font-bold">{title}</span>
          <button
            onClick={onClose}
            className="text-xs uppercase tracking-widest hover:opacity-60 transition-opacity"
            style={{ color: 'var(--muted)' }}
          >
            [×] CLOSE
          </button>
        </div>
        <div className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
          {children}
        </div>
      </div>
    </div>
  );
}
