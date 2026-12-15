import { useCallback, useEffect, useRef } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/::_-';

interface ScrambleTextProps {
  text: string;
  trigger?: 'hover' | 'mount' | 'change' | 'both';
  durationMs?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Crisp monospace character-decode micro-animation.
 * Writes directly to DOM textContent inside rAF (zero per-frame React re-renders).
 */
export function ScrambleText({
  text,
  trigger = 'hover',
  durationMs = 240,
  reducedMotion = false,
  className = '',
}: ScrambleTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const rafRef = useRef<number>(0);

  const runScramble = useCallback(() => {
    const el = spanRef.current;
    if (!el) return;

    cancelAnimationFrame(rafRef.current);

    if (reducedMotion) {
      el.textContent = text;
      return;
    }

    const start = performance.now();
    const chars = text.split('');
    const len = chars.length;

    const frame = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const lockedCount = Math.floor(progress * len);

      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = chars[i];
        if (ch === ' ' || ch === ':' || ch === '·' || i < lockedCount) {
          out += ch;
        } else {
          const idx = Math.floor((now * 0.08 + i * 7) % GLYPHS.length);
          out += GLYPHS[idx];
        }
      }

      if (spanRef.current) {
        spanRef.current.textContent = out;
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else if (spanRef.current) {
        spanRef.current.textContent = text;
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  }, [durationMs, reducedMotion, text]);

  useEffect(() => {
    if (spanRef.current) {
      spanRef.current.textContent = text;
    }
    if (trigger === 'mount' || trigger === 'change' || trigger === 'both') {
      runScramble();
    }
    return () => cancelAnimationFrame(rafRef.current);
  }, [runScramble, text, trigger]);

  const handleMouseEnter = () => {
    if (trigger !== 'hover' && trigger !== 'both') return;
    if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    runScramble();
  };

  return (
    <span ref={spanRef} onMouseEnter={handleMouseEnter} className={className}>
      {text}
    </span>
  );
}
