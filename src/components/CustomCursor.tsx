import { useEffect, useRef, useState } from 'react';
import type { Theme } from '../hooks/useTheme';

interface CustomCursorProps {
  theme: Theme;
  reducedMotion: boolean;
}

const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [role="button"], [role="tab"], [data-cursor-interactive]';

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/**
 * 60fps rAF-driven monochrome ink cursor + etched woodcut SVG feathered quill over [data-cursor="quill"].
 * Nib hotspot sits precisely at SVG coordinate (1, 35) -> (clientX, clientY) with zero offset lag.
 * Automatically disabled on touch/mobile viewports (< 768px) and when prefers-reduced-motion is active.
 */
export function CustomCursor({ theme, reducedMotion }: CustomCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<HTMLDivElement | null>(null);
  const nibAccentRef = useRef<SVGPathElement | null>(null);
  const ripplesRef = useRef<HTMLDivElement | null>(null);

  const isDark = theme === 'dark';
  const isDarkRef = useRef(isDark);
  isDarkRef.current = isDark;

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !window.matchMedia) {
      setEnabled(false);
      return;
    }

    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setEnabled(mq.matches && window.innerWidth >= 768 && !reducedMotion);
    sync();
    mq.addEventListener('change', sync);
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove('custom-cursor-active');
      return;
    }

    document.documentElement.classList.add('custom-cursor-active');

    const state = {
      mouseX: window.innerWidth * 0.5,
      mouseY: window.innerHeight * 0.5,
      prevMouseX: window.innerWidth * 0.5,
      velX: 0,
      ringX: window.innerWidth * 0.5,
      ringY: window.innerHeight * 0.5,
      ringScale: 18 / 38,
      quillTilt: 0,
      quillScale: 1,
      visible: false,
      hoveringInteractive: false,
      overQuill: false,
      isDown: false,
      minRedUntil: 0,
    };

    let rafId = 0;

    const spawnRipple = (x: number, y: number) => {
      const container = ripplesRef.current;
      if (!container) return;
      const ripple = document.createElement('span');
      ripple.className =
        'cursor-ripple pointer-events-none fixed rounded-full border border-[#DC2626]';
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      ripple.style.width = '28px';
      ripple.style.height = '28px';
      container.appendChild(ripple);
      window.setTimeout(() => {
        ripple.remove();
      }, 440);
    };

    const tick = (now: number) => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      const quill = quillRef.current;
      const nibAccent = nibAccentRef.current;

      // Ensure quill mode cleanly exits if the postcard unmounted (e.g., via Escape)
      if (state.overQuill && !document.querySelector('[data-cursor="quill"]')) {
        state.overQuill = false;
      }

      // Smooth horizontal velocity for tactile feather tilt (±6deg)
      const instantVx = state.mouseX - state.prevMouseX;
      state.prevMouseX = state.mouseX;
      state.velX += (instantVx - state.velX) * 0.28;

      const isAngry = state.isDown || now < state.minRedUntil;

      if (dot && ring && quill) {
        // Default reticle physics (trailing ring lerp = 0.2)
        state.ringX += (state.mouseX - state.ringX) * 0.2;
        state.ringY += (state.mouseY - state.ringY) * 0.2;

        const targetRingScale = isAngry
          ? 12 / 38
          : state.hoveringInteractive
            ? 1
            : 18 / 38;
        state.ringScale += (targetRingScale - state.ringScale) * 0.24;

        // Quill writing physics: ±6deg velocity tilt + -10deg forward press pitch & 0.94 scale
        const velocityTilt = clamp(state.velX * 0.45, -6, 6);
        const targetQuillTilt = velocityTilt + (isAngry ? -10 : 0);
        const targetQuillScale = isAngry ? 0.94 : 1;
        state.quillTilt += (targetQuillTilt - state.quillTilt) * 0.22;
        state.quillScale += (targetQuillScale - state.quillScale) * 0.26;

        const showReticle = state.visible && !state.overQuill;
        const showQuill = state.visible && state.overQuill;

        // Reticle layers
        dot.style.opacity = showReticle ? '1' : '0';
        dot.style.transform = `translate3d(${state.mouseX.toFixed(1)}px, ${state.mouseY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${isAngry ? 1.35 : state.hoveringInteractive ? 0.75 : 1})`;
        dot.style.backgroundColor = isAngry ? '#DC2626' : 'var(--ink)';

        ring.style.opacity = showReticle ? '1' : '0';
        ring.style.transform = `translate3d(${state.ringX.toFixed(1)}px, ${state.ringY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${state.ringScale.toFixed(3)})`;

        if (isAngry) {
          ring.style.mixBlendMode = 'normal';
          ring.style.borderColor = '#DC2626';
          ring.style.backgroundColor = 'rgba(220, 38, 38, 0.10)';
        } else if (state.hoveringInteractive) {
          ring.style.mixBlendMode = 'difference';
          ring.style.borderColor = '#F4F4F5';
          ring.style.backgroundColor = 'rgba(244, 244, 245, 0.12)';
        } else {
          ring.style.mixBlendMode = 'normal';
          ring.style.borderColor = 'var(--ink)';
          ring.style.backgroundColor = 'transparent';
        }

        // Feathered Quill layer: pinpoint hotspot at SVG (1, 35) === exact (mouseX, mouseY)
        quill.style.opacity = showQuill ? '1' : '0';
        quill.style.transform = `translate3d(${(state.mouseX - 1).toFixed(1)}px, ${(state.mouseY - 35).toFixed(1)}px, 0) rotate(${state.quillTilt.toFixed(2)}deg) scale(${state.quillScale.toFixed(3)})`;
        quill.dataset.mode = showQuill ? (isDarkRef.current ? 'quill-dark' : 'quill-light') : 'reticle';
        quill.dataset.pressed = isAngry ? 'true' : 'false';

        if (nibAccent) {
          nibAccent.style.opacity = isAngry ? '1' : '0';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const inspectTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        state.hoveringInteractive = false;
        state.overQuill = false;
        return;
      }
      state.overQuill = Boolean(target.closest('[data-cursor="quill"]'));
      state.hoveringInteractive = Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (!state.visible) {
        state.ringX = e.clientX;
        state.ringY = e.clientY;
        state.prevMouseX = e.clientX;
      }
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.visible = true;
      inspectTarget(e.target);
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!state.visible) {
        state.ringX = e.clientX;
        state.ringY = e.clientY;
        state.prevMouseX = e.clientX;
      }
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.visible = true;
      inspectTarget(e.target);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      state.mouseX = e.clientX;
      state.mouseY = e.clientY;
      state.visible = true;
      state.isDown = true;
      state.minRedUntil = performance.now() + 280;
      inspectTarget(e.target);
      spawnRipple(e.clientX, e.clientY);
    };

    const onRelease = () => {
      state.isDown = false;
    };

    const onMouseLeaveWindow = () => {
      state.visible = false;
      state.isDown = false;
      state.overQuill = false;
    };

    rafId = requestAnimationFrame(tick);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onRelease, { passive: true });
    window.addEventListener('pointercancel', onRelease, { passive: true });
    window.addEventListener('blur', onRelease);
    document.addEventListener('mouseleave', onMouseLeaveWindow);

    return () => {
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onRelease);
      window.removeEventListener('pointercancel', onRelease);
      window.removeEventListener('blur', onRelease);
      document.removeEventListener('mouseleave', onMouseLeaveWindow);
    };
  }, [enabled]);

  if (!enabled) return null;

  // Theme-matched etched quill palette:
  // Light Postcard -> dark ink quill (#0A0A0A) with crisp white inner barbs
  // Dark Postcard  -> white chalk quill (#FAFAFA) with deep obsidian inner barbs
  const quillBody = isDark ? '#FAFAFA' : '#0A0A0A';
  const quillBarb = isDark ? '#131315' : '#FAFAFA';
  const quillEdge = isDark ? '#09090B' : '#F4F1EA';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120] select-none">
      <div ref={ripplesRef} className="pointer-events-none fixed inset-0" />

      {/* Default Ink Reticle — Base 38px ring scaled cleanly on GPU */}
      <div
        ref={ringRef}
        className="pointer-events-none fixed top-0 left-0 h-[38px] w-[38px] rounded-full border-[1.35px] opacity-0 will-change-transform"
        style={{ transition: 'border-color 140ms ease, background-color 140ms ease, opacity 140ms ease' }}
      />

      {/* Default Ink Center Dot */}
      <div
        ref={dotRef}
        className="pointer-events-none fixed top-0 left-0 h-[4.5px] w-[4.5px] rounded-full opacity-0 will-change-transform"
        style={{ transition: 'background-color 110ms ease, opacity 140ms ease' }}
      />

      {/* Etched Woodcut Feathered Quill Cursor — Exact Nib Hotspot at (1px, 35px) */}
      <div
        ref={quillRef}
        data-cursor-quill-el
        data-mode="reticle"
        data-pressed="false"
        className="pointer-events-none fixed top-0 left-0 h-[36px] w-[36px] opacity-0 will-change-transform"
        style={{
          transformOrigin: '1px 35px',
          transition: 'opacity 140ms cubic-bezier(0.23, 1, 0.32, 1)',
        }}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full overflow-visible drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
        >
          {/* Woodcut Notched Feather Vane Silhouette (inspired by download (2).jpeg, quill only) */}
          <path
            d="M 8.6 25.8 C 9.4 20.6, 13.0 15.2, 17.6 10.6 L 19.6 11.1 L 19.0 9.1 C 22.4 5.9, 26.2 3.3, 30.0 2.0 L 30.8 3.2 L 32.1 1.4 C 33.4 1.0, 34.4 1.0, 34.8 1.4 C 35.1 2.0, 34.7 3.8, 33.4 6.2 L 31.3 6.8 L 32.5 8.0 C 30.6 11.2, 28.0 14.4, 24.8 17.4 L 22.8 17.4 L 23.8 18.8 C 20.4 21.8, 16.0 24.4, 11.2 25.6 Z"
            fill={quillBody}
            stroke={quillEdge}
            strokeWidth="0.65"
            strokeLinejoin="round"
          />

          {/* Central Curved Quill Shaft (Rachis) + Sharp Beveled Nib Pointing Directly to (1, 35) */}
          <path
            d="M 1 35 L 3.8 30.3 L 10.6 23.6 L 12.1 25.1 L 5.1 32.0 L 1 35 Z"
            fill={quillBody}
            stroke={quillEdge}
            strokeWidth="0.45"
            strokeLinejoin="round"
          />

          {/* Internal Curved Rachis Line Running Through the Feather */}
          <path
            d="M 10.4 24.8 C 16.4 19.0, 23.8 11.6, 33.6 2.6"
            stroke={quillBarb}
            strokeWidth="1.05"
            strokeLinecap="round"
          />

          {/* Crisp Woodcut Inner Feather Barbs (Upper & Lower Vanes) */}
          <g stroke={quillBarb} strokeWidth="0.72" strokeLinecap="round" opacity="0.9">
            {/* Upper vane etched barbs */}
            <path d="M 14.0 20.6 L 12.2 17.6" />
            <path d="M 17.0 17.6 L 15.0 14.4" />
            <path d="M 20.2 14.4 L 18.0 11.2" />
            <path d="M 23.4 11.4 L 21.4 8.2" />
            <path d="M 26.8 8.4 L 25.2 5.4" />
            <path d="M 30.0 5.6 L 28.8 3.2" />
            {/* Lower vane etched barbs */}
            <path d="M 14.4 21.2 L 17.6 22.6" />
            <path d="M 17.6 18.2 L 20.8 19.4" />
            <path d="M 20.8 15.2 L 24.0 16.0" />
            <path d="M 24.0 12.2 L 27.2 12.6" />
            <path d="M 27.2 9.2 L 30.2 9.2" />
            <path d="M 30.2 6.2 L 32.6 5.8" />
          </g>

          {/* Fine Split Nib Slit */}
          <path d="M 1.4 34.6 L 3.8 32.2" stroke={quillBarb} strokeWidth="0.55" strokeLinecap="round" />

          {/* Crimson Ink Nib Accent on Click/Hold/Draw (synced with Mad Red Eyes) */}
          <path
            ref={nibAccentRef}
            d="M 1 35 L 3.6 31.1 L 4.9 32.4 Z"
            fill="#DC2626"
            style={{ opacity: 0, transition: 'opacity 110ms ease' }}
          />
        </svg>
      </div>
    </div>
  );
}
