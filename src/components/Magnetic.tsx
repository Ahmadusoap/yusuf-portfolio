import { useEffect, useRef, type ReactNode } from 'react';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  maxOffset?: number;
  reducedMotion?: boolean;
  className?: string;
}

/**
 * Subtle magnetic pointer attraction strictly gated to fine pointers.
 * Mutates element transform directly via ref — zero React re-renders.
 */
export function Magnetic({
  children,
  strength = 0.24,
  maxOffset = 6,
  reducedMotion = false,
  className = '',
}: MagneticProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const canHoverRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    canHoverRef.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || !canHoverRef.current || e.pointerType !== 'mouse') return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    const clampedX = Math.max(-maxOffset, Math.min(maxOffset, dx));
    const clampedY = Math.max(-maxOffset, Math.min(maxOffset, dy));
    el.style.transition = 'transform 120ms cubic-bezier(0.23, 1, 0.32, 1)';
    el.style.transform = `translate3d(${clampedX.toFixed(2)}px, ${clampedY.toFixed(2)}px, 0)`;
  };

  const handlePointerLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.transition = 'transform 340ms cubic-bezier(0.23, 1, 0.32, 1)';
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <div
      ref={ref}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}
