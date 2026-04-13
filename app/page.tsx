'use client';

import { useState, useCallback } from 'react';
import LeftSidebar from '@/components/LeftSidebar';
import CanvasView from '@/components/Canvas';
import RightPanel from '@/components/RightPanel';
import UploadZone from '@/components/UploadZone';
import Modal from '@/components/Modal';
import {
  DEFAULT_EFFECT_PARAMS,
  DEFAULT_GLOBAL_PARAMS,
  type EffectName,
  type AllEffectParams,
  type GlobalParams,
} from '@/lib/effects';

type ModalKind = 'about' | 'changelog' | null;

export default function Home() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [filename, setFilename] = useState('');
  const [sizeWarning, setSizeWarning] = useState(false);

  const [activeEffects, setActiveEffects] = useState<Set<EffectName>>(new Set<EffectName>(['PALETTE']));
  const [effectParams, setEffectParams] = useState<AllEffectParams>(DEFAULT_EFFECT_PARAMS);
  const [globalParams, setGlobalParams] = useState<GlobalParams>(DEFAULT_GLOBAL_PARAMS);

  const [modal, setModal] = useState<ModalKind>(null);

  const handleImage = useCallback((img: HTMLImageElement, name: string, warned: boolean) => {
    setImage(img);
    setFilename(name);
    setSizeWarning(warned);
  }, []);

  const handleToggleEffect = useCallback((name: EffectName) => {
    setActiveEffects((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  }, []);

  const handleParamChange = useCallback(<K extends EffectName>(
    name: K,
    patch: Partial<AllEffectParams[K]>,
  ) => {
    setEffectParams((prev) => ({
      ...prev,
      [name]: { ...prev[name], ...patch },
    }));
  }, []);

  const handleGlobalChange = useCallback((patch: Partial<GlobalParams>) => {
    setGlobalParams((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleReset = useCallback(() => {
    setActiveEffects(new Set<EffectName>(['PALETTE']));
    setEffectParams(DEFAULT_EFFECT_PARAMS);
    setGlobalParams(DEFAULT_GLOBAL_PARAMS);
  }, []);

  const handleNewImage = useCallback(() => {
    setImage(null);
    setFilename('');
    setSizeWarning(false);
  }, []);

  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: 'var(--bg)', color: 'var(--fg)' }}
    >
      {/* Left sidebar */}
      <LeftSidebar
        hasImage={!!image}
        activeEffects={activeEffects}
        effectParams={effectParams}
        onToggleEffect={handleToggleEffect}
        onParamChange={handleParamChange}
        onAbout={() => setModal('about')}
        onChangelog={() => setModal('changelog')}
      />

      {/* Middle column */}
      <main
        className="flex-1 flex flex-col overflow-hidden"
        style={{ minWidth: 0 }}
      >
        {sizeWarning && (
          <div
            className="text-[10px] uppercase tracking-widest px-4 py-2 border-b"
            style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}
          >
            ⚠ Image downscaled to 2048px — original exceeded maximum size
          </div>
        )}

        {image ? (
          <CanvasView
            image={image}
            filename={filename}
            activeEffects={activeEffects}
            effectParams={effectParams}
            globalParams={globalParams}
            onNewImage={handleNewImage}
            onReset={handleReset}
          />
        ) : (
          <UploadZone onImage={handleImage} />
        )}
      </main>

      {/* Right panel */}
      <RightPanel
        hasImage={!!image}
        globalParams={globalParams}
        onGlobalChange={handleGlobalChange}
      />

      {/* Modals */}
      {modal === 'about' && (
        <Modal title="[ ] ABOUT" onClose={() => setModal(null)}>
          <p className="mb-3">
            <strong style={{ color: 'var(--fg)' }}>THERMALIZE.APP</strong> is a browser-based thermal vision
            image processor. Upload any PNG or JPEG and transform it into a convincing thermal camera
            output using 10 stackable effects — all processed client-side with no data ever leaving your device.
          </p>
          <p className="mb-3">
            Built with Next.js, React, TypeScript, and the HTML5 Canvas API. No image libraries, no
            backend, no tracking.
          </p>
          <p>
            Effects include thermal palette mapping, histogram sensitivity, Gaussian noise, scan lines,
            Sobel edge glow, pixelation, box blur, a crosshair reticle, a HUD overlay, and automatic
            hotspot temperature labels.
          </p>
        </Modal>
      )}

      {modal === 'changelog' && (
        <Modal title="[ ] CHANGELOG" onClose={() => setModal(null)}>
          <div className="flex flex-col gap-3">
            {[
              { version: 'v1.0.0', date: '2026-04-13', items: [
                'Initial release',
                '10 stackable thermal effects',
                '7 palette LUTs: IRON, RAINBOW, ARCTIC, LAVA, WHITE HOT, BLACK HOT, NIGHT VISION',
                'Global controls: brightness, contrast, gain, gamma, invert',
                'PNG and JPG export',
                'Procedural thermal demo image on landing',
                'Fully client-side — zero backend',
              ]},
            ].map(({ version, date, items }) => (
              <div key={version}>
                <div className="mb-1" style={{ color: 'var(--fg)' }}>
                  {version} &mdash; {date}
                </div>
                <ul className="flex flex-col gap-0.5">
                  {items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span>+</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

