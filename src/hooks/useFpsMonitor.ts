import { useEffect, useRef } from 'react';

/**
 * Writes live FPS directly to a DOM element ref every 500ms.
 * Zero React re-renders per frame (@emilkowalski/skills animation-performance).
 */
export function useFpsMonitor(reducedMotion: boolean) {
  const fpsRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = fpsRef.current;
    if (!el) return;

    if (reducedMotion) {
      el.textContent = 'STATIC';
      return;
    }

    let rafId = 0;
    let frames = 0;
    let lastSample = performance.now();

    const tick = (now: number) => {
      frames += 1;
      const elapsed = now - lastSample;
      if (elapsed >= 500) {
        const fps = Math.min(120, Math.round((frames * 1000) / elapsed));
        if (fpsRef.current) {
          fpsRef.current.textContent = String(fps).padStart(2, '0');
        }
        frames = 0;
        lastSample = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  return fpsRef;
}
