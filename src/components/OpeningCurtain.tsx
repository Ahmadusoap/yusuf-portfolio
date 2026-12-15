import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

const EYE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const WIPE_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

interface OpeningCurtainProps {
  reducedMotion: boolean;
  onRevealStart: () => void;
  onRevealComplete: () => void;
}

/**
 * Fast 500–700ms monochrome opening reveal curtain synced to document.fonts.ready.
 * Displays a bespoke 76px hand-drawn eye parting open from a closed horizontal ink stroke,
 * then lifts smoothly off-screen while unlocking scroll and triggering Hero kinetic reveals.
 * Unmounts completely via onAnimationComplete.
 */
export function OpeningCurtain({
  reducedMotion,
  onRevealStart,
  onRevealComplete,
}: OpeningCurtainProps) {
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const fontPromise =
      typeof document !== 'undefined' && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const fontCapMs = reducedMotion ? 400 : 800;
    const minBeatMs = reducedMotion ? 0 : 340;

    const fontRace = Promise.race([
      fontPromise,
      new Promise<void>((resolve) => window.setTimeout(resolve, fontCapMs)),
    ]);

    const minBeat = new Promise<void>((resolve) => window.setTimeout(resolve, minBeatMs));

    Promise.all([fontRace, minBeat]).then(() => {
      if (cancelled) return;
      onRevealStart();
      setExiting(true);
    });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion]);

  const handleExitComplete = () => {
    if (!exiting || completedRef.current) return;
    completedRef.current = true;
    onRevealComplete();
  };

  return (
    <motion.div
      data-opening-curtain
      aria-hidden="true"
      initial={reducedMotion ? { opacity: 1 } : { y: '0%' }}
      animate={
        exiting
          ? reducedMotion
            ? { opacity: 0 }
            : { y: '-100%' }
          : reducedMotion
            ? { opacity: 1 }
            : { y: '0%' }
      }
      transition={
        exiting
          ? reducedMotion
            ? { duration: 0.14, ease: 'easeOut' }
            : { duration: 0.52, ease: WIPE_EASE }
          : { duration: 0 }
      }
      onAnimationComplete={handleExitComplete}
      className={`fixed inset-0 z-[110] flex items-center justify-center border-b border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)] will-change-transform ${
        exiting ? 'pointer-events-none' : 'pointer-events-auto overscroll-none touch-none'
      }`}
    >
      {!reducedMotion && (
        <div className="relative flex items-center justify-center">
          {/* Bespoke 76px Hand-Drawn Minimalist Eye Opening Mark */}
          <svg
            width="76"
            height="44"
            viewBox="0 0 76 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible"
          >
            {/* Opening Eye Interior (scales vertically open from closed horizontal slit) */}
            <motion.g
              style={{ transformOrigin: '38px 22px' }}
              initial={{ scaleY: 0.04, opacity: 0.85 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={{ duration: 0.38, ease: EYE_EASE }}
            >
              {/* Hand-sketched almond aperture */}
              <path
                d="M 4 22 Q 38 1, 72 22 Q 38 43, 4 22 Z"
                fill="var(--bg)"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinejoin="round"
              />
              {/* Subtle secondary etched contour */}
              <path
                d="M 6 22.4 Q 38 3.2, 70 21.6 Q 38 41, 6 22.4 Z"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="0.75"
              />
              {/* Concentric monochrome iris */}
              <circle
                cx="38"
                cy="22"
                r="10.2"
                fill="currentColor"
                fillOpacity="0.08"
                stroke="currentColor"
                strokeWidth="1.35"
              />
              <circle
                cx="38"
                cy="22"
                r="7.6"
                stroke="currentColor"
                strokeOpacity="0.4"
                strokeWidth="0.75"
              />
              {/* Obsidian pupil + crisp catchlight */}
              <circle cx="38" cy="22" r="4.6" fill="currentColor" />
              <circle cx="36.2" cy="20.2" r="1.35" fill="var(--bg)" />
            </motion.g>

            {/* Closed horizontal ink stroke that parts & dissolves as lids open */}
            <motion.line
              x1="4"
              y1="22"
              x2="72"
              y2="22"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              initial={{ opacity: 1, scaleX: 0.92 }}
              animate={{ opacity: 0, scaleX: 1.04 }}
              transition={{ duration: 0.22, delay: 0.06, ease: EYE_EASE }}
              style={{ transformOrigin: '38px 22px' }}
            />
          </svg>
        </div>
      )}
    </motion.div>
  );
}
