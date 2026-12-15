import { useEffect, useRef } from 'react';

const DISCIPLINES = [
  'FRONTEND ENGINEERING',
  'REACT & NEXT.JS',
  'FLUTTER & DART',
  'CLOUD FIRESTORE',
  'STRUCTURED QA T01–T19',
  'ACCESSIBILITY AUDITS',
  'NATIVE JAVA ANDROID',
  'MOTION DIRECTION',
];

interface EditorialTickerProps {
  reducedMotion: boolean;
}

/**
 * Continuous scroll-velocity-reactive horizontal kinetic text band between Selected Work and Skills.
 * Accelerates smoothly with scroll velocity (reversing on upward scroll) and gently idles when stopped.
 */
export function EditorialTicker({ reducedMotion }: EditorialTickerProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reducedMotion) return;

    let rafId = 0;
    let offset = 0;
    let lastScrollY = window.scrollY;
    let smoothVelocity = 0;
    let direction = -1;

    const tick = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      if (Math.abs(delta) > 0.4) {
        direction = delta >= 0 ? -1 : 1;
      }

      // Smoothly damp scroll velocity spike into kinetic horizontal boost
      smoothVelocity += (Math.abs(delta) * 0.22 - smoothVelocity) * 0.12;
      const speed = 0.36 + Math.min(9.5, smoothVelocity);
      offset += direction * speed;

      const halfWidth = track.scrollWidth * 0.5;
      if (halfWidth > 0) {
        if (offset <= -halfWidth) offset += halfWidth;
        if (offset > 0) offset -= halfWidth;
      }

      track.style.transform = `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion]);

  const items = [...DISCIPLINES, ...DISCIPLINES, ...DISCIPLINES];

  return (
    <div
      aria-hidden="true"
      className="w-full overflow-hidden py-6 select-none md:py-8"
    >
      <div
        ref={trackRef}
        className="font-tech flex w-max items-center gap-7 whitespace-nowrap text-[11.5px] tracking-[0.14em] text-[var(--ink-secondary)] will-change-transform"
      >
        {items.map((label, i) => (
          <span key={`${label}-${i}`} className="inline-flex items-center gap-7">
            <span>{label}</span>
            <span className="opacity-35">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
